export type TargetType = "comment" | "post" | "community";
export type Verdict =
  | "highly_trustworthy"
  | "mostly_trustworthy"
  | "mixed_or_uncertain"
  | "low_trust"
  | "very_low_trust";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export type Claim = {
  id: string;
  text: string;
  type: string;
  status: "supported" | "partially_supported" | "contradicted" | "unverified";
};

export type ReportItem = {
  id: string;
  label: string;
  body: string;
  score: number;
  verdict: Verdict;
  riskLevel: RiskLevel;
  claims: Claim[];
  reasoning: string[];
  evidenceGaps: string[];
  reviewQuestions: string[];
};

export type SampleReport = {
  id: string;
  type: TargetType;
  title: string;
  sourceUrl: string;
  subreddit: string;
  generatedAt: string;
  summary: {
    score: number;
    verdict: Verdict;
    riskLevel: RiskLevel;
    confidence: number;
    sampleSize: string;
    headline: string;
    explanation: string;
  };
  metrics: Array<{
    label: string;
    value: string;
    tone: "neutral" | "good" | "warning" | "risk";
  }>;
  topClaims: Claim[];
  learningNotes: string[];
  reviewQuestions: string[];
  items: ReportItem[];
  metadata: {
    schemaVersion: string;
    promptVersion: string;
    model: string;
  };
};
