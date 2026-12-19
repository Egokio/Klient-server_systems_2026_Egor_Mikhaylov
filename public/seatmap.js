export const ROWS = 12;
export const SEATS_PER_ROW = 18;

export function drawSeatmap(host, eventId, sold = new Set()) {
  const table = document.createElement('table');
  table.createCaption().textContent = 'Saaliplaan';
  for (let row = 1; row <= ROWS; row++) {
    const tr = table.insertRow();
    for (let column = 1; column <= SEATS_PER_ROW; column++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.seat = row + '-' + column;
      button.textContent = String(column);
      button.disabled = sold.has(button.dataset.seat);
      tr.insertCell().append(button);
    }
  }
  host.replaceChildren(table);
  return { eventId, seats: ROWS * SEATS_PER_ROW };
}
