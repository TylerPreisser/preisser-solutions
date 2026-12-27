import { money } from "./money";

export function HeroTotal({
  value,
  show,
  exact = false,
  className = "",
}: {
  value: number;
  show: boolean;
  exact?: boolean;
  className?: string;
}) {
  return (
    <span className={className ? `fb-hero-total ${className}` : "fb-hero-total"}>
      {money(value, { show, exact })}
    </span>
  );
}
