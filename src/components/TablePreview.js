import React from "react";

export default function TablePreview({ table }) {
  if (!table) return null;
  const { headers, rows } = table;

  return (
    <div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i}>{h || `Column ${i + 1}`}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="row-count">
        {rows.length} row{rows.length !== 1 ? "s" : ""} · {headers.length} column{headers.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
