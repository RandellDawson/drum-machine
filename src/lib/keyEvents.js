import { drumPads } from './sounds.js';
export default function createEventListeners() {
  const held = new Set();
  window.addEventListener('keydown', event => {
    const letter = event.key.toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(drumPads, letter) || held.has(letter)) return;
    held.add(letter);
    document.getElementById(letter).classList.add('on');
    this.updatePlayer(letter);
  });
  window.addEventListener('keyup', event => {
    const letter = event.key.toUpperCase();
    if (held.delete(letter)) document.getElementById(letter).classList.remove('on');
  });
  window.addEventListener('blur', () => {
    held.forEach(letter => document.getElementById(letter).classList.remove('on'));
    held.clear();
  });
}
