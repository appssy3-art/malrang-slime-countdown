// ==========================================
// Web Audio API Synthesized ASMR Sound Engine (0MB Audio Files)
// - Squish press (filtered white noise)
// - Stretch drone (pitch-modulated sine wave)
// - Crunchy bubble pop (short randomized bursts)
// - Part collision clink (800Hz gentle crystal tap)
// ==========================================

class SlimeAsmrAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.stretchOsc = null;
    this.stretchGain = null;
    this.soundOn = true;
    this.nodeTimestamps = [];
    this.activeClinks = 0;
    this.lastCrunchTime = 0;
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
    this.masterGain.gain.value = this.soundOn ? 0.6 : 0.0;
    this.masterGain.connect(this.ctx.destination);

    // Pre-generate 1.5s white noise buffer
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Continuous stretch oscillator ('쭈욱' 소리)
    this.stretchOsc = this.ctx.createOscillator();
    this.stretchOsc.type = 'sine';
    this.stretchOsc.frequency.value = 140;

    this.stretchGain = this.ctx.createGain();
    this.stretchGain.gain.value = 0.0;

    this.stretchOsc.connect(this.stretchGain);
    this.stretchGain.connect(this.masterGain);
    this.stretchOsc.start();
  }

  setSoundOn(on) {
    this.soundOn = Boolean(on);
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.soundOn ? 0.6 : 0.0, this.ctx.currentTime, 0.02);
    }
  }

  canSpawnNode() {
    if (!this.soundOn) return false;
    this.init();
    if (!this.ctx) return false;

    const now = performance.now();
    this.nodeTimestamps = this.nodeTimestamps.filter((t) => now - t < 1000);
    if (this.nodeTimestamps.length >= 20) return false; // Throttle max 20 nodes/sec
    this.nodeTimestamps.push(now);
    return true;
  }

  // (1) 지속 '쭈욱' 소리: 포인터 이동 속도에 따라 frequency 120~420Hz, gain 0~0.08
  updateStretch(speedNormalized) {
    if (!this.soundOn || !this.ctx || !this.stretchOsc || !this.stretchGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, speedNormalized));
    const targetFreq = 120 + clamped * 300;
    const targetGain = clamped > 0.03 ? clamped * 0.08 : 0.0;

    this.stretchOsc.frequency.setTargetAtTime(targetFreq, now, 0.03);
    this.stretchGain.gain.setTargetAtTime(targetGain, now, 0.03);
  }

  stopStretch() {
    if (!this.ctx || !this.stretchGain) return;
    this.stretchGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.04);
  }

  // (2) '꾹' 누르는 소리: white noise → BiquadFilter(bandpass, Q 1.2) → Gain (attack 8ms / decay 120ms)
  playPress(depth = 0.5) {
    if (!this.canSpawnNode() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = false;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    const freq = 300 + Math.max(0, Math.min(1, depth)) * 1200;
    filter.frequency.setValueAtTime(freq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 0.55), now + 0.13);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    const offset = Math.random() * 1.0;
    src.start(now, offset, 0.15);
  }

  // (3) 크런치 베이스 바삭 소리: 60~90ms 간격 짧은 noise burst
  playCrunch() {
    const nowMs = performance.now();
    if (nowMs - this.lastCrunchTime < 65) return;
    if (!this.canSpawnNode() || !this.noiseBuffer) return;
    this.lastCrunchTime = nowMs;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 0.9 + Math.random() * 0.25;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.8;
    filter.frequency.setValueAtTime(1400 + Math.random() * 900, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.20, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now, Math.random() * 1.2, 0.055);
  }

  // (4) 파츠 부딪힘: 사인 800Hz · 20ms 짧은 click (동시 최대 3개)
  playPartClink(pitchMultiplier = 1.0) {
    if (this.activeClinks >= 3) return;
    if (!this.canSpawnNode()) return;

    this.activeClinks++;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = (760 + Math.random() * 140) * pitchMultiplier;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.022);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.026);
    osc.onended = () => {
      this.activeClinks = Math.max(0, this.activeClinks - 1);
    };
  }

  // 레시피 해금 / 미션 완료 시 맑은 젤리 차임벨
  playUnlockChime() {
    if (!this.canSpawnNode()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.065;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }
}

export const asmrAudio = new SlimeAsmrAudio();

