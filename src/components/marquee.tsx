import type { MarqueeItem } from "../lib/parse-site";
import { Icon } from "./icon";

type MarqueeProps = {
  items: MarqueeItem[];
};

function MarqueeList({ items }: MarqueeProps) {
  return (
    <ul className="marquee-list">
      {items.map((item) => (
        <li key={item.label}>
          <Icon name={item.icon} className="tech-icon" />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function Marquee({ items }: MarqueeProps) {
  return (
    <div className="marquee-band">
      <p className="sr-only">
        Tools I work with: {items.map((item) => item.label).join(", ")}.
      </p>
      <div className="marquee" aria-hidden="true">
        <MarqueeList items={items} />
        <MarqueeList items={items} />
      </div>
    </div>
  );
}
