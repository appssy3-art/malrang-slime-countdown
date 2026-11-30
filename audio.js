// ==========================================
// Soft Kawaii Jelly & Water-Drop Sound Engine (Zero White Noise!)
// - 100% pure sine/triangle harmonic curves (no harsh static or clicking)
// - Press: soft, round "bloop / boing" pudding drop
// - Stretch: gentle, warm low-volume hum
// - Crunch/Part: cute pastel water-bubble pop ("퐁!")
// ==========================================

class SlimeAsmrAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.soundOn = true;
    this.lastPressTime = 0;
    this.lastBubbleTime = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.soundOn ? 0.45 : 0.0;
    this.masterGain.connect(this.ctx.destination);
  }

  setSoundOn(on) {
    this.soundOn = Boolean(on);
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.soundOn ? 0.45 : 0.0, this.ctx.currentTime, 0.03);
    }
  }

  // (1) 드래그 중: 거친 연속음 대신 빠르게 흔들 때만 가끔씩 귀여운 물방울 '퐁' 소리가 나도록 처리
  updateStretch(speedNormalized) {
    if (!this.soundOn || !this.ctx) return;
    if (speedNormalized > 0.65 && performance.now() - this.lastBubbleTime > 240) {
      this.playBubblePop(0.95 + Math.random() * 0.2);
    }
  }

  stopStretch() {
    // No continuous drone needed; keeps audio 100% clean and click-free
  }

  // (2) 말랑이 누를 때/놓을 때: 둥글고 부드러운 푸딩 젤리 '포용~ / 말랑~' 소리 (Sine pitch glide)
  playPress(depth = 0.5) {
    if (!this.soundOn) return;
    this.init();
    if (!this.ctx) return;

    const nowMs = performance.now();
    if (nowMs - this.lastPressTime < 90) return; // 연타 시 타닥거림 방지
    this.lastPressTime = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';

    // 부드럽게 아래에서 위로 휘어지는 귀여운 물방울/젤리 피치 (220Hz -> 440Hz -> 310Hz)
    const startFreq = 210 + depth * 50;
    const peakFreq = 390 + depth * 90;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.075);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.15, now + 0.16);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.018); // 부드러운 어택 (클릭 노이즈 0%)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.18);
  }

  // (3) 귀여운 물방울 '퐁!' 소리 (기존의 거친 크런치 노이즈 & 타닥거리는 파츠 충돌음 대체)
  playBubblePop(pitchMultiplier = 1.0) {
    if (!this.soundOn) return;
    this.init();
    if (!this.ctx) return;

    const nowMs = performance.now();
    if (nowMs - this.lastBubbleTime < 140) return;
    this.lastBubbleTime = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';

    const f1 = (320 + Math.random() * 60) * pitchMultiplier;
    const f2 = f1 * 1.85;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + 0.065);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  playCrunch() {
    this.playBubblePop(1.1);
  }

  // 물리 루프에서 시도 때도 없이 타닥거리던 파츠 충돌음은 끄고, 유저가 파츠를 고르거나 글자를 녹일 때만 맑은 물방울 소리가 나도록 제한
  playPartClink(pitchMultiplier = 1.0, fromPhysics = false) {
    if (fromPhysics) return;
    this.playBubblePop(pitchMultiplier);
  }

  // 레시피 해금 / 미션 완료 시 맑고 부드러운 마림바 차임벨
  playUnlockChime() {
    if (!this.soundOn) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.075;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.29);
    });
  }
}

export const asmrAudio = new SlimeAsmrAudio();
