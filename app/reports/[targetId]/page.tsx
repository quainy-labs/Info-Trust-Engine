import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportFeedback } from "@/app/components/ReportFeedback";
import { getSampleReport } from "@/lib/sample-reports";
import { trackEvent } from "@/lib/feedback-store";
import { getStoredReport } from "@/lib/report-store";
import type { SampleReport, RiskLevel, Verdict } from "@/lib/report-types";

type ReportPageProps = {
  params: Promise<{
    targetId: string;
  }>;
};

const verdictLabels: Record<Verdict, string> = {
  highly_trustworthy: "Highly trustworthy",
  mostly_trustworthy: "Mostly trustworthy",
  mixed_or_uncertain: "Mixed or uncertain",
  low_trust: "Low trust",
  very_low_trust: "Very low trust"
};

const riskLabels: Record<RiskLevel, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
  critical: "Critical risk"
};

export async function generateStaticParams() {
  const { sampleReports } = await import("@/lib/sample-reports");
  return sampleReports.map((report) => ({ targetId: report.id }));
}

export const dynamicParams = true;

export default async function ReportPage({ params }: ReportPageProps) {
  const { targetId } = await params;
  const report = getSampleReport(targetId) ?? getStoredReport(targetId);

  if (!report) {
    notFound();
  }
  trackEvent({
    eventType: "report_viewed",
    targetId: report.id,
    metadata: {
      type: report.type
    }
  });

  return (
    <main className="report-shell">
      <ReportHeader report={report} />
      <section className="report-grid">
        <SummaryPanel report={report} />
        <ClaimsPanel report={report} />
      </section>
      <section className="report-section">
        <div className="section-heading">
          <p className="eyebrow">Reasoning walkthrough</p>
          <h2>What drives this score</h2>
        </div>
        <div className="item-list">
          {report.items.map((item) => (
            <article className="report-card" key={item.id}>
              <div className="item-heading">
                <div>
                  <p className="eyebrow">{item.label}</p>
                  <h3>{item.body}</h3>
                </div>
                <div className="score-pill">{item.score}</div>
              </div>
              <div className="compact-grid">
                <SignalBlock title="Reasoning" items={item.reasoning} />
                <SignalBlock title="Evidence gaps" items={item.evidenceGaps} />
                <SignalBlock title="Review questions" items={item.reviewQuestions} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="report-grid">
        <LearningPanel report={report} />
        <MetadataPanel report={report} />
      </section>
      <ReportFeedback targetId={report.id} />
    </main>
  );
}

function ReportHeader({ report }: { report: SampleReport }) {
  return (
    <header className="report-header">
      <nav className="top-nav" aria-label="Report navigation">
        <Link href="/">Info Trust Engine</Link>
        <Link href="/examples">Sample reports</Link>
      </nav>
      <p className="eyebrow">{report.type} report / r/{report.subreddit}</p>
      <h1>{report.title}</h1>
      <p className="lede">{report.summary.headline}</p>
      <div className="report-actions">
        <a href={report.sourceUrl}>Source on Reddit</a>
        <a href={`/reports/${report.id}/export`}>Export JSON</a>
      </div>
    </header>
  );
}

function SummaryPanel({ report }: { report: SampleReport }) {
  return (
    <article className="report-card summary-card">
      <p className="eyebrow">Summary</p>
      <div className="score-row">
        <div className="score-big">{report.summary.score}</div>
        <div>
          <h2>{verdictLabels[report.summary.verdict]}</h2>
          <p>{riskLabels[report.summary.riskLevel]}</p>
        </div>
      </div>
      <p>{report.summary.explanation}</p>
      <div className="metric-grid">
        {report.metrics.map((metric) => (
          <div className={`metric metric-${metric.tone}`} key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>
    </article>
  );
}

function ClaimsPanel({ report }: { report: SampleReport }) {
  return (
    <article className="report-card">
      <p className="eyebrow">Claims</p>
      <h2>Top claims to inspect</h2>
      <div className="claim-list">
        {report.topClaims.map((claim) => (
          <div className="claim" key={claim.id}>
            <span>{claim.status.replaceAll("_", " ")}</span>
            <p>{claim.text}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

function LearningPanel({ report }: { report: SampleReport }) {
  return (
    <article className="report-card">
      <p className="eyebrow">Learning notes</p>
      <SignalBlock title="Build better judgment" items={report.learningNotes} />
      <SignalBlock title="Questions to ask" items={report.reviewQuestions} />
    </article>
  );
}

function MetadataPanel({ report }: { report: SampleReport }) {
  return (
    <article className="report-card">
      <p className="eyebrow">Trace</p>
      <dl className="metadata-list">
        <div>
          <dt>Schema</dt>
          <dd>{report.metadata.schemaVersion}</dd>
        </div>
        <div>
          <dt>Prompt</dt>
          <dd>{report.metadata.promptVersion}</dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd>{report.metadata.model}</dd>
        </div>
        <div>
          <dt>Sample</dt>
          <dd>{report.summary.sampleSize}</dd>
        </div>
        <div>
          <dt>Confidence</dt>
          <dd>{Math.round(report.summary.confidence * 100)}%</dd>
        </div>
      </dl>
    </article>
  );
}

function SignalBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="signal-block">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
