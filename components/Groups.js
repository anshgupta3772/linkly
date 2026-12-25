
"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";

import {
  Folder,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  LoaderCircle,
} from "lucide-react";

function DroppableGroup({ id, children, className = "" }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`${className} ${isOver ? "group-drag-over" : ""}`}
    >
      {children}
    </div>
  );
}

export default function Groups({
  groups,
  setGroups,
  selectedGroup,
  onSelectGroup,
  onGroupDeleted,
}) {
  const [newGroupName, setNewGroupName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Magnetic movement for Create button content only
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

  function resetMagnetic(event) {
    const content =
      event.currentTarget.querySelector(".magnetic-content");

    if (!content) return;

    content.style.setProperty("--content-x", "0px");
    content.style.setProperty("--content-y", "0px");
  }

  async function createGroup(event) {
    event.preventDefault();

    const name = newGroupName.trim();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create group");
      }

      setGroups((previous) => [data.group, ...previous]);
      setNewGroupName("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function renameGroup(id) {
    const name = editingName.trim();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/groups/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to rename group");
      }

      setGroups((previous) =>
        previous.map((group) =>
          group._id === id ? data.group : group
        )
      );

      setEditingId(null);
      setEditingName("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteGroup(id) {
    if (
      !window.confirm(
        "Delete this group? Your links will be moved to Ungrouped."
      )
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/groups/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete group");
      }

      setGroups((previous) =>
        previous.filter((group) => group._id !== id)
      );

      onGroupDeleted?.(id);

      if (String(selectedGroup) === String(id)) {
        onSelectGroup("all");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="groups-section">
      <div className="groups-heading">
        <div>
          <h2>My Groups</h2>
          <p>Organise your links into collections.</p>
        </div>
      </div>

      <form className="create-group-form" onSubmit={createGroup}>
        <input
          type="text"
          placeholder="Create a new group..."
          value={newGroupName}
          onChange={(event) => setNewGroupName(event.target.value)}
          maxLength={40}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="magnetic-btn"
          onPointerMove={handleMagneticMove}
          onPointerLeave={resetMagnetic}
        >
          <span className="magnetic-content">
            {loading ? (
              <LoaderCircle size={16} className="spin" />
            ) : (
              <Plus size={16} />
            )}
            Create
          </span>
        </button>
      </form>

      {error && <p className="groups-error">{error}</p>}

      <div className="groups-list">
        <button
          type="button"
          className={`group-item ${
            selectedGroup === "all" ? "active" : ""
          }`}
          onClick={() => onSelectGroup("all")}
        >
          <Folder size={17} />
          <span>All Links</span>
        </button>

        <DroppableGroup
          id="group:ungrouped"
          className="group-drop-wrapper"
        >
          <button
            type="button"
            className={`group-item ${
              selectedGroup === "ungrouped" ? "active" : ""
            }`}
            onClick={() => onSelectGroup("ungrouped")}
          >
            <Folder size={17} />
            <span>Ungrouped</span>
          </button>
        </DroppableGroup>

        {groups.map((group) => (
          <DroppableGroup
            key={group._id}
            id={`group:${group._id}`}
            className={`group-item-wrapper ${
              selectedGroup === group._id ? "active" : ""
            }`}
          >
            {editingId === group._id ? (
              <form
                className="rename-group-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  renameGroup(group._id);
                }}
              >
                <input
                  value={editingName}
                  onChange={(event) =>
                    setEditingName(event.target.value)
                  }
                  maxLength={40}
                  autoFocus
                />

                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Save group name"
                >
                  <Check size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  aria-label="Cancel rename"
                >
                  <X size={15} />
                </button>
              </form>
            ) : (
              <>
                <button
                  type="button"
                  className={`group-item ${
                    selectedGroup === group._id ? "active" : ""
                  }`}
                  onClick={() => onSelectGroup(group._id)}
                >
                  <Folder size={17} />
                  <span>{group.name}</span>
                </button>

                <div className="group-item-actions">
                  <button
                    type="button"
                    aria-label="Rename group"
                    onClick={() => {
                      setEditingId(group._id);
                      setEditingName(group.name);
                    }}
                  >
                    <Pencil size={13} />
                  </button>

                  <button
                    type="button"
                    aria-label="Delete group"
                    onClick={() => deleteGroup(group._id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </>
            )}
          </DroppableGroup>
        ))}
      </div>
    </section>
  );
}
