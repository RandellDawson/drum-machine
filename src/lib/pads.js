import { drumPads } from './sounds.js';

export default class Pads {
    constructor(updatePlayer) {
        this.pads = document.querySelector('.pads');
        this.pads.innerHTML = this.create();
        this.pads.addEventListener('mousedown', function ({ target: { id: letter } }) {
            updatePlayer(letter);
        });
    }

    
    create() {
        return Object
          .keys(drumPads)
          .reduce((padsHTML, key) => (
              padsHTML += `<button class="drum-pad" id="${key}">${key}</button>`
          ), '');
    }
};
