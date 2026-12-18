import { template } from 'mall';

class TicketCard extends HTMLElement {
  static observedAttributes = ['name', 'free'];
  #button;
  #heading;

  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.append(template.content.cloneNode(true));
    this.#button = root.querySelector('button');
    this.#heading = root.querySelector('h3');
  }

  #choose = () => {
    this.#button.dispatchEvent(new CustomEvent('vali-pilet', {
      detail: this.getAttribute('name'), bubbles: true, composed: true
    }));
  };

  connectedCallback() {
    this.#button.addEventListener('click', this.#choose);
    this.#update();
  }

  disconnectedCallback() {
    this.#button.removeEventListener('click', this.#choose);
  }

  attributeChangedCallback() { this.#update(); }

  #update() {
    const free = Number(this.getAttribute('free'));
    this.#heading.textContent = this.getAttribute('name') ?? 'Sündmus';
    this.#button.disabled = !(free > 0);
    this.#button.textContent = free > 0 ? 'Vaata saali · ' + free + ' vaba' : 'Välja müüdud';
  }
}
customElements.define('ticket-card', TicketCard);
