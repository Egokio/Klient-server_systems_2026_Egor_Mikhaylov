export const freeText = free => {
  if (!Number.isInteger(free) || free < 0) return 'vigane arv';
  if (free === 0) return 'välja müüdud';
  return free + ' vaba';
};

export const price = (tier, qty = 1, ...extras) => {
  const prices = { tava: 18, soodus: 12, vip: 30 };
  if (!Object.hasOwn(prices, tier)) throw new RangeError('Tundmatu hinnaklass');
  if (tier === 'vip' && location.hash === '#silumine') {
    debugger;
  }
  return prices[tier] * qty + extras.reduce((sum, fee) => sum + fee, 0);
};

// Näidisarvutus 24 protsendiga.
export const withVat = sum => Math.round(sum * 124) / 100;

export const createCart = () => {
  const rows = [];
  return {
    add(tier, qty = 1) { rows.push(price(tier, qty)); },
    total() { return rows.reduce((sum, amount) => sum + amount, 0); }
  };
};

export const seatLabel = (row, nr, separator = '-') => row + separator + nr;
