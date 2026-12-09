import type { ExperienceItem } from "../lib/parse-site";
import { Icon } from "./icon";
import { InlineMarkdown } from "./inline-markdown";

type ExperienceProps = {
  heading: string;
  items: ExperienceItem[];
};

export function Experience({ heading, items }: ExperienceProps) {
  return (
    <section
      className="section"
      id="experience"
      aria-labelledby="experience-title"
    >
      <h2 className="heading" id="experience-title">
        {heading}
      </h2>

      <ol className="experience-list reveal">
        {items.map((company) => {
          const external = /^https?:\/\//.test(company.href);
          return (
            <li className="experience-item" key={company.company}>
              <div className="exp-meta">
                <h3 className="title">
                  <a
                    className="title-link"
                    href={company.href}
                    aria-label={company.company}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                  >
                    {company.company}
                    <Icon name="arrow-up-right" className="ext-icon" />
                  </a>
                </h3>
                <p className="meta-line">{company.period}</p>
              </div>

              <div className="exp-roles">
                {company.roles.map((role) => (
                  <article
                    className="role"
                    key={`${role.title}-${role.period}`}
                  >
                    <header className="role-head">
                      <h4>{role.title}</h4>
                      <p className="meta-line">{role.period}</p>
                    </header>
                    <ul className="arrow-list">
                      {role.bullets.map((bullet, index) => (
                        <li key={index}>
                          <InlineMarkdown text={bullet} />
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
