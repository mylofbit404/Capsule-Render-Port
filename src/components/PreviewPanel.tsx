import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardBody,
  CardHead,
  CardTitle,
} from "bmates-ui";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { createCopyableOutputs } from "../generator/query";
import type { CopyFormat } from "../generator/query";

type PreviewPanelProps = {
  imageUrl: string;
  publicUrl: string;
  onCopy: (format: CopyFormat) => void;
  copied: CopyFormat | null;
};

const COPY_FORMATS: Array<{
  format: CopyFormat;
  label: string;
  copiedLabel: string;
  outputKey: CopyFormat;
}> = [
  { format: "html", label: "HTML", copiedLabel: "Copied HTML", outputKey: "html" },
  {
    format: "markdown",
    label: "Markdown",
    copiedLabel: "Copied Markdown",
    outputKey: "markdown",
  },
  { format: "url", label: "URL", copiedLabel: "Copied URL", outputKey: "url" },
];

function CopyIcon() {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function PreviewPanel({
  imageUrl,
  publicUrl,
  onCopy,
  copied,
}: PreviewPanelProps) {
  const debouncedImageUrl = useDebouncedValue(imageUrl, 350);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const outputs = createCopyableOutputs(publicUrl);

  useEffect(() => {
    setStatus("loading");
  }, [debouncedImageUrl]);

  return (
    <Card className="preview-card">
      <CardHead className="preview-heading">
        <div>
          <p className="eyebrow">Live preview</p>
          <CardTitle>Your Capsule Render image</CardTitle>
        </div>
        <Badge
          variant={
            status === "error"
              ? "danger"
              : status === "ready"
                ? "success"
                : "secondary"
          }
        >
          {status === "error"
            ? "Unavailable"
            : status === "ready"
              ? "Ready"
              : "Updating"}
        </Badge>
      </CardHead>
      <CardBody className="preview-body">
        <div className="image-stage" aria-busy={status === "loading"}>
          {status !== "error" && (
            <img
              key={debouncedImageUrl}
              src={debouncedImageUrl}
              alt="Generated Capsule Render image"
              onLoad={() => setStatus("ready")}
              onError={() => setStatus("error")}
            />
          )}
          {status === "loading" && (
            <div className="image-loading">Rendering preview…</div>
          )}
          {status === "error" && (
            <Alert variant="warning">
              <AlertDescription>
                The image API is unavailable. Check <code>/api/health</code>{" "}
                and open the generated URL directly. On Vercel, confirm that{" "}
                <code>/api</code> functions deployed and Deployment Protection
                is disabled.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="copyable-outputs" aria-label="Copyable image formats">
          {COPY_FORMATS.filter(({ format }) => format !== "url").map(
            ({ format, label, outputKey }) => (
              <div className="url-block copyable-output" key={format}>
                <span className="url-label">{label}</span>
                <code>{outputs[outputKey]}</code>
              </div>
            ),
          )}
          <div className="url-block copyable-output">
            <span className="url-label">URL</span>
            <a href={publicUrl} target="_blank" rel="noreferrer">
              {publicUrl}
            </a>
          </div>
        </div>

        <div className="preview-actions">
          {COPY_FORMATS.map(({ format, label, copiedLabel }) => (
            <Button
              key={format}
              variant="outline"
              onClick={() => onCopy(format)}
              aria-label={`Copy ${label}`}
            >
              {copied === format ? <CheckIcon /> : <CopyIcon />}
              {copied === format ? copiedLabel : `Copy ${label}`}
            </Button>
          ))}
          <Button
            variant="outline"
            onClick={() =>
              window.open(publicUrl, "_blank", "noopener,noreferrer")
            }
          >
            Open image
            <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 3h7v7" />
              <path d="M10 14 21 3" />
              <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
            </svg>
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
