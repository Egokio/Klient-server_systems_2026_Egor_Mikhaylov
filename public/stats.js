export const events = [
  { id: 1, name: 'Kontsert', start: '2027-01-12T19:00', seats: 100, sold: 58, price: 18, venue: 'Narva', organizer: { name: 'Klubi' }, note: undefined },
  { id: 2, name: 'Teatriõhtu', start: '2027-01-15T18:30', seats: 60, sold: 42, price: 18, venue: 'Tartu', note: null },
  { id: 3, name: 'Filmiõhtu', start: '2027-01-20T20:00', seats: 50, sold: 50, price: 0, venue: 'Tallinn' }
];

export const available = rows => rows.filter(s => s.sold < s.seats);
export const list = rows => rows.map(s => ({
  ...s, free: s.seats - s.sold,
  percent: s.seats ? Math.round(100 * s.sold / s.seats) : 0
}));
export const findById = (rows, id) => rows.find(s => s.id === id);
export const revenue = rows => rows.reduce((sum, s) => sum + s.sold * s.price, 0);
export const anyFree = rows => rows.some(s => s.sold < s.seats);
export const allSoldOut = rows => rows.length > 0 && rows.every(s => s.sold >= s.seats);

export function sortBy(rows, field, dir = 'asc') {
  const sign = dir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = a[field], y = b[field];
    const diff = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'et');
    return diff === 0 ? a.id - b.id : sign * diff;
  });
}

export function summary({ name: title, venue = 'teadmata', price = 0 }) {
  return title + ', ' + venue + ', ' + price + ' €';
}
export const organizerName = s => s?.organizer?.name ?? 'teadmata';
export const seatsText = s => (s?.seats ?? '?') + ' kohta';
export const pack = data => JSON.stringify(data);
export function unpack(text) {
  try { return JSON.parse(text); }
  catch { return null; }
}
