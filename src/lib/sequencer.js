import { clearFlashes } from './app-utils.js';
const sequencerStatus = document.getElementById('sequencer-status');

class Sequencer {
  constructor(app) {
    this.app = app;
    this.times = [];
    this.waitTimes = [];
    this.timer = null;
    this.recording = false;
  }
  start() {
    this.times = [];
    this.startTime = performance.now();
    this.recording = true;
  }
  stop() {
    this.recording = false;
    this.waitTimes = this.times.slice();
  }
  addTime(sound) {
    if (this.recording) this.times.push([sound, performance.now() - this.startTime]);
  }
  run() {
    clearTimeout(this.timer);
    clearFlashes();
    const started = performance.now();
    let index = 0;
    const next = () => {
      if (!this.app.player.on) return;
      if (index === this.waitTimes.length) {
        this.timer = setTimeout(() => this.end(), 500);
        return;
      }
      const [letter, offset] = this.waitTimes[index++];
      this.timer = setTimeout(() => {
        if (!this.app.player.on) return;
        this.app.updatePlayer(letter);
        next();
      }, Math.max(0, started + offset - performance.now()));
    };
    next();
  }
  end() {
    clearTimeout(this.timer);
    this.timer = null;
    clearFlashes();
    this.app.recorder.btn.disabled = false;
    this.app.player.on = false;
    this.app.player.btn.updateProps();
    this.app.recorder.btn.updateProps();
    sequencerStatus.innerText = 'Player stopped';
  }
}
export { Sequencer, sequencerStatus };
