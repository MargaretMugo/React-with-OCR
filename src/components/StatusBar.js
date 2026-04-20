import React from "react";

export default function StatusBar({ status, error }) {
  if (status === "idle") return null;

  if (status === "loading") {
    return (
      <div className="status-bar loading">
        <div className="spinner" />
        Sending image to Claude Vision API…
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="status-bar done">
        ✓ Table extracted successfully — preview below
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="status-bar error">
        ✕ {error || "Something went wrong. Check your API key and try again."}
      </div>
    );
  }

  return null;
}
