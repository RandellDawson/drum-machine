import createEventListeners from './lib/keyEvents.js';
import { Sequencer } from './lib/sequencer.js';
import Player from './lib/player.js';
import Recorder from './lib/recorder.js';
import Pads from './lib/pads.js';
import updatePlayer from './lib/app-utils.js';

class DrumMachine {
  constructor() {
    this.updatePlayer = updatePlayer.bind(this);
    this.sequencer = new Sequencer(this);
    this.recorder = new Recorder(this.sequencer);
    this.player = new Player(this.sequencer);
    this.pads = new Pads(this.updatePlayer);
    createEventListeners.call(this);
  }
}
new DrumMachine();
