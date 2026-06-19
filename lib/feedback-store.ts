export type FeedbackEventType =
  | "scan_started"
  | "scan_completed"
  | "scan_failed"
  | "report_viewed"
  | "report_shared"
  | "export_clicked"
  | "feedback_submitted";

export type FeedbackEvent = {
  id: string;
  targetId?: string;
  eventType: FeedbackEventType;
  value?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

const globalStore = globalThis as typeof globalThis & {
  __infoTrustFeedbackEvents?: FeedbackEvent[];
};

const events = globalStore.__infoTrustFeedbackEvents ?? [];
globalStore.__infoTrustFeedbackEvents = events;

export function trackEvent(event: Omit<FeedbackEvent, "id" | "createdAt">) {
  const stored: FeedbackEvent = {
    ...event,
    id: `evt-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString()
  };
  events.push(stored);
  return stored;
}

export function listEvents() {
  return [...events];
}

export function getMetricsSummary() {
  const counts = events.reduce<Record<string, number>>((summary, event) => {
    summary[event.eventType] = (summary[event.eventType] ?? 0) + 1;
    return summary;
  }, {});

  const usefulCount = events.filter(
    (event) => event.eventType === "feedback_submitted" && event.value === "useful"
  ).length;
  const notUsefulCount = events.filter(
    (event) =>
      event.eventType === "feedback_submitted" && event.value === "not_useful"
  ).length;

  return {
    totalEvents: events.length,
    counts,
    usefulCount,
    notUsefulCount,
    latestEvents: events.slice(-20).reverse()
  };
}
