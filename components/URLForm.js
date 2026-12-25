
"use client";

import { useState } from "react";
import { Link2, ArrowRight, Loader2 } from "lucide-react";
import { useSession, signIn } from "next-auth/react";

export default function URLForm({ onCreate }) {
  const { data: session, status } = useSession();

  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(false);
  const [authPrompt, setAuthPrompt] = useState(false);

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

    if (status === "loading") return;

    if (!session?.user) {
      setAuthPrompt(true);
      return;
    }

    setAuthPrompt(false);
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
        onChange={(e) => {
          setUrl(e.target.value);
          setAuthPrompt(false);
        }}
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
        disabled={loading || status === "loading"}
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

      {authPrompt && (
        <div className="login-required-box">
          <p>
            Please sign in with Google first to shorten your URL.
          </p>

          <button
            type="button"
            className="google-required-btn"
            onClick={() => signIn("google", { redirectTo: "/" })}
          >
            <svg
              viewBox="0 0 48 48"
              width="19"
              height="19"
              aria-hidden="true"
            >
              <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/>
              <path fill="#34A853" d="M24 44c5.4 0 10-1.8 13.3-4.9l-6.7-5.1c-1.8 1.2-4 1.9-6.6 1.9-5.1 0-9.4-3.4-10.9-8.1H6.2v5.3A20 20 0 0 0 24 44Z"/>
              <path fill="#FBBC05" d="M13.1 27.8a12 12 0 0 1 0-7.6v-5.3H6.2a20 20 0 0 0 0 18.2l6.9-5.3Z"/>
              <path fill="#EA4335" d="M24 12.1c2.9 0 5.5 1 7.5 3l5.6-5.6C33.7 6.2 29.3 4 24 4A20 20 0 0 0 6.2 14.9l6.9 5.3c1.5-4.7 5.8-8.1 10.9-8.1Z"/>
            </svg>
            Login with Google
          </button>
        </div>
      )}
    </form>
  );
}
