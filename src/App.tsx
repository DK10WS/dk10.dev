import siteSource from "../content/site.md?raw";
import { Activity } from "./components/activity";
import { Contact } from "./components/contact";
import { Experience } from "./components/experience";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { Hero } from "./components/hero";
import { IconSprite } from "./components/icon";
import { Marquee } from "./components/marquee";
import { Projects } from "./components/projects";
import { useMotion, useReveal, useTheme } from "./lib/hooks";
import { parseSite } from "./lib/parse-site";

const site = parseSite(siteSource);

export default function App() {
  const { theme, toggleTheme } = useTheme(site.meta.themeColor);
  const { paused, toggleMotion } = useMotion();
  useReveal();

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>

      <IconSprite />

      <Header
        brand={site.brand}
        nav={site.nav}
        paused={paused}
        onToggleMotion={toggleMotion}
        onToggleTheme={toggleTheme}
      />

      <main id="content" tabIndex={-1}>
        <div className="container">
          <Hero hero={site.hero} theme={theme} paused={paused} />
        </div>

        <Marquee items={site.marquee} />

        <div className="container">
          <Experience
            heading={site.headings.experience}
            items={site.experience}
          />
          <Projects heading={site.headings.projects} items={site.projects} />
          <Activity heading={site.headings.activity} activity={site.activity} />
          <Contact contact={site.contact} />
        </div>
      </main>

      <Footer footer={site.footer} />
    </>
  );
}
