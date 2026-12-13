// ==========================================
// AR Hand Tracking Module (Lazy-loaded MediaPipe HandLandmarker)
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
  let smoothedIndex = null;
  let smoothedPalm = null;
  let wasPinching = false;

  const DETECT_INTERVAL_MS = 18; // High-responsiveness (~55fps cap when video updates)

  async function init() {
    if (handLandmarker) return true;
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async () => {
      try {
        onStatusChange?.('loading');
        const vision = await import(TASKS_VISION_ESM);
        const { FilesetResolver, HandLandmarker } = vision;
        const fileset = await FilesetResolver.forVisionTasks(TASKS_VISION_WASM);
        handLandmarker = await HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: HAND_MODEL_URL,
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55
        });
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

  function setEnabled(next) {
    enabled = Boolean(next);
    if (!enabled) {
      smoothedIndex = null;
      smoothedPalm = null;
      wasPinching = false;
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
      return null; // Keep caller using previous state or skip redundant inference
    }
    lastVideoTime = videoEl.currentTime;
    lastDetectMs = nowMs;

    const result = handLandmarker.detectForVideo(videoEl, nowMs);
    if (!result || !result.landmarks || result.landmarks.length === 0) {
      smoothedIndex = null;
      smoothedPalm = null;
      wasPinching = false;
      return { detected: false };
    }

    const lm = result.landmarks[0];
    const wrist = lm[0];
    const thumbTip = lm[4];
    const indexMcp = lm[5];
    const indexTip = lm[8];
    const middleMcp = lm[9];
    const middleTip = lm[12];
    const ringTip = lm[16];
    const pinkyTip = lm[20];

    // Hand scale normalization (wrist to middle MCP) with hysteresis for sticky pinch
    const handScale = Math.max(0.06, dist2D(wrist, middleMcp));
    const pinchRatio = dist2D(thumbTip, indexTip) / handScale;
    const isPinching = wasPinching ? pinchRatio < 0.72 : pinchRatio < 0.52;
    wasPinching = isPinching;

    // Open palm check: index, middle, ring, pinky tips are extended away from wrist
    const extendedCount = [indexTip, middleTip, ringTip, pinkyTip].filter(
      (tip) => dist2D(wrist, tip) > handScale * 1.45
    ).length;
    const isOpenPalm = !isPinching && extendedCount >= 3;

    // Pinch center or index tip in client coordinates
    const targetNormX = isPinching ? (thumbTip.x + indexTip.x) * 0.5 : indexTip.x;
    const targetNormY = isPinching ? (thumbTip.y + indexTip.y) * 0.5 : indexTip.y;
    const rawIdx = videoNormToClient(targetNormX, targetNormY, videoEl, mirrored);

    const palmNormX = (wrist.x + indexMcp.x + middleMcp.x) / 3;
    const palmNormY = (wrist.y + indexMcp.y + middleMcp.y) / 3;
    const rawPalm = videoNormToClient(palmNormX, palmNormY, videoEl, mirrored);

    // High-responsiveness smoothing (minimal lag while removing micro-jitter)
    const alpha = 0.78;
    smoothedIndex = smoothedIndex
      ? {
          x: smoothedIndex.x + (rawIdx.x - smoothedIndex.x) * alpha,
          y: smoothedIndex.y + (rawIdx.y - smoothedIndex.y) * alpha
        }
      : rawIdx;

    smoothedPalm = smoothedPalm
      ? {
          x: smoothedPalm.x + (rawPalm.x - smoothedPalm.x) * alpha,
          y: smoothedPalm.y + (rawPalm.y - smoothedPalm.y) * alpha
        }
      : rawPalm;

    return {
      detected: true,
      isPinching,
      isOpenPalm,
      indexClient: smoothedIndex,
      palmClient: smoothedPalm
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

