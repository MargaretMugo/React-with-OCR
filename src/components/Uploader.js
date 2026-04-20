import React, { useRef, useState } from "react";

export default function Uploader({ image, onFile, onReset }) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) onFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  if (image) {
    return (
      <div className="uploader-preview">
        <img src={image.dataUrl} alt="preview" className="preview-img" />
        <div className="preview-info">
          <div className="preview-name">{image.name}</div>
          <div className="preview-sub">Ready to extract</div>
          <button className="btn-ghost" onClick={onReset}>
            Remove &amp; upload another
          </button>
        </div>
      </div>
    );
  }

  return (
    <label
      className={`uploader ${dragging ? "drag-over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <div className="uploader-icon">🖼</div>
      <p>Drop an image here, or <strong>click to browse</strong></p>
      <p className="sub">PNG, JPG, WEBP · Screenshots, scans, photos</p>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </label>
  );
}
