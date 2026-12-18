export function showSeats(container) {
  const table = document.createElement('table');
  table.createCaption().textContent = 'Näidissaal · O tähendab vaba ja X võetud kohta';
  for (const name of ['A', 'B', 'C']) {
    const row = table.insertRow();
    for (let i = 1; i <= 4; i++) {
      const cell = row.insertCell();
      cell.textContent = name + i + (i === 3 ? ' X' : ' O');
    }
  }
  container.replaceChildren(table);
}
