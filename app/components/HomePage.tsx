import { getDictionary } from "../i18n";
import { getLocalizedAdvisor } from "../lib/catalog";
import { articleToPath, viewToPath, type Lang } from "../lib/i18n-routes";
import { BrandMark } from "./BrandMark";
import SiteChrome from "./SiteChrome";
import DeviceAdvisor from "./islands/DeviceAdvisor";

export default function HomePage({ lang }: { lang: Lang }) {
  const { home } = getDictionary(lang);
  const advisor = getLocalizedAdvisor(lang);
  const firstArticleHref = articleToPath(lang, "learn", "run-first-local-model");

  return (
    <SiteChrome lang={lang} view="home">
      <main>
        <section className="hero" data-page-banner>
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-copy">
            <div className="status-line">
              <span className="pulse" /> OPEN COMMUNITY · BUILDING IN PUBLIC
            </div>
            <h1>
              {home.heroH1.before}
              <br />
              <em>{home.heroH1.em}</em>
              {home.heroH1.after}
            </h1>
            <p>{home.heroDesc}</p>
            <div className="hero-actions">
              <a className="primary" href="#device-lab">
                {home.matchDevice} <span aria-hidden="true">↓</span>
              </a>
              <a className="text-button" href={viewToPath(lang, "learn")}>
                {home.startPath} <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="community-stats">
              {home.stats.map((item) => (
                <div key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="signal-panel" aria-label={home.signalAria}>
            <div className="signal-head">
              <span>LOCAL STACK / 01</span>
              <span className="live-dot">LIVE</span>
            </div>
            <div className="orbit-wrap">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="center-chip">
                <BrandMark className="hero-logo" priority />
              </div>
              <span className="node node-model">
                OPEN
                <br />
                MODELS
              </span>
              <span className="node node-device">
                YOUR
                <br />
                DEVICE
              </span>
              <span className="node node-data">
                PRIVATE
                <br />
                DATA
              </span>
              <span className="node node-app">
                REAL
                <br />
                APPS
              </span>
            </div>
            <div className="signal-foot">
              <span>DEVICE OWNED</span>
              <span>OFFLINE READY</span>
              <span>OPEN SOURCE</span>
            </div>
          </div>
        </section>

        <DeviceAdvisor
          advisor={advisor}
          installHref={firstArticleHref}
          benchmarksHref={viewToPath(lang, "benchmarks")}
        />

        <section className="radar-section">
          <div className="section-title-row">
            <div>
              <span>COMMUNITY RADAR</span>
              <h2>{home.radarTitle}</h2>
            </div>
            <a href={viewToPath(lang, "learn")}>{home.radarAll}</a>
          </div>
          <div className="radar-grid">
            <article className="feature-card dark-card">
              <span className="card-index">01 / GUIDE</span>
              <h3>
                {home.radar[0].line1}
                <br />
                {home.radar[0].line2}
              </h3>
              <p>{home.radar[0].desc}</p>
              <a href={firstArticleHref}>{home.radar[0].cta} ↗</a>
              <div className="mini-terminal">
                <span>$ local-ai check --device</span>
                <span className="terminal-ok">✓ 32GB unified memory</span>
                <span className="terminal-ok">✓ local inference ready</span>
              </div>
            </article>
            <article className="feature-card">
              <span className="card-index green">02 / BENCHMARK</span>
              <h3>
                {home.radar[1].line1}
                <br />
                {home.radar[1].line2}
              </h3>
              <p>{home.radar[1].desc}</p>
              <div className="metric">
                <strong>42.8</strong>
                <span>
                  tok/s
                  <br />
                  {home.metricLabel}
                </span>
              </div>
              <a href={viewToPath(lang, "benchmarks")}>{home.radar[1].cta} →</a>
            </article>
            <article className="feature-card bounty-feature">
              <span className="card-index orange">03 / BOUNTY</span>
              <h3>
                {home.radar[2].line1}
                <br />
                {home.radar[2].line2}
              </h3>
              <p>{home.radar[2].desc}</p>
              <div className="reward">
                <span>{home.rewardLabel}</span>
                <strong>¥8,000</strong>
              </div>
              <a href={viewToPath(lang, "bounties")}>{home.radar[2].cta} →</a>
            </article>
          </div>
        </section>

        <section className="pathways">
          <div className="pathways-copy">
            <span>START YOUR PATH</span>
            <h2>
              {home.pathwaysTitle.line1}
              <br />
              {home.pathwaysTitle.line2}
            </h2>
            <p>{home.pathwaysDesc}</p>
          </div>
          <div className="path-list">
            {home.pathways.map((pathway) => (
              <a key={pathway.n} href={viewToPath(lang, pathway.target)}>
                <span>{pathway.n}</span>
                <strong>{pathway.title}</strong>
                <small>{pathway.desc}</small>
                <b aria-hidden="true">↗</b>
              </a>
            ))}
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
