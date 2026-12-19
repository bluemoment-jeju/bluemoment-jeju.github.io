// Each row is one bar of eighth notes. Zero leaves space for the surf.
const melody = [
  [48, 0, 55, 64, 67, 0, 71, 0],
  [47, 0, 55, 0, 69, 67, 0, 0],
  [45, 0, 52, 60, 64, 0, 67, 0],
  [40, 0, 52, 0, 59, 0, 0, 0],
  [41, 0, 53, 57, 64, 0, 72, 0],
  [40, 0, 55, 0, 67, 64, 0, 0],
  [38, 0, 53, 57, 62, 0, 65, 0],
  [43, 0, 55, 0, 64, 0, 62, 0],
];

const rate = 22050;
// Wavetable keeps the first tap responsive on mobile.
const size = 8192;
const sine = Float32Array.from({ length: size }, (_, i) => Math.sin(i * 2 * Math.PI / size));
const wave = (cycles: number) => sine[(cycles * size) & (size - 1)];

// Render once so the audio clock can loop seamlessly without a JS timer.
function pluck(track: Float32Array, time: number, note: number) {
  const pitch = 440 * 2 ** ((note - 69) / 12);
  const stride = pitch / rate;
  const start = Math.round(time * rate);
  const decay = Math.exp(-(3.2 + pitch / 500) / rate);
  let level = note < 50 ? 0.082 : 0.06;
  for (let i = 0; i < rate * 2; i++) {
    const phase = i * stride;
    const tone = wave(phase) + 0.22 * wave(phase * 2.003);
    track[(start + i) % track.length] += tone * level * Math.min(i / 200, 1);
    level *= decay;
  }
}

export function createAmbience() {
  const audio = new AudioContext();
  const volume = audio.createGain();
  volume.connect(audio.destination);
  const sea = audio.createBuffer(1, rate * melody.length * 3.2, rate);
  const samples = sea.getChannelData(0);
  let foam = 0;
  for (let i = 0; i < samples.length; i++) {
    const phase = i / samples.length;
    foam += 0.17 * (Math.random() * 2 - 1 - foam);
    samples[i] = foam * (0.024 + 0.012 * wave(phase * 4) + 0.006 * wave(phase * 7));
  }
  melody.forEach((bar, b) => bar.forEach((note, i) => {
    if (note) pluck(samples, b * 3.2 + i * 0.4, note);
  }));
  const bell = audio.createBuffer(1, rate * 2.4, rate);
  pluck(bell.getChannelData(0), 0, 76);
  pluck(bell.getChannelData(0), 0.12, 84);

  function play(buffer: AudioBuffer, loop = false) {
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(volume);
    source.start();
  }
  volume.gain.setValueAtTime(0, audio.currentTime);
  volume.gain.linearRampToValueAtTime(1, audio.currentTime + 0.35);
  play(sea, true);
  const sync = () => document.hidden ? audio.suspend() : audio.resume();
  document.addEventListener("visibilitychange", sync);
  void sync();

  let disposed = false;
  return {
    chime() {
      if (!disposed) play(bell);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      document.removeEventListener("visibilitychange", sync);
      const now = audio.currentTime;
      const level = volume.gain.value;
      volume.gain.cancelScheduledValues(now);
      volume.gain.setValueAtTime(level, now);
      volume.gain.setTargetAtTime(0, now, 0.015);
      window.setTimeout(() => void audio.close(), 100);
    },
  };
}
