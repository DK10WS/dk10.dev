import { Fragment } from "react";
import type { SiteContent, Theme } from "../lib/parse-site";
import { DonutArt } from "./donut";
import { InlineMarkdown } from "./inline-markdown";
import { LinkRow } from "./link-row";

type HeroProps = {
  hero: SiteContent["hero"];
  theme: Theme;
  paused: boolean;
};

export function Hero({ hero, theme, paused }: HeroProps) {
  const hasAvatarImage = /^(?:https?:\/\/|\/|data:image\/)/.test(hero.avatar);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <DonutArt theme={theme} paused={paused} />

      <p className="eyebrow">
        <span className="avatar" aria-hidden={hasAvatarImage ? undefined : "true"}>
          {hasAvatarImage ? (
            <img
              src={hero.avatar}
              alt={`${hero.name.join(" ")}`}
              decoding="async"
            />
          ) : (
            hero.avatar
          )}
        </span>
        <span>* {hero.eyebrow}</span>
      </p>

      <h1 className="display" id="hero-title" translate="no">
        {hero.name.map((line, index) => (
          <Fragment key={index}>
            {index > 0 ? <br /> : null}
            {line}
          </Fragment>
        ))}
      </h1>

      <div className="hero-grid">
        <div className="hero-intro">
          {hero.intro.map((paragraph, index) => (
            <p key={index}>
              <InlineMarkdown text={paragraph} />
            </p>
          ))}
          <LinkRow links={hero.links} />
        </div>

        <div className="hero-info">
          <p className="ascii-rule" aria-hidden="true">
            <span>+-- more info </span>
            <span className="rule-fill" />
            <span>+</span>
          </p>
          <dl className="info-list">
            {hero.info.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>
                  <InlineMarkdown text={item.detail} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="ascii-rule" aria-hidden="true">
            <span>+</span>
            <span className="rule-fill" />
            <span>+</span>
          </p>
        </div>
      </div>
    </section>
  );
}
