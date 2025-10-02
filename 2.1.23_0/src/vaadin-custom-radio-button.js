import { RadioButton } from '@vaadin/radio-group/src/vaadin-radio-button.js';

const OverrrideRadioButtonElementEventListenersMixin = subclass => class OverrrideRadioButtonElementEventListenersMixin extends subclass {
  ready() {
    // Override RadioButtonElement._addListeners so that it does not add event listeners on
    // keyup/keydown for space bar. This was preventing lists from being created with spaces in the name.
    subclass.prototype._addListeners = () => {
      this._addEventListenerToNode(this, 'down', (e) => {
        if (!this.disabled) {
          this.setAttribute('active', '');
        }
      });
  
      this._addEventListenerToNode(this, 'up', (e) => {
        this.removeAttribute('active');
  
        if (!this.checked && !this.disabled) {
          this.click();
        }
      });
    }

    super.ready();
  }
};

class VaadinCustomRadioButton extends OverrrideRadioButtonElementEventListenersMixin(RadioButton) {
  static get is() {
    return 'vaadin-custom-radio-button';
  }
}

customElements.define(VaadinCustomRadioButton.is, VaadinCustomRadioButton);
export { VaadinCustomRadioButton };
