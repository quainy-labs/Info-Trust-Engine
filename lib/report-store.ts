import type { SampleReport } from "./report-types";

const globalStore = globalThis as typeof globalThis & {
  __infoTrustReports?: Map<string, SampleReport>;
};

const reports = globalStore.__infoTrustReports ?? new Map<string, SampleReport>();
globalStore.__infoTrustReports = reports;

export function saveReport(report: SampleReport) {
  reports.set(report.id, report);
  return report;
}

export function getStoredReport(id: string) {
  return reports.get(id);
}
