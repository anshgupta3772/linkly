
"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import Navbar from "@/components/Navbar";
import URLForm from "@/components/URLForm";
import Stats from "@/components/Stats";
import LinkList from "@/components/LinkList";
import Groups from "@/components/Groups";
import { Zap, ShieldCheck } from "lucide-react";

export default function Home() {
  const [links, setLinks] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("all");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [jumping, setJumping] = useState(false);
  const [manageHighlight, setManageHighlight] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 180,
        tolerance: 5,
      },
    })
  );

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

  async function fetchGroups() {
    try {
      const response = await fetch("/api/groups", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch groups");
      }

      setGroups(data.groups || []);
    } catch (err) {
      console.error("Fetch groups error:", err);
    }
  }

  useEffect(() => {
    fetchLinks();
    fetchGroups();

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

  async function editLink(id, originalUrl, shortCode) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalUrl,
          shortCode,
        }),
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
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function assignLinkToGroup(id, groupId) {
    setError("");

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          groupId: groupId || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to assign group");
      }

      setLinks((previous) =>
        previous.map((link) =>
          link._id === id ? data.link : link
        )
      );

      showMessage(
        groupId
          ? "Link moved to group successfully!"
          : "Link moved to Ungrouped successfully!"
      );

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  function handleDragEnd(event) {
    const { active, over } = event;

    if (!over) return;

    const activeData = active.data.current;

    if (activeData?.type !== "link") return;

    const targetId = String(over.id);

    if (!targetId.startsWith("group:")) return;

    const linkId = activeData.linkId;

    const groupId =
      targetId === "group:ungrouped"
        ? null
        : targetId.replace("group:", "");

    const link = links.find(
      (item) => String(item._id) === String(linkId)
    );

    if (!link) return;

    if (
      (groupId === null && !link.groupId) ||
      (groupId !== null &&
        String(link.groupId) === String(groupId))
    ) {
      return;
    }

    assignLinkToGroup(linkId, groupId);
  }

  // WELCOME SECTION: CURSOR SPOTLIGHT
 
// WELCOME SECTION: CURSOR SPOTLIGHT + PROMINENT 3D HEADING

function handleWelcomePointerMove(event) {
  if (event.pointerType === "touch") return;

  const banner = event.currentTarget;
  const rect = banner.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const normalizedX = (x - centerX) / centerX;
  const normalizedY = (y - centerY) / centerY;

  banner.style.setProperty("--welcome-x", `${x}px`);
  banner.style.setProperty("--welcome-y", `${y}px`);
  banner.style.setProperty("--spotlight-opacity", "1");

  banner.style.setProperty(
    "--heading-shift",
    `${10 + (x / rect.width) * 80}%`
  );

  banner.style.setProperty(
    "--heading-rotate-x",
    `${normalizedY * -5}deg`
  );

  banner.style.setProperty(
    "--heading-rotate-y",
    `${normalizedX * 6}deg`
  );
}

// RESET WHEN CURSOR LEAVES THE BANNER

function resetWelcomePointer(event) {
  const banner = event.currentTarget;

  const nextTarget = event.relatedTarget;

  // Only check containment when the target is a valid DOM Node
  if (
    nextTarget instanceof Node &&
    banner.contains(nextTarget)
  ) {
    return;
  }

  banner.style.setProperty("--spotlight-opacity", "0");
  banner.style.setProperty("--heading-rotate-x", "0deg");
  banner.style.setProperty("--heading-rotate-y", "0deg");
}

  // THUNDERBOLT: SCROLL TO MANAGE LINKS
  function handleThunderboltClick() {
    if (jumping) return;

    setJumping(true);
    setManageHighlight(true);

    const target = document.getElementById("manage-links");

    target?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.setTimeout(() => {
      setJumping(false);
    }, 750);

    window.setTimeout(() => {
      setManageHighlight(false);
    }, 1800);
  }

  const filteredLinks = links.filter((link) => {
    if (selectedGroup === "all") {
      return true;
    }

    if (selectedGroup === "ungrouped") {
      return !link.groupId;
    }

    return String(link.groupId) === String(selectedGroup);
  });

  return (
    <main className="app-shell">
      <Navbar />

      <div className="dashboard">

        {/* WELCOME BANNER */}
       <section
  className="welcome-section"
  onPointerMove={handleWelcomePointerMove}
  onPointerLeave={resetWelcomePointer}
  onPointerOut={resetWelcomePointer}
>
          <div className="welcome-content">
            <div className="welcome-label">
              <Zap size={15} />
              YOUR LINK MANAGEMENT SPACE
            </div>

            <h1>
              <span className="welcome-base">Make every</span> <span className="welcome-highlight">link count.</span>
            </h1>

            <p>
              Shorten, share and track your links.
              Everything you need, all in one place.
            </p>
          </div>

          <div className="welcome-decoration">
            <button
              type="button"
              className={`decoration-circle welcome-zap-button ${
                jumping ? "zap-jumping" : ""
              }`}
              onClick={handleThunderboltClick}
              aria-label="Jump to Manage Links"
              title="Jump to Manage Links"
            >
              <Zap size={43} />
            </button>
          </div>
        </section>

        {/* ALERTS */}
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

        {/* OVERVIEW */}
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

        {/* CREATE LINK */}
        <section className="dashboard-section">
          <div className="section-title">
            <span>CREATE</span>
          </div>

          <URLForm onCreate={createLink} />
        </section>

        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragEnd={handleDragEnd}
        >
          {/* GROUPS */}
          <section className="dashboard-section" id="groups">
            <div className="section-title">
              <span>ORGANISE</span>
            </div>

            <Groups
              groups={groups}
              setGroups={setGroups}
              selectedGroup={selectedGroup}
              onSelectGroup={setSelectedGroup}
              onGroupDeleted={(id) => {
                setLinks((previous) =>
                  previous.map((link) =>
                    String(link.groupId) === String(id)
                      ? { ...link, groupId: null }
                      : link
                  )
                );
              }}
            />
          </section>

          {/* MANAGE LINKS */}
          <section
            className={`dashboard-section manage-links-section ${
              manageHighlight ? "manage-links-highlight" : ""
            }`}
            id="manage-links"
          >
            <div className="section-title">
              <span>MANAGE</span>
            </div>

            {loading ? (
              <div className="loading-state">
                Loading links...
              </div>
            ) : (
              <LinkList
                links={filteredLinks}
                groups={groups}
                onDelete={deleteLink}
                onEdit={editLink}
                onAssignGroup={assignLinkToGroup}
              />
            )}
          </section>
        </DndContext>

       
{/* FOOTER */}
<footer className="footer">
  <div className="brand footer-brand">
    <span className="footer-logo">
      <Zap size={16} />
    </span>
    linkly
  </div>

  <p>Made to make your links work smarter.</p>

  <div className="footer-right">
    <a
      href="https://github.com/anshgupta3772"
      target="_blank"
      rel="noopener noreferrer"
      className="footer-github"
      aria-label="Visit my GitHub profile"
      title="Visit my GitHub"
    >
      <span className="footer-github-icon">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.4-1.33-1.77-1.33-1.77-1.09-.75.08-.74.08-.74 1.2.09 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.53.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.62-2.8 5.64-5.48 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z" />
        </svg>
      </span>

      <span className="footer-github-text">
        GitHub
      </span>

      <span className="footer-github-arrow" aria-hidden="true">
        ↗
      </span>
    </a>

    <span className="footer-copyright">
      © {new Date().getFullYear()} Linkly
    </span>
  </div>
</footer>

            

      </div>
    </main>
  );
}