import { NextResponse } from "next/server";
import { trackEvent, type FeedbackEventType } from "@/lib/feedback-store";

const allowedEvents = new Set<FeedbackEventType>([
  "scan_started",
  "scan_completed",
  "scan_failed",
  "report_viewed",
  "report_shared",
  "export_clicked",
  "feedback_submitted"
]);

export async function POST(request: Request) {
  const body = (await request.json()) as {
    eventType?: unknown;
    targetId?: unknown;
    value?: unknown;
    metadata?: unknown;
  };

  if (typeof body.eventType !== "string" || !allowedEvents.has(body.eventType as FeedbackEventType)) {
    return NextResponse.json({ error: "Invalid feedback event." }, { status: 400 });
  }

  const event = trackEvent({
    eventType: body.eventType as FeedbackEventType,
    targetId: typeof body.targetId === "string" ? body.targetId : undefined,
    value: typeof body.value === "string" ? body.value : undefined,
    metadata: isRecord(body.metadata) ? body.metadata : {}
  });

  return NextResponse.json({ ok: true, event_id: event.id });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
