import type { SiteContent } from "../lib/parse-site";
import { Icon } from "./icon";
import { InlineMarkdown } from "./inline-markdown";
import { LinkRow } from "./link-row";

type ContactProps = {
  contact: SiteContent["contact"];
};

export function Contact({ contact }: ContactProps) {
  return (
    <section
      className="section contact"
      id="contact"
      aria-labelledby="contact-title"
    >
      <h2 className="heading" id="contact-title">
        {contact.heading}
      </h2>
      <div className="contact-body reveal">
        <p className="contact-lead">
          <InlineMarkdown text={contact.lead} />
        </p>
        <a
          className="contact-email"
          href={`mailto:${contact.email}`}
          translate="no"
        >
          {contact.email}
          <Icon name="arrow-up-right" className="ext-icon" />
        </a>
        <LinkRow links={contact.links} className="contact-links" />
      </div>
    </section>
  );
}
