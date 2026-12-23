
"use client";

import {
  Copy,
  ExternalLink,
  Trash2,
  Pencil,
  MousePointerClick,
  Check,
} from "lucide-react";
import { useState } from "react";

export default function LinkCard({ link, onDelete, onEdit }) {
  const [copied, setCopied] = useState(false);

  const shortUrl = `${window.location.origin}/${link.shortCode}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy link");
    }
  }

  function editLink() {
    const newUrl = window.prompt(
      "Enter the new destination URL:",
      link.originalUrl
    );

    if (newUrl && newUrl.trim() !== link.originalUrl) {
      onEdit(link._id, newUrl.trim());
    }
  }

  return (
    <div className="link-card">
      <div className="link-main">
        <div className="link-icon">
          <ExternalLink size={19} />
        </div>

        <div className="link-info">
          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>

          <p title={link.originalUrl}>
            {link.originalUrl}
          </p>

          <span>
            Created {new Date(link.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="link-actions">
        <div className="click-count">
          <MousePointerClick size={16} />
          <strong>{link.clicks || 0}</strong>
          <span>clicks</span>
        </div>

        <button onClick={copyLink} title="Copy link">
          {copied ? <Check size={18} /> : <Copy size={18} />}
        </button>

        <button onClick={editLink} title="Edit destination">
          <Pencil size={18} />
        </button>

        <button
          onClick={() => onDelete(link._id)}
          title="Delete link"
          className="delete-btn"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
