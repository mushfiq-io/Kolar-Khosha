export function formatBDT(amount) {
  const n = Math.round(Number(amount) || 0);
  return '৳' + n.toLocaleString('en-US');
}

export const ORDER_STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered'];
export const CATEGORIES = ['tops', 'bottoms', 'footwear', 'accessories'];
