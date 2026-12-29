// Small mechanical noises for the parts you can touch, made on the spot from filtered noise.
let ctx: AudioContext | null = null;
let last = 0;

const noise = (frequency: number, length: number, volume: number, q = 2) => {
  if (!sounds.on) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const at = ctx.currentTime;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = q;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(at);
  } catch {
    // No sound on this device. The clock works without it.
  }
};

export const sounds = {
  on: true,
  press: () => { noise(1500, 0.03, 0.7); noise(320, 0.05, 0.9); },
  release: () => noise(2300, 0.02, 0.35),
  // One tooth of a wheel. Fast turning must not pile up hundreds of them.
  tooth: () => {
    const now = performance.now();
    if (now - last < 18) return;
    last = now;
    noise(3400 + Math.random() * 500, 0.014, 0.5, 4);
  },
};
