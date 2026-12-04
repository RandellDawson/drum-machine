import { drumPads } from './sounds.js';

const triggers = ['Q', 'E', 'Z', 'X'];
const padTimers = new Map();
let backgroundTimer = null;
const duration = 100;

function flashBackground(letter) {
  if (!triggers.includes(letter)) return;
  clearTimeout(backgroundTimer);
  const hex = () => '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
  const middle = 40 + Math.floor(Math.random() * 26);
  document.body.style.background = `radial-gradient(${hex()} 0%, ${hex()} ${middle}%, ${hex()} ${middle + 30}%)`;
  backgroundTimer = setTimeout(() => {
    document.body.style.removeProperty('background');
    backgroundTimer = null;
  }, duration);
}

function flashPad(letter) {
  const pad = document.getElementById(letter);
  clearTimeout(padTimers.get(letter));
  pad.classList.add('playback-on');
  padTimers.set(letter, setTimeout(() => {
    pad.classList.remove('playback-on');
    padTimers.delete(letter);
  }, duration));
}

export function clearFlashes() {
  clearTimeout(backgroundTimer);
  backgroundTimer = null;
  document.body.style.removeProperty('background');
  padTimers.forEach((timer, letter) => {
    clearTimeout(timer);
    document.getElementById(letter).classList.remove('playback-on');
  });
  padTimers.clear();
}

export default function updatePlayer(letter) {
  if (!Object.prototype.hasOwnProperty.call(drumPads, letter)) return;
  if (this.recorder.on) this.sequencer.addTime(letter);
  this.player.play(letter);
  if (this.player.on) {
    flashPad(letter);
    flashBackground(letter);
  }
  document.getElementById('soundText').innerText = drumPads[letter].text;
}
