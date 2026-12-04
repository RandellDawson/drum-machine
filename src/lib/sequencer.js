import { clearFlashes } from './app-utils.js';
const sequencerStatus = document.getElementById('sequencer-status');

const timeDisplay = document.getElementById('sequence-time');
const progress = document.getElementById('sequence-progress');

function formatTime(ms) {
  const tenths = Math.floor(Math.max(0, ms) / 100);
  const minutes = String(Math.floor(tenths / 600)).padStart(2, '0');
  const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
  return `${minutes}:${seconds}.${tenths % 10}`;
}

class Sequencer {
  constructor(app) {
    this.app = app;
    this.times = [];
    this.waitTimes = [];
    this.timer = null;
    this.recording = false;
    this.resetPosition();
    this.progressFrame = null;
    this.duration = 0;
  }
  showProgress(elapsed, total = null) {
    if (total === null || elapsed === 0) progress.classList.remove('paused');
    const label = total === null ? formatTime(elapsed) :
      `${formatTime(elapsed)} / ${formatTime(total)}`;
    if (timeDisplay.textContent !== label) timeDisplay.textContent = label;
    progress.max = total || 1;
    progress.value = total ? Math.min(elapsed, total) : 0;
  }
  stopProgress() {
    cancelAnimationFrame(this.progressFrame);
    this.progressFrame = null;
  }
  trackProgress() {
    this.stopProgress();
    const tick = () => {
      if (this.recording) {
        this.showProgress(performance.now() - this.startTime);
      } else if (this.started !== null) {
        this.showProgress(Math.min(this.duration, performance.now() - this.started), this.duration);
      } else return;
      this.progressFrame = requestAnimationFrame(tick);
    };
    tick();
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
    this.trackProgress();
  }
  stop() {
    this.recording = false;
    this.waitTimes = this.times.slice();
    this.stopProgress();
    this.duration = this.waitTimes.length ? this.waitTimes[this.waitTimes.length - 1][1] + 500 : 0;
    this.showProgress(0, this.duration);
  }
  addTime(sound) {
    if (this.recording) this.times.push([sound, performance.now() - this.startTime]);
  }
  run() {
    clearTimeout(this.timer);
    clearFlashes();
    progress.classList.remove('paused');
    this.started = performance.now() - this.position;
    this.trackProgress();
    const next = () => {
      if (!this.app.player.on) return;
      if (this.index === this.waitTimes.length) {
        const endOffset = this.duration;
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
    this.showProgress(Math.min(this.position, this.duration), this.duration);
    progress.classList.add('paused');
    this.finish('Paused');
  }
  end() {
    this.showProgress(this.duration, this.duration);
    this.resetPosition();
    progress.classList.remove('paused');
    this.finish('Completed');
  }
  finish(status) {
    this.stopProgress();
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
