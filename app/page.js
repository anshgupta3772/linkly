
"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import URLForm from "@/components/URLForm";
import Stats from "@/components/Stats";
import LinkList from "@/components/LinkList";
import { Zap, ShieldCheck } from "lucide-react";

export default function Home() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function fetchLinks() {
    try {
      const response = await fetch("/api/links", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load links");
      }

      setLinks(data.links || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLinks();

    const params = new URLSearchParams(window.location.search);

    if (params.get("error") === "notfound") {
      setError("The shortened link does not exist.");
    }
  }, []);

  function showMessage(text) {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  }

  async function createLink(originalUrl, customAlias) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalUrl,
          customAlias,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create link");
      }

      setLinks((previous) => [data.link, ...previous]);

      showMessage("Your short link has been created!");
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  async function deleteLink(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this link?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete link");
      }

      setLinks((previous) =>
        previous.filter((link) => link._id !== id)
      );

      showMessage("Link deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  async function editLink(id, originalUrl) {
    setError("");

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ originalUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update link");
      }

      setLinks((previous) =>
        previous.map((link) =>
          link._id === id ? data.link : link
        )
      );

      showMessage("Link updated successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <Navbar />

      <div className="dashboard">
        <section className="welcome-section">
          <div>
            <div className="welcome-label">
              <Zap size={15} />
              YOUR LINK MANAGEMENT SPACE
            </div>

            <h1>
              Make every link <span>count.</span>
            </h1>

            <p>
              Shorten, share and track your links.
              Everything you need, all in one place.
            </p>
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle">
              <Zap size={43} />
            </div>
          </div>
        </section>

        {message && (
          <div className="alert success-alert">
            <ShieldCheck size={19} />
            {message}
          </div>
        )}

        {error && (
          <div className="alert error-alert">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <section className="dashboard-section">
          <div className="section-title">
            <span>OVERVIEW</span>
          </div>

          {loading ? (
            <div className="loading-state">
              Loading your dashboard...
            </div>
          ) : (
            <Stats links={links} />
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-title">
            <span>CREATE</span>
          </div>

          <URLForm onCreate={createLink} />
        </section>

        <section className="dashboard-section">
          <div className="section-title">
            <span>MANAGE</span>
          </div>

          {loading ? (
            <div className="loading-state">
              Loading links...
            </div>
          ) : (
            <LinkList
              links={links}
              onDelete={deleteLink}
              onEdit={editLink}
            />
          )}
        </section>

        <footer className="footer">
          <div className="brand footer-brand">
            <span className="footer-logo">
              <Zap size={16} />
            </span>
            linkly
          </div>

          <p>Made to make your links work smarter.</p>

          <span>
            © {new Date().getFullYear()} Linkly
          </span>
        </footer>
      </div>
    </main>
  );
}
