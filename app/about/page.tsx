import Link from "next/link";

export const metadata = {
  title: "About",
  description:
    "How Info Trust Engine evaluates Reddit discussion quality and what its limits are."
};

export default function AboutPage() {
  return (
    <main className="report-shell">
      <header className="report-header">
        <nav className="top-nav" aria-label="About navigation">
          <Link href="/">Info Trust Engine</Link>
          <Link href="/examples">Sample reports</Link>
        </nav>
        <p className="eyebrow">About / limits</p>
        <h1>AI as reasoning support, not truth authority.</h1>
        <p className="lede">
          Info Trust Engine is a Quainy market-test tool for inspecting Reddit
          claims, reasoning quality, evidence gaps, and risk signals.
        </p>
      </header>

      <section className="report-grid">
        <article className="report-card">
          <p className="eyebrow">What it helps with</p>
          <h2>Better judgment while browsing Reddit.</h2>
          <p>
            The report separates claims, advice, context, uncertainty, and
            reasoning patterns. It is designed to help readers build capability,
            not depend blindly on scores.
          </p>
        </article>
        <article className="report-card">
          <p className="eyebrow">What it does not do</p>
          <h2>No final truth verdict.</h2>
          <p>
            The tool does not replace expert review, moderation decisions, or
            source verification. Medical, legal, financial, safety, and civic
            claims require extra caution.
          </p>
        </article>
      </section>

      <section className="report-grid">
        <article className="report-card">
          <p className="eyebrow">Privacy</p>
          <h2>Minimal data by default.</h2>
          <p>
            The market-test build stores generated reports and feedback events
            in memory during development. Raw Reddit usernames should not be
            stored unless a later feature explicitly requires it.
          </p>
        </article>
        <article className="report-card">
          <p className="eyebrow">Current access limit</p>
          <h2>Reddit API credentials needed.</h2>
          <p>
            Public Reddit JSON may return 403 from some environments. The app
            already surfaces that clearly. Next production path: Reddit API
            credentials or exported thread JSON upload.
          </p>
        </article>
      </section>
    </main>
  );
}
