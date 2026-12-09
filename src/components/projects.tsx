import type { ProjectItem } from "../lib/parse-site";
import { Icon } from "./icon";
import { InlineMarkdown } from "./inline-markdown";

type ProjectsProps = {
  heading: string;
  items: ProjectItem[];
};

export function Projects({ heading, items }: ProjectsProps) {
  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <h2 className="heading" id="projects-title">
        {heading}
      </h2>

      <ol className="project-list reveal">
        {items.map((project, index) => {
          const external = /^https?:\/\//.test(project.href);
          return (
            <li className="project" key={project.name}>
              <span className="project-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="title project-title">
                <a
                  className="title-link"
                  href={project.href}
                  aria-label={project.name}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  {project.name}
                  <Icon name="arrow-up-right" className="ext-icon" />
                </a>
              </h3>
              <div className="project-body">
                <p className="project-desc">
                  <InlineMarkdown text={project.description} />
                </p>
                <p className="project-meta">
                  [{project.tags.join("] [")}] · {project.period}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
