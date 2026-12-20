export function sortByPriceAsc(items) {
  return [...items].sort((a, b) => a.price - b.price);
}

export function sortByPriceDesc(items) {
  return [...items].sort((a, b) => b.price - a.price);
}