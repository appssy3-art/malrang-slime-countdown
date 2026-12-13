// ==========================================
// AR Hand Tracking Module (Dual-Hand MediaPipe HandLandmarker)
// ==========================================

const TASKS_VISION_ESM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';
const TASKS_VISION_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Maps normalized MediaPipe video coordinates [0..1] to viewport clientX/clientY
 * accounting for `object-fit: cover` cropping and optional front-camera mirroring.
 */
function videoNormToClient(nx, ny, videoEl, mirrored) {
  const vw = videoEl.videoWidth || 1280;
  const vh = videoEl.videoHeight || 720;
  const cw = window.innerWidth;
  const ch = window.innerHeight;

  const videoAspect = vw / vh;
  const viewAspect = cw / ch;

  let drawW, drawH, offsetX, offsetY;
  if (videoAspect > viewAspect) {
    drawH = ch;
    drawW = ch * videoAspect;
    offsetX = (cw - drawW) * 0.5;
    offsetY = 0;
  } else {
    drawW = cw;
    drawH = cw / videoAspect;
    offsetX = 0;
    offsetY = (ch - drawH) * 0.5;
  }

  const mappedX = mirrored ? 1 - nx : nx;
  return {
    x: offsetX + mappedX * drawW,
    y: offsetY + ny * drawH
  };
}

export function createHandTracker({ videoEl, onStatusChange }) {
  let handLandmarker = null;
  let loadingPromise = null;
  let enabled = false;
  let mirrored = false;
  let lastVideoTime = -1;
  let lastDetectMs = 0;

  const smoothedHands = [
    { index: null, palm: null },
    { index: null, palm: null }
  ];
  const wasPinching = [false, false];

  // Downscaled offscreen canvas for 4x faster mobile MediaPipe inference
  const procCanvas = document.createElement('canvas');
  const procCtx = procCanvas.getContext('2d', { willReadFrequently: false });

  const DETECT_INTERVAL_MS = 24; // ~40fps cap

  async function init() {
    if (handLandmarker) return true;
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async () => {
      try {
        onStatusChange?.('loading');
        const vision = await import(TASKS_VISION_ESM);
        const { FilesetResolver, HandLandmarker } = vision;
        const fileset = await FilesetResolver.forVisionTasks(TASKS_VISION_WASM);
        try {
          handLandmarker = await HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath: HAND_MODEL_URL,
              delegate: 'GPU'
            },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: 0.35,
            minHandPresenceConfidence: 0.35,
            minTrackingConfidence: 0.35
          });
        } catch (gpuErr) {
          console.warn('GPU delegate failed, falling back to CPU:', gpuErr);
          handLandmarker = await HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath: HAND_MODEL_URL,
              delegate: 'CPU'
            },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: 0.35,
            minHandPresenceConfidence: 0.35,
            minTrackingConfidence: 0.35
          });
        }
        onStatusChange?.('ready');
        return true;
      } catch (err) {
        console.warn('HandLandmarker init failed:', err);
        onStatusChange?.('error');
        loadingPromise = null;
        return false;
      }
    })();

    return loadingPromise;
  }

  function resetSmoothing() {
    smoothedHands[0].index = null;
    smoothedHands[0].palm = null;
    smoothedHands[1].index = null;
    smoothedHands[1].palm = null;
    wasPinching[0] = false;
    wasPinching[1] = false;
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (!enabled) {
      resetSmoothing();
      lastVideoTime = -1;
    }
  }

  function setMirrored(next) {
    mirrored = Boolean(next);
  }

  function detect(nowMs) {
    if (!enabled || !handLandmarker || !videoEl || videoEl.readyState < 2) {
      return null;
    }
    if (videoEl.currentTime === lastVideoTime || nowMs - lastDetectMs < DETECT_INTERVAL_MS) {
      return null;
    }
    lastVideoTime = videoEl.currentTime;
    lastDetectMs = nowMs;

    // Downscale video frame to <= 320px width for fast, reliable mobile hand detection
    const vw = videoEl.videoWidth || 640;
    const vh = videoEl.videoHeight || 480;
    const targetW = 320;
    const targetH = Math.max(180, Math.round((vh / vw) * targetW));
    if (procCanvas.width !== targetW || procCanvas.height !== targetH) {
      procCanvas.width = targetW;
      procCanvas.height = targetH;
    }
    procCtx.drawImage(videoEl, 0, 0, targetW, targetH);

    const result = handLandmarker.detectForVideo(procCanvas, nowMs);
    if (!result || !result.landmarks || result.landmarks.length === 0) {
      resetSmoothing();
      return { detected: false, hands: [] };
    }

    const alpha = 0.78;
    const hands = result.landmarks.slice(0, 2).map((lm, i) => {
      const wrist = lm[0];
      const thumbTip = lm[4];
      const indexMcp = lm[5];
      const indexTip = lm[8];
      const middleMcp = lm[9];
      const middleTip = lm[12];
      const ringTip = lm[16];
      const pinkyTip = lm[20];

      const handScale = Math.max(0.06, dist2D(wrist, middleMcp));
      const pinchRatio = dist2D(thumbTip, indexTip) / handScale;
      const isPinching = wasPinching[i] ? pinchRatio < 0.72 : pinchRatio < 0.52;
      wasPinching[i] = isPinching;

      const idxExt = dist2D(wrist, indexTip) > handScale * 1.45;
      const midExt = dist2D(wrist, middleTip) > handScale * 1.45;
      const rngExt = dist2D(wrist, ringTip) > handScale * 1.42;
      const pnkExt = dist2D(wrist, pinkyTip) > handScale * 1.38;

      const extendedCount = [idxExt, midExt, rngExt, pnkExt].filter(Boolean).length;
      const isOpenPalm = !isPinching && extendedCount >= 3;
      const isPeace = !isPinching && idxExt && midExt && !rngExt && !pnkExt;
      const isFist = !isPinching && extendedCount === 0;

      const targetNormX = isPinching ? (thumbTip.x + indexTip.x) * 0.5 : indexTip.x;
      const targetNormY = isPinching ? (thumbTip.y + indexTip.y) * 0.5 : indexTip.y;
      const rawIdx = videoNormToClient(targetNormX, targetNormY, videoEl, mirrored);

      const palmNormX = (wrist.x + indexMcp.x + middleMcp.x) / 3;
      const palmNormY = (wrist.y + indexMcp.y + middleMcp.y) / 3;
      const rawPalm = videoNormToClient(palmNormX, palmNormY, videoEl, mirrored);

      const s = smoothedHands[i];
      s.index = s.index
        ? { x: s.index.x + (rawIdx.x - s.index.x) * alpha, y: s.index.y + (rawIdx.y - s.index.y) * alpha }
        : rawIdx;
      s.palm = s.palm
        ? { x: s.palm.x + (rawPalm.x - s.palm.x) * alpha, y: s.palm.y + (rawPalm.y - s.palm.y) * alpha }
        : rawPalm;

      return {
        isPinching,
        isOpenPalm,
        isPeace,
        isFist,
        indexClient: s.index,
        palmClient: s.palm
      };
    });

    if (hands.length < 2) {
      smoothedHands[1].index = null;
      smoothedHands[1].palm = null;
      wasPinching[1] = false;
    }

    return {
      detected: true,
      hands
    };
  }

  return {
    init,
    detect,
    setEnabled,
    setMirrored,
    isReady: () => Boolean(handLandmarker),
    isEnabled: () => enabled
  };
}
