import { TEMPLATE } from 'mall';

class TicketCard extends HTMLElement {
  static observedAttributes = ['name', 'free'];
  #button;
  #nameFallback;
  #defaultName;

  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.append(TEMPLATE.content.cloneNode(true));
    this.#button = root.querySelector('button');
    this.#nameFallback = root.querySelector('slot[name="name"]');
    this.#defaultName = this.#nameFallback.textContent;
  }

  #choose = () => {
    const slottedName = this.#nameFallback.assignedElements()[0]?.textContent;
    this.#button.dispatchEvent(new CustomEvent('vali-pilet', {
      detail: { id: this.dataset.id, name: slottedName ?? this.getAttribute('name') ?? this.#defaultName },
      bubbles: true, composed: true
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
    this.#nameFallback.textContent = this.getAttribute('name') ?? this.#defaultName;
    this.toggleAttribute('sold-out', !(free > 0));
    this.#button.disabled = !(free > 0);
    this.#button.textContent = free > 0 ? 'Vali kohad' : 'Välja müüdud';
  }
}
customElements.define('ticket-card', TicketCard);
