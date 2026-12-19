export const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host { display: block; padding: 1rem; background: white; color: black;
            border: 2px solid var(--line, gray); border-radius: .5rem; }
    h3 { color: black; margin-block-start: 0; }
    button { padding: .5em 1em; cursor: pointer; }
  </style>
  <h3><slot name="name">Sündmus</slot></h3>
  <p><slot name="time"></slot></p>
  <button type="button" part="button">Vali kohad</button>
`;
