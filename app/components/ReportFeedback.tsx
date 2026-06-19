"use client";

import { useState } from "react";

export function ReportFeedback({ targetId }: { targetId: string }) {
  const [state, setState] = useState<"idle" | "sent">("idle");

  async function sendFeedback(value: "useful" | "not_useful") {
    await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        eventType: "feedback_submitted",
        targetId,
        value
      })
    });
    setState("sent");
  }

  async function trackShare() {
    await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        eventType: "report_shared",
        targetId
      })
    });

    if (navigator.share) {
      await navigator.share({
        title: "Info Trust Engine report",
        url: window.location.href
      });
      return;
    }

    await navigator.clipboard.writeText(window.location.href);
    setState("sent");
  }

  return (
    <article className="report-card feedback-card">
      <p className="eyebrow">Feedback</p>
      <h2>Was this report useful?</h2>
      {state === "sent" ? (
        <p className="hint">Feedback saved. This helps decide what to build next.</p>
      ) : (
        <div className="feedback-actions">
          <button type="button" onClick={() => sendFeedback("useful")}>
            Useful
          </button>
          <button type="button" onClick={() => sendFeedback("not_useful")}>
            Not useful
          </button>
          <button type="button" onClick={trackShare}>
            Share report
          </button>
        </div>
      )}
    </article>
  );
}
