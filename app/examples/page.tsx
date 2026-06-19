import Link from "next/link";
import { sampleReports } from "@/lib/sample-reports";

export default function ExamplesPage() {
  return (
    <main className="report-shell">
      <header className="report-header">
        <nav className="top-nav" aria-label="Examples navigation">
          <Link href="/">Info Trust Engine</Link>
        </nav>
        <p className="eyebrow">Sample reports</p>
        <h1>See how comment, post, and community scans work.</h1>
        <p className="lede">
          Sample reports show the market-test experience before live Reddit fetch
          and real evaluator calls are connected.
        </p>
      </header>

      <section className="proof-grid" aria-label="Example reports">
        {sampleReports.map((report) => (
          <Link className="mode-card report-link-card" href={`/reports/${report.id}`} key={report.id}>
            <p className="eyebrow">{report.type} report</p>
            <h2>{report.title}</h2>
            <p>{report.summary.headline}</p>
            <strong>{report.summary.score} trust score</strong>
          </Link>
        ))}
      </section>
    </main>
  );
}
