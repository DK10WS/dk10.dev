import type { SiteContent } from "../lib/parse-site";
import { Icon } from "./icon";
import { InlineMarkdown } from "./inline-markdown";

type FooterProps = {
  footer: SiteContent["footer"];
};

export function Footer({ footer }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="ascii-rule footer-rule" aria-hidden="true">
          <span className="rule-fill" />
        </p>
        <div className="footer-row">
          <p>
            <InlineMarkdown text={footer.note} />
          </p>
          <a href="#top">
            back to top
            <Icon name="arrow-up" className="back-icon" />
          </a>
        </div>
      </div>
    </footer>
  );
}
