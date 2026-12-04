import './style.css';
import createEventListeners from './lib/keyEvents';
import { Sequencer } from './lib/sequencer';
import Player from './lib/player';
import Recorder from './lib/recorder';
import Pads from './lib/pads';
import updatePlayer from './lib/app-utils';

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
