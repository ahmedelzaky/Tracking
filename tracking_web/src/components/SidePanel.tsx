import { Check, Clipboard, Clock3, Hash, Radio } from "lucide-react";
import { useMemo, useState } from "react";
import SyntaxHighlighter from "react-syntax-highlighter";
import { vs2015 } from "react-syntax-highlighter/dist/esm/styles/hljs";

type SidePanelProps = {
  lastUpdate: string;
  topic: string;
  lastPayload: string;
};

export function SidePanel({ lastUpdate, topic, lastPayload }: SidePanelProps) {
  const [copied, setCopied] = useState(false);

  const parsedPayload = useMemo(() => {
    try {
      return JSON.parse(lastPayload);
    } catch {
      return null;
    }
  }, [lastPayload]);

  const formattedPayload = parsedPayload
    ? JSON.stringify(parsedPayload, null, 2)
    : lastPayload;

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(formattedPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside className="side-panel">
      <article className="card info-card">
        <h2>
          <Radio className="card-icon" aria-hidden="true" />
          Session
        </h2>
        <dl className="info-list">
          <div>
            <dt>
              <Clock3 className="label-icon" aria-hidden="true" />
              Last browser update
            </dt>
            <dd>{lastUpdate}</dd>
          </div>
          <div>
            <dt>
              <Hash className="label-icon" aria-hidden="true" />
              Latest topic
            </dt>
            <dd>{topic || "--"}</dd>
          </div>
        </dl>
      </article>

      <article className="card raw-card">
        <div className="card-heading">
          <h2>
            <Clipboard className="card-icon" aria-hidden="true" />
            Last payload
          </h2>
          <button
            className="icon-btn"
            type="button"
            onClick={copyPayload}
            title="Copy payload"
            aria-label="Copy payload"
          >
            {copied ? (
              <Check className="btn-icon" aria-hidden="true" />
            ) : (
              <Clipboard className="btn-icon" aria-hidden="true" />
            )}
          </button>
        </div>
        {parsedPayload ? (
          <SyntaxHighlighter
            className="payload-highlight"
            language="json"
            style={vs2015}
            customStyle={{
              margin: "1rem 0 0",
              minHeight: "240px",
              borderRadius: "16px",
              border: "1px solid #3c3c3c",
              background: "#1e1e1e",
              padding: "0.9rem",
              fontFamily: "var(--mono)",
              fontSize: "0.9rem",
            }}
            wrapLongLines
          >
            {formattedPayload}
          </SyntaxHighlighter>
        ) : (
          <pre>{formattedPayload}</pre>
        )}
      </article>
    </aside>
  );
}
