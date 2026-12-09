import type { SiteLink } from "../lib/parse-site";

type LinkRowProps = {
  links: SiteLink[];
  className?: string;
};

export function LinkRow({ links, className }: LinkRowProps) {
  return (
    <ul className={className ? `link-row ${className}` : "link-row"}>
      {links.map((link) => {
        const external = /^https?:\/\//.test(link.href);
        return (
          <li key={`${link.label}-${link.href}`}>
            <a
              href={link.href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
            >
              [ {link.label} ↗ ]
            </a>
          </li>
        );
      })}
    </ul>
  );
}
