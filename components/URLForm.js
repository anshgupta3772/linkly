"use client";

import { useState } from "react";
import { Link2, ArrowRight, Loader2 } from "lucide-react";

export default function URLForm({ onCreate }) {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(false);

  function handleMagneticMove(e) {
  if (e.pointerType !== "mouse") return;

  const button = e.currentTarget;
  const content = button.querySelector(".magnetic-content");

  if (!content) return;

  const rect = button.getBoundingClientRect();

  const x = e.clientX - (rect.left + rect.width / 2);
  const y = e.clientY - (rect.top + rect.height / 2);

  content.style.setProperty("--content-x", `${x * 0.12}px`);
  content.style.setProperty("--content-y", `${y * 0.15}px`);
}

  function resetMagnetic(e) {
  const content = e.currentTarget.querySelector(".magnetic-content");

  if (!content) return;

  content.style.setProperty("--content-x", "0px");
  content.style.setProperty("--content-y", "0px");
}

  async function handleSubmit(e) {
    e.preventDefault();

    if (!url.trim()) return;

    setLoading(true);

    try {
      await onCreate(url, alias);
      setUrl("");
      setAlias("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="url-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <h2>Shorten a new link</h2>
          <p>
            Paste your long URL and create a shareable link.
          </p>
        </div>

        <div className="form-icon">
          <Link2 size={22} />
        </div>
      </div>

      <label>Destination URL</label>

      <input
        type="url"
        placeholder="https://example.com/your-very-long-url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
      />

      <label>
        Custom alias <span>(optional)</span>
      </label>

      <div className="alias-input">
        <span>
          {process.env.NEXT_PUBLIC_APP_URL?.replace(
            /^https?:\/\//,
            ""
          ) || "localhost:3000"}
          /
        </span>

        <input
          type="text"
          placeholder="my-custom-link"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          maxLength={30}
        />
      </div>

      <button
  type="submit"
  disabled={loading}
  className="primary-btn magnetic-btn"
  onPointerMove={handleMagneticMove}
  onPointerLeave={resetMagnetic}
>
  <span className="magnetic-content">
    {loading ? (
      <>
        <Loader2 className="spin" size={18} />
        Creating...
      </>
    ) : (
      <>
        Shorten URL
        <ArrowRight size={18} />
      </>
    )}
  </span>
</button>
    </form>
  );
}