import { clearFlashes } from './app-utils.js';
const sequencerStatus = document.getElementById('sequencer-status');

class Sequencer {
  constructor(app) {
    this.app = app;
    this.times = [];
    this.waitTimes = [];
    this.timer = null;
    this.recording = false;
    this.resetPosition();
  }
  resetPosition() {
    this.index = 0;
    this.position = 0;
    this.started = null;
  }
  start() {
    this.resetPosition();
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
    this.started = performance.now() - this.position;
    const next = () => {
      if (!this.app.player.on) return;
      if (this.index === this.waitTimes.length) {
        const endOffset = this.waitTimes[this.index - 1][1] + 500;
        this.timer = setTimeout(() => this.end(), Math.max(0, this.started + endOffset - performance.now()));
        return;
      }
      const [letter, offset] = this.waitTimes[this.index];
      this.timer = setTimeout(() => {
        if (!this.app.player.on) return;
        this.index++;
        this.app.updatePlayer(letter);
        next();
      }, Math.max(0, this.started + offset - performance.now()));
    };
    next();
  }
  pause() {
    if (this.started !== null) this.position = performance.now() - this.started;
    this.finish('Player paused');
  }
  end() {
    this.resetPosition();
    this.finish('Player stopped');
  }
  finish(status) {
    clearTimeout(this.timer);
    this.timer = null;
    clearFlashes();
    this.app.recorder.btn.disabled = false;
    this.app.player.on = false;
    this.app.player.btn.updateProps();
    this.app.recorder.btn.updateProps();
    this.started = null;
    sequencerStatus.innerText = status;
  }
}
export { Sequencer, sequencerStatus };
