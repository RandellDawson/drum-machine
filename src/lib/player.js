import { sounds } from './sounds.js';
import { sequencerStatus } from './sequencer.js';
import { handleClick, updateProps, updateBtns } from './btn.js';

export default class Player {
    constructor(sequencer) {
        this.on = false;
        this.btnColor = 'green';
        this.btn = document.getElementById('btnPlay');
        this.btn.disabled = true;
        this.btn.addEventListener('click', handleClick.bind(this));
        this.btn.updateProps = updateProps.bind(this);
        this.btnRecord = document.getElementById('btnRecord');
        this.sequencer = sequencer;
    }

    start() {
        this.btnRecord.disabled = true;
        updateBtns(this.sequencer.app);
        sequencerStatus.innerText = 'Playing...';
        this.sequencer.run();
    }

    stop() {
        this.sequencer.pause();
    }

    play(id) {
        sounds[id].currentTime = 0;
        sounds[id].play();
    }
};
