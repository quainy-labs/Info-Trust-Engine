import Link from "next/link";
import { getMetricsSummary } from "@/lib/feedback-store";

export const dynamic = "force-dynamic";

export default function MetricsPage() {
  const summary = getMetricsSummary();
  const eventRows = Object.entries(summary.counts).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return (
    <main className="report-shell">
      <header className="report-header">
        <nav className="top-nav" aria-label="Metrics navigation">
          <Link href="/">Info Trust Engine</Link>
          <Link href="/examples">Sample reports</Link>
        </nav>
        <p className="eyebrow">Internal metrics</p>
        <h1>Market-test signal dashboard.</h1>
        <p className="lede">
          In-memory development metrics for scan, report, export, share, and
          usefulness events.
        </p>
      </header>

      <section className="report-grid">
        <article className="report-card summary-card">
          <p className="eyebrow">Total events</p>
          <div className="score-big">{summary.totalEvents}</div>
        </article>
        <article className="report-card">
          <p className="eyebrow">Usefulness</p>
          <div className="metric-grid">
            <div className="metric metric-good">
              <span>Useful</span>
              <strong>{summary.usefulCount}</strong>
            </div>
            <div className="metric metric-warning">
              <span>Not useful</span>
              <strong>{summary.notUsefulCount}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="report-grid">
        <article className="report-card">
          <p className="eyebrow">Event counts</p>
          <dl className="metadata-list">
            {eventRows.map(([eventType, count]) => (
              <div key={eventType}>
                <dt>{eventType}</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
        </article>
        <article className="report-card">
          <p className="eyebrow">Latest events</p>
          <dl className="metadata-list">
            {summary.latestEvents.map((event) => (
              <div key={event.id}>
                <dt>{event.eventType}</dt>
                <dd>{event.targetId ?? event.value ?? event.id}</dd>
              </div>
            ))}
          </dl>
        </article>
      </section>
    </main>
  );
}
