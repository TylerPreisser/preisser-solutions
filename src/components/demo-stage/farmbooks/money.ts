export function money(amount: number, opts: { show?: boolean; exact?: boolean }): string {
  const fixed = opts.exact ? amount.toFixed(2) : Math.round(amount).toString();
  const [whole, cents] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return cents ? `$${grouped}.${cents}` : `$${grouped}`;
}
