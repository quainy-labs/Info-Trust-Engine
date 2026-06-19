import { NextResponse } from "next/server";
import { getSampleReport } from "@/lib/sample-reports";
import { trackEvent } from "@/lib/feedback-store";
import { getStoredReport } from "@/lib/report-store";

type ExportRouteProps = {
  params: Promise<{
    targetId: string;
  }>;
};

export async function GET(_request: Request, { params }: ExportRouteProps) {
  const { targetId } = await params;
  const report = getSampleReport(targetId) ?? getStoredReport(targetId);

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }
  trackEvent({
    eventType: "export_clicked",
    targetId: report.id,
    metadata: {
      type: report.type
    }
  });

  return NextResponse.json(report, {
    headers: {
      "Content-Disposition": `attachment; filename="${report.id}.json"`
    }
  });
}
