import { sequencerStatus } from './sequencer.js';
import { handleClick, updateProps, updateBtns } from './btn.js';

export default class Recorder {
    constructor(sequencer) {
        this.on = false;
        this.btnColor = 'red';
        this.btn = document.getElementById('btnRecord');
        this.btn.style.color = this.btnColor;
        this.btn.disabled = false;
        this.btn.addEventListener('click', handleClick.bind(this));
        this.btn.updateProps = updateProps.bind(this);
        this.btnPlay = document.getElementById('btnPlay');
        this.sequencer = sequencer;
    }

    start() {
        this.btn.disabled = true;
        this.btnPlay.disabled = true;
        updateBtns(this.sequencer.app);
        this.sequencer.showProgress(0);
        sequencerStatus.innerText = 'Recording in 3...';
        let count = 2;
        const metronome = new Audio();
        metronome.src = 'sounds/metronome.wav';
        metronome.play();
        let countDown = setInterval(() =>{
		  if (count >= 1) {							 
           	metronome.currentTime = 0;
          	 metronome.play();
		  }
            if (count >= 1) sequencerStatus.innerText = `Recording in ${count}...`;
            if (--count < 0) {
                clearInterval(countDown);
                countDown = null;
                this.btn.disabled = false;
                this.btnPlay.disabled = true;
                updateBtns(this.sequencer.app);
                sequencerStatus.innerText = 'Recording...';
                this.sequencer.start();
            }
        }, 1000);
    }

    stop() {
        this.sequencer.stop();
        if (this.sequencer.waitTimes.length) {
            this.btnPlay.disabled = false;
            sequencerStatus.innerText = 'Recorded';
        }
        else {
            sequencerStatus.innerText = 'No Recording';
        }
        updateBtns(this.sequencer.app);
    }
};
