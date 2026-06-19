import { NextResponse } from "next/server";
import { analyzeRedditUrl } from "@/lib/analyze/analyze";
import { trackEvent } from "@/lib/feedback-store";
import { saveReport } from "@/lib/report-store";
import { RedditFetchError } from "@/lib/reddit";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: unknown };
    const url = typeof body.url === "string" ? body.url : "";
    trackEvent({
      eventType: "scan_started",
      value: url,
      metadata: {}
    });
    const report = await analyzeRedditUrl(url);
    saveReport(report);
    trackEvent({
      eventType: "scan_completed",
      targetId: report.id,
      value: url,
      metadata: {
        targetType: report.type
      }
    });

    return NextResponse.json({
      target_id: report.id,
      target_type: report.type,
      status: "completed",
      report_url: `/reports/${report.id}`
    });
  } catch (error) {
    trackEvent({
      eventType: "scan_failed",
      metadata: {
        message: error instanceof Error ? error.message : "Unknown error"
      }
    });
    const status = error instanceof RedditFetchError ? 502 : 400;
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to analyze URL."
      },
      { status }
    );
  }
}
