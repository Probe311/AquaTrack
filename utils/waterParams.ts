export function calculateCo2FromKhPh(kh: number, ph: number): number {
  if (kh <= 0 || ph <= 0) return 0;
  return Math.round(3 * kh * Math.pow(10, 7 - ph));
}
