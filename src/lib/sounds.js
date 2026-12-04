const drumPads = {
  Q: {sound: 'Heater-1', text: 'HEATER-1'},
  W: {sound: 'Heater-2', text: 'HEATER-2'},
  E: {sound: 'Heater-3', text: 'HEATER-3'},
  A: {sound: 'Heater-4_1', text: 'HEATER-4'},
  S: {sound: 'Heater-6', text: 'CLAP'},
  D: {sound: 'Dsc_Oh', text: 'OPEN HH'},
  Z: {sound: 'Kick_n_Hat', text: 'KICK N\' HAT'},
  X: {sound: 'RP4_KICK_1', text: 'KICK'},
  C: {sound: 'Cev_H2', text: 'CLOSED HH'}
};

// Decode samples ahead of time; resume the audio engine on a user gesture.
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let context;
try {
  if (AudioEngine) context = new AudioEngine({ latencyHint: 'interactive' });
} catch (error) {
  console.warn('Web Audio unavailable:', error);
}

const buffers = new Map();
const fallback = new Map();
const active = new Map();
for (const [key, { sound }] of Object.entries(drumPads)) {
  const url = `sounds/${sound}.wav`;
  const audio = new Audio(url);
  audio.preload = 'auto';
  fallback.set(key, audio);
  if (context) {
    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then(data => context.decodeAudioData(data))
      .then(buffer => buffers.set(key, buffer))
      .catch(error => console.warn('Sample preload failed:', key, error));
  }
}

function unlockAudio() {
  if (context && context.state !== 'running') {
    context.resume().catch(error => console.warn('Audio resume failed:', error));
  }
}
window.addEventListener('pointerdown', unlockAudio, { capture: true });
window.addEventListener('keydown', unlockAudio, { capture: true });

function playSound(key) {
  const buffer = buffers.get(key);
  if (context && buffer && context.state === 'running') {
    // Preserve the original same-pad retrigger behavior.
    const previous = active.get(key);
    if (previous) previous.stop();
    const audio = fallback.get(key);
    if (!audio.paused) audio.pause();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    active.set(key, source);
    source.onended = () => {
      source.disconnect();
      if (active.get(key) === source) active.delete(key);
    };
    source.start();
  } else {
    unlockAudio();
    const audio = fallback.get(key);
    audio.currentTime = 0;
    audio.play().catch(error => console.warn('Audio playback failed:', error));
  }
}

export { drumPads, playSound };
