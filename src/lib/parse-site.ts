import { parse as parseYaml } from "yaml";

export const TECH_ICONS = [
  "code",
  "terminal",
  "command",
  "database",
  "box",
  "layers",
  "hexagon",
  "cpu",
  "branch",
  "atom",
  "zap",
  "pen",
  "globe",
  "settings",
] as const;

export type TechIcon = (typeof TECH_ICONS)[number];

export type Theme = "light" | "dark";

export type SiteLink = {
  label: string;
  href: string;
};

export type InfoItem = {
  term: string;
  detail: string;
};

export type MarqueeItem = {
  label: string;
  icon: TechIcon;
};

export type Role = {
  title: string;
  period: string;
  bullets: string[];
};

export type ExperienceItem = {
  company: string;
  href: string;
  period: string;
  roles: Role[];
};

export type ProjectItem = {
  name: string;
  href: string;
  description: string;
  tags: string[];
  period: string;
};

export type SiteContent = {
  meta: {
    title: string;
    description: string;
    ogDescription: string;
    url: string;
    siteName: string;
    themeColor: Record<Theme, string>;
  };
  brand: string;
  nav: SiteLink[];
  headings: {
    experience: string;
    projects: string;
    activity: string;
  };
  hero: {
    avatar: string;
    eyebrow: string;
    name: string[];
    intro: string[];
    links: SiteLink[];
    info: InfoItem[];
  };
  marquee: MarqueeItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  activity: {
    lead: string;
    github: string;
    handle: string;
    weeks: number;
  };
  contact: {
    heading: string;
    lead: string;
    email: string;
    links: SiteLink[];
  };
  footer: {
    note: string;
  };
};

function fail(path: string, message: string): never {
  throw new Error(`content/site.md → ${path}: ${message}`);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    fail(path, "must be a mapping");
  }
  return value as Record<string, unknown>;
}

function list(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) fail(path, "must be a list");
  return value;
}

function text(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    fail(path, "must be a non-empty string");
  }
  return value;
}

function textList(value: unknown, path: string): string[] {
  return list(value, path).map((item, index) =>
    text(item, `${path}[${index}]`),
  );
}

function link(value: unknown, path: string): SiteLink {
  const item = record(value, path);
  return {
    label: text(item.label, `${path}.label`),
    href: text(item.href, `${path}.href`),
  };
}

function techIcon(value: unknown, path: string): TechIcon {
  const name = text(value, path);
  if (!(TECH_ICONS as readonly string[]).includes(name)) {
    fail(path, `unknown icon "${name}" (use one of: ${TECH_ICONS.join(", ")})`);
  }
  return name as TechIcon;
}

function weekCount(value: unknown, path: string): number {
  if (value === undefined) return 53;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    fail(path, "must be a whole number");
  }
  if (value < 1 || value > 104) fail(path, "must be between 1 and 104");
  return value;
}

export function parseSite(source: string): SiteContent {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!match?.[1]) {
    fail("frontmatter", "the file must start with a --- delimited YAML block");
  }

  let data: unknown;
  try {
    data = parseYaml(match[1]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail("frontmatter", message);
  }

  const root = record(data, "frontmatter");

  const metaMap = record(root.meta, "meta");
  const themeColorMap = record(metaMap.themeColor, "meta.themeColor");
  const meta = {
    title: text(metaMap.title, "meta.title"),
    description: text(metaMap.description, "meta.description"),
    ogDescription: text(metaMap.ogDescription, "meta.ogDescription"),
    url: text(metaMap.url, "meta.url"),
    siteName: text(metaMap.siteName, "meta.siteName"),
    themeColor: {
      light: text(themeColorMap.light, "meta.themeColor.light"),
      dark: text(themeColorMap.dark, "meta.themeColor.dark"),
    },
  };

  const nav = list(root.nav, "nav").map((item, index) =>
    link(item, `nav[${index}]`),
  );

  const headingsMap = record(root.headings, "headings");
  const headings = {
    experience: text(headingsMap.experience, "headings.experience"),
    projects: text(headingsMap.projects, "headings.projects"),
    activity: text(headingsMap.activity, "headings.activity"),
  };

  const heroMap = record(root.hero, "hero");
  const hero = {
    avatar: text(heroMap.avatar, "hero.avatar"),
    eyebrow: text(heroMap.eyebrow, "hero.eyebrow"),
    name: textList(heroMap.name, "hero.name"),
    intro: textList(heroMap.intro, "hero.intro"),
    links: list(heroMap.links, "hero.links").map((item, index) =>
      link(item, `hero.links[${index}]`),
    ),
    info: list(heroMap.info, "hero.info").map((item, index) => {
      const entry = record(item, `hero.info[${index}]`);
      return {
        term: text(entry.term, `hero.info[${index}].term`),
        detail: text(entry.detail, `hero.info[${index}].detail`),
      };
    }),
  };

  const marquee = list(root.marquee, "marquee").map((item, index) => {
    const entry = record(item, `marquee[${index}]`);
    return {
      label: text(entry.label, `marquee[${index}].label`),
      icon: techIcon(entry.icon, `marquee[${index}].icon`),
    };
  });

  const experience = list(root.experience, "experience").map((item, index) => {
    const entry = record(item, `experience[${index}]`);
    return {
      company: text(entry.company, `experience[${index}].company`),
      href: text(entry.href, `experience[${index}].href`),
      period: text(entry.period, `experience[${index}].period`),
      roles: list(entry.roles, `experience[${index}].roles`).map(
        (role, roleIndex) => {
          const roleEntry = record(
            role,
            `experience[${index}].roles[${roleIndex}]`,
          );
          return {
            title: text(
              roleEntry.title,
              `experience[${index}].roles[${roleIndex}].title`,
            ),
            period: text(
              roleEntry.period,
              `experience[${index}].roles[${roleIndex}].period`,
            ),
            bullets: textList(
              roleEntry.bullets,
              `experience[${index}].roles[${roleIndex}].bullets`,
            ),
          };
        },
      ),
    };
  });

  const projects = list(root.projects, "projects").map((item, index) => {
    const entry = record(item, `projects[${index}]`);
    return {
      name: text(entry.name, `projects[${index}].name`),
      href: text(entry.href, `projects[${index}].href`),
      description: text(entry.description, `projects[${index}].description`),
      tags: textList(entry.tags, `projects[${index}].tags`),
      period: text(entry.period, `projects[${index}].period`),
    };
  });

  const activityMap = record(root.activity, "activity");
  const activity = {
    lead: text(activityMap.lead, "activity.lead"),
    github: text(activityMap.github, "activity.github"),
    handle: text(activityMap.handle, "activity.handle"),
    weeks: weekCount(activityMap.weeks, "activity.weeks"),
  };

  const contactMap = record(root.contact, "contact");
  const contact = {
    heading: text(contactMap.heading, "contact.heading"),
    lead: text(contactMap.lead, "contact.lead"),
    email: text(contactMap.email, "contact.email"),
    links: list(contactMap.links, "contact.links").map((item, index) =>
      link(item, `contact.links[${index}]`),
    ),
  };

  const footerMap = record(root.footer, "footer");

  return {
    meta,
    brand: text(root.brand, "brand"),
    nav,
    headings,
    hero,
    marquee,
    experience,
    projects,
    activity,
    contact,
    footer: {
      note: text(footerMap.note, "footer.note"),
    },
  };
}
