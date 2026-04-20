import React, { useState, useRef, useCallback } from "react";
import Uploader from "./components/Uploader";
import TablePreview from "./components/TablePreview";
import StatusBar from "./components/StatusBar";
import "./App.css";

// ── helpers ──────────────────────────────────────────────────────────────────

function parseTableFromText(text) {
  /**
   * Claude returns OCR'd table data as pipe-separated rows or plain lines.
   * This parser handles both formats and normalises into { headers, rows }.
   */
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.match(/^[-|]+$/)); // strip dividers

  if (lines.length === 0) return null;

  // Detect pipe-separated format
  const isPipe = lines[0].includes("|");

  const splitLine = (line) =>
    isPipe
      ? line
          .split("|")
          .map((c) => c.trim())
          .filter((c) => c !== "")
      : line.split(/\t|,{2,}|\s{3,}/).map((c) => c.trim());

  const rows = lines.map(splitLine);
  const maxCols = Math.max(...rows.map((r) => r.length));

  // Pad short rows
  const normalised = rows.map((r) => {
    while (r.length < maxCols) r.push("");
    return r;
  });

  const [headers, ...dataRows] = normalised;
  return { headers, rows: dataRows };
}

function tableToCSV({ headers, rows }) {
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(",")];
  rows.forEach((row) => lines.push(row.map(escape).join(",")));
  return lines.join("\r\n");
}

function downloadCSV(csv, filename = "extracted_data.csv") {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── component ─────────────────────────────────────────────────────────────────

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [image, setImage] = useState(null);       // { dataUrl, base64, mimeType, name }
  const [table, setTable] = useState(null);        // { headers, rows }
  const [rawText, setRawText] = useState("");
  const [status, setStatus] = useState("idle");    // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleImage = useCallback((file) => {
    setTable(null);
    setRawText("");
    setStatus("idle");
    setErrorMsg("");

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setImage({
        dataUrl,
        base64: dataUrl.split(",")[1],
        mimeType: file.type || "image/jpeg",
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleExtract = async () => {
    if (!image) return;
    if (!apiKey.trim()) {
      setErrorMsg("Please enter your Anthropic API key first.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: image.mimeType,
                    data: image.base64,
                  },
                },
                {
                  type: "text",
                  text: `Extract the table(s) from this image.
Return the data as pipe-separated rows, like this:
Header 1 | Header 2 | Header 3
Value 1  | Value 2  | Value 3

Rules:
- First row must be column headers.
- Each data row on its own line.
- Use | as separator.
- No markdown fences, no explanations — only the table text.
- If multiple tables exist, combine them under shared headers if possible.
- If there is no table, extract all text as a single-column table with header "Content".`,
                },
              ],
            },
          ],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error?.message || `API error ${res.status}`);
      }

      const text =
        data.content?.find((b) => b.type === "text")?.text || "";
      setRawText(text);

      const parsed = parseTableFromText(text);
      if (!parsed) throw new Error("Could not parse a table from the response.");

      setTable(parsed);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  const handleDownload = () => {
    if (!table) return;
    const csv = tableToCSV(table);
    const baseName = image?.name?.replace(/\.[^.]+$/, "") || "extracted";
    downloadCSV(csv, `${baseName}.csv`);
  };

  const handleReset = () => {
    setImage(null);
    setTable(null);
    setRawText("");
    setStatus("idle");
    setErrorMsg("");
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            <span className="logo-text">OCR → CSV</span>
          </div>
          <p className="tagline">Upload an image, extract structured data, download as CSV</p>
        </div>
      </header>

      <main className="app-main">
        {/* API Key */}
        <section className="card api-key-card">
          <label className="field-label" htmlFor="apikey">
            Anthropic API Key
          </label>
          <input
            id="apikey"
            type="password"
            className="text-input"
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <p className="hint">
            Your key stays in the browser and is never stored.{" "}
            <a href="https://console.anthropic.com/keys" target="_blank" rel="noreferrer">
              Get a key →
            </a>
          </p>
        </section>

        {/* Upload */}
        <section className="card">
          <div className="section-title">1 — Upload image</div>
          <Uploader image={image} onFile={handleImage} onReset={handleReset} />
        </section>

        {/* Extract */}
        <section className="card extract-card">
          <div className="section-title">2 — Extract &amp; download</div>
          <div className="action-row">
            <button
              className="btn btn-primary"
              onClick={handleExtract}
              disabled={!image || status === "loading"}
            >
              {status === "loading" ? "Extracting…" : "Extract table"}
            </button>
            {table && (
              <button className="btn btn-success" onClick={handleDownload}>
                Download CSV
              </button>
            )}
          </div>

          <StatusBar status={status} error={errorMsg} />
        </section>

        {/* Preview */}
        {table && (
          <section className="card">
            <div className="section-title">3 — Preview</div>
            <TablePreview table={table} />
          </section>
        )}

        {/* Raw OCR output (collapsible) */}
        {rawText && (
          <details className="card raw-card">
            <summary>Raw OCR output</summary>
            <pre className="raw-text">{rawText}</pre>
          </details>
        )}
      </main>

      <footer className="app-footer">
        Built with React + Claude Vision API
      </footer>
    </div>
  );
}
