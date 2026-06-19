import { RedditUrlAnalyzer } from "./components/RedditUrlAnalyzer";

const examples = [
  {
    title: "Comment-level claim check",
    href: "/reports/sample-comment",
    description:
      "Inspect one comment in parent/post context: claims, advice risk, confidence, and what to verify next."
  },
  {
    title: "Post-level discussion scan",
    href: "/reports/sample-post",
    description:
      "Summarize thread quality: high-signal replies, low-trust comments, unsupported claims, and risky advice."
  },
  {
    title: "Community-level quality snapshot",
    href: "/reports/sample-community",
    description:
      "Sample recent community discussion: recurring claim patterns, evidence culture, and reasoning profile."
  }
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <nav className="home-nav" aria-label="Main navigation">
        <a href="/examples">Sample reports</a>
        <a href="/about">About</a>
        <a href="/metrics">Metrics</a>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">QUAINY / INFO TRUST ENGINE</p>
          <h1>Understand Reddit claims before you trust them.</h1>
          <p className="lede">
            Paste a Reddit comment, post, or community link. Info Trust Engine
            shows claim quality, reasoning issues, evidence gaps, and risk
            signals.
          </p>
        </div>

        <RedditUrlAnalyzer />
      </section>

      <section className="proof-grid" aria-label="Analysis modes">
        {examples.map((example) => (
          <a className="mode-card report-link-card" href={example.href} key={example.href}>
            <p className="eyebrow">MODE</p>
            <h2>{example.title}</h2>
            <p>{example.description}</p>
          </a>
        ))}
      </section>

      <section className="info-band" aria-label="How it works">
        <div>
          <p className="eyebrow">How it works</p>
          <h2>Claim, evidence, reasoning, context, uncertainty.</h2>
        </div>
        <p>
          Info Trust Engine does not declare final truth. It turns Reddit
          discussion into a structured reasoning report so readers can inspect
          what is being claimed, what support is missing, and what to check
          before acting.
        </p>
      </section>
    </main>
  );
}
