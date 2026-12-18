export const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host { display: block; padding: 1rem; background: white; color: black;
            border: 2px solid var(--line, gray); border-radius: .5rem; }
    h3 { color: black; margin-block-start: 0; }
    button { padding: .5em 1em; cursor: pointer; }
  </style>
  <h3></h3>
  <button type="button" part="button"></button>
`;
