"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { parseRedditUrl, type RedditTarget } from "@/lib/reddit-url";

const targetLabels: Record<RedditTarget["type"], string> = {
  comment: "Comment scan",
  post: "Post scan",
  community: "Community scan"
};

export function RedditUrlAnalyzer() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [target, setTarget] = useState<RedditTarget | null>(null);
  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = parseRedditUrl(url);

    if (!result.ok) {
      setTarget(null);
      setError(result.error);
      return;
    }

    setError("");
    setTarget(result.target);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });
      const payload = (await response.json()) as {
        report_url?: string;
        error?: string;
      };

      if (!response.ok || !payload.report_url) {
        throw new Error(payload.error ?? "Analysis failed.");
      }

      router.push(payload.report_url);
    } catch (analyzeError) {
      setError(
        analyzeError instanceof Error
          ? analyzeError.message
          : "Analysis failed. Try a sample report."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <form className="analyzer" aria-label="Analyze Reddit link" onSubmit={handleSubmit}>
      <label htmlFor="reddit-url">Reddit URL</label>
      <div className="input-row">
        <input
          id="reddit-url"
          inputMode="url"
          name="reddit-url"
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://www.reddit.com/r/..."
          type="text"
          value={url}
        />
        <button disabled={isAnalyzing} type="submit">
          {isAnalyzing ? "Analyzing..." : "Analyze Reddit link"}
        </button>
      </div>

      {error ? <p className="form-message error">{error}</p> : null}

      {target ? (
        <div className="target-preview" aria-live="polite">
          <p className="eyebrow">Detected target</p>
          <h2>{targetLabels[target.type]}</h2>
          <dl>
            <div>
              <dt>Subreddit</dt>
              <dd>r/{target.subreddit}</dd>
            </div>
            {target.postId ? (
              <div>
                <dt>Post ID</dt>
                <dd>{target.postId}</dd>
              </div>
            ) : null}
            {target.commentId ? (
              <div>
                <dt>Comment ID</dt>
                <dd>{target.commentId}</dd>
              </div>
            ) : null}
          </dl>
          <p className="hint">
            {isAnalyzing
              ? "Fetching Reddit context and running mock evaluator."
              : "Detection ready. Live scan starts from this target."}
          </p>
          <a className="inline-action" href={`/reports/sample-${target.type}`}>
            View sample report
          </a>
        </div>
      ) : (
        <p className="hint">
          First quick scan needs no login. Comment, post, and community links
          are supported.
        </p>
      )}
    </form>
  );
}
