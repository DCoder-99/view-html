"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";

type FileState = {
  name: string;
  size: number;
  html: string;
};

const emptyPreview = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        font-family: Arial, sans-serif;
        color: #253047;
        background: #f6f7fb;
      }
      main {
        max-width: 560px;
        padding: 32px;
        text-align: center;
      }
      h1 { margin: 0 0 12px; font-size: 28px; }
      p { margin: 0; line-height: 1.6; }
    </style>
  </head>
  <body>
    <main>
      <h1>Chua co file HTML</h1>
      <p>Upload file .html de xem noi dung tai khung preview nay.</p>
    </main>
  </body>
</html>`;

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileState, setFileState] = useState<FileState | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [previewMode, setPreviewMode] = useState<"fit" | "mobile" | "desktop">("fit");
  const [showSource, setShowSource] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const previewHtml = fileState?.html ?? emptyPreview;
  const canOpen = Boolean(fileState);

  useEffect(() => {
    const blob = new Blob([previewHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [previewHtml]);

  async function readHtmlFile(file: File) {
    setError("");
    setNotice("");

    const lowerName = file.name.toLowerCase();
    const isHtml = lowerName.endsWith(".html") || lowerName.endsWith(".htm") || file.type === "text/html";

    if (!isHtml) {
      setError("Vui long chon file .html hoac .htm.");
      return;
    }

    try {
      const html = await file.text();
      setFileState({
        name: file.name,
        size: file.size,
        html
      });
      setShowSource(false);
    } catch {
      setError("Khong the doc file nay. Hay thu lai voi file HTML khac.");
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void readHtmlFile(file);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    if (file) void readHtmlFile(file);
  }

  function handleReset() {
    setFileState(null);
    setError("");
    setNotice("");
    setShowSource(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function openInNewTab() {
    if (!canOpen || !previewUrl) return;
    window.open(previewUrl, "_blank", "noopener,noreferrer");
  }

  async function copySource() {
    if (!fileState) return;

    try {
      await navigator.clipboard.writeText(fileState.html);
      setError("");
      setNotice("Da copy ma HTML.");
    } catch {
      setNotice("");
      setError("Trinh duyet khong cho copy tu dong. Hay mo source va copy thu cong.");
    }
  }

  function downloadFile() {
    if (!fileState || !previewUrl) return;

    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = fileState.name;
    link.click();
    setError("");
    setNotice("Da bat dau tai file.");
  }

  const previewFrameClass = `previewFrame ${previewMode}`;

  return (
    <main className="shell">
      <section className="workspace" aria-label="HTML viewer">
        <aside className="panel">
          <div>
            <p className="eyebrow">HTML Viewer</p>
            <h1>Upload va xem file HTML</h1>
            <p className="intro">
              File duoc doc truc tiep tren trinh duyet cua ban, khong can upload len server.
            </p>
          </div>

          <label
            className={`dropzone ${isDragging ? "dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <input ref={inputRef} type="file" accept=".html,.htm,text/html" onChange={handleInputChange} />
            <span className="uploadIcon" aria-hidden="true">
              HTML
            </span>
            <strong>Chon file hoac keo tha</strong>
            <small>Ho tro .html va .htm</small>
          </label>

          {error ? <p className="error">{error}</p> : null}
          {notice ? <p className="notice">{notice}</p> : null}

          <div className="fileInfo">
            <span>File hien tai</span>
            <strong>{fileState?.name ?? "Chua chon file"}</strong>
            <small>{fileState ? formatBytes(fileState.size) : "Preview mau dang hien thi"}</small>
          </div>

          <div className="actions">
            <button type="button" onClick={() => inputRef.current?.click()}>
              Chon file
            </button>
            <button type="button" onClick={openInNewTab} disabled={!canOpen}>
              Mo tab moi
            </button>
            <button type="button" onClick={downloadFile} disabled={!canOpen}>
              Tai xuong
            </button>
            <button type="button" onClick={copySource} disabled={!canOpen}>
              Copy HTML
            </button>
            <button type="button" className="secondary" onClick={() => setShowSource((value) => !value)} disabled={!canOpen}>
              {showSource ? "An source" : "Xem source"}
            </button>
            <button type="button" className="secondary" onClick={handleReset} disabled={!fileState}>
              Xoa
            </button>
          </div>
        </aside>

        <section className="previewArea" aria-label="Preview">
          <div className="previewBar">
            <div className="previewTitle">
              <span>{fileState?.name ?? "preview.html"}</span>
              <small>{fileState ? "Dang hien thi file cua ban" : "Dang cho upload"}</small>
            </div>
            <div className="modeSwitch" aria-label="Kich thuoc preview">
              <button
                type="button"
                className={previewMode === "fit" ? "active" : ""}
                onClick={() => setPreviewMode("fit")}
              >
                Fit
              </button>
              <button
                type="button"
                className={previewMode === "mobile" ? "active" : ""}
                onClick={() => setPreviewMode("mobile")}
              >
                Mobile
              </button>
              <button
                type="button"
                className={previewMode === "desktop" ? "active" : ""}
                onClick={() => setPreviewMode("desktop")}
              >
                Desktop
              </button>
            </div>
          </div>
          <div className="previewCanvas">
            {showSource && fileState ? (
              <textarea
                className="sourceView"
                readOnly
                spellCheck={false}
                value={fileState.html}
                aria-label="HTML source"
              />
            ) : (
              <iframe
                key={previewUrl || "empty-preview"}
                className={previewFrameClass}
                title="HTML preview"
                src={previewUrl || "about:blank"}
                sandbox="allow-forms allow-modals allow-popups allow-scripts"
              />
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
