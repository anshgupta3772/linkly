
"use client";

import {
  Copy,
  ExternalLink,
  Trash2,
  Pencil,
  MousePointerClick,
  Check,
  X,
  Link2,
  ChevronDown,
  Folder,
  Save,
  LoaderCircle,
  GripVertical,
} from "lucide-react";

import { useState, useEffect, useRef } from "react";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

export default function LinkCard({
  link,
  groups = [],
  onDelete,
  onEdit,
  onAssignGroup,
}) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  const [originalUrl, setOriginalUrl] = useState(link.originalUrl);
  const [shortCode, setShortCode] = useState(link.shortCode);

  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const groupMenuRef = useRef(null);
  const cardRef = useRef(null);

function handleCardMove(event) {
  if (event.pointerType === "touch" || isDragging) return;

  const card = cardRef.current;
  if (!card) return;

  const rect = card.getBoundingClientRect();

  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  card.style.setProperty("--mouse-x", `${x * 100}%`);
  card.style.setProperty("--mouse-y", `${y * 100}%`);
  card.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
  card.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
}

function resetCardMove() {
  const card = cardRef.current;
  if (!card) return;

  card.style.setProperty("--tilt-x", "0deg");
  card.style.setProperty("--tilt-y", "0deg");
}

  // DRAG AND DROP
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `link:${link._id}`,
    data: {
      type: "link",
      linkId: link._id,
    },
    disabled: editing,
  });

  const dragStyle = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : undefined,
  };

  const selectedGroup = groups.find(
    (group) => String(group._id) === String(link.groupId)
  );

  const shortUrl = `${window.location.origin}/${link.shortCode}`;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        groupMenuRef.current &&
        !groupMenuRef.current.contains(event.target)
      ) {
        setGroupMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Copy shortened link
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shortUrl);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      alert("Unable to copy link");
    }
  }

  // Assign link to a group
  async function changeGroup(groupId) {
    if (assigning) return;

    setAssigning(true);

    try {
      const success = await onAssignGroup(link._id, groupId);

      if (success) {
        setGroupMenuOpen(false);
      }
    } finally {
      setAssigning(false);
    }
  }

  // Save edited link
  async function saveChanges(event) {
    event.preventDefault();

    if (!originalUrl.trim() || !shortCode.trim()) return;

    setSaving(true);

    try {
      const success = await onEdit(
        link._id,
        originalUrl.trim(),
        shortCode.trim()
      );

      if (success) {
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  // Close edit modal
  function closeEditor() {
    setOriginalUrl(link.originalUrl);
    setShortCode(link.shortCode);
    setEditing(false);
  }

  return (
    <>
      <div
  ref={(node) => {
    setNodeRef(node);
    cardRef.current = node;
  }}
  className={`link-card ${isDragging ? "link-dragging" : ""}`}
  style={dragStyle}
  onPointerMove={handleCardMove}
  onPointerLeave={resetCardMove}
>
        <div className="link-main">

          {/* DRAG HANDLE */}
          <button
            type="button"
            ref={setActivatorNodeRef}
            className="link-drag-handle"
            {...attributes}
            {...listeners}
            title="Drag link to a group"
            aria-label="Drag link to a group"
          >
            <GripVertical size={19} />
          </button>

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

          {/* CUSTOM GROUP DROPDOWN */}
          <div
            className="custom-group-dropdown"
            ref={groupMenuRef}
          >
            <button
              type="button"
              className={`group-dropdown-trigger ${
                groupMenuOpen ? "open" : ""
              }`}
              onClick={() =>
                setGroupMenuOpen((previous) => !previous)
              }
              disabled={assigning}
              aria-expanded={groupMenuOpen}
              aria-label="Move link to a group"
            >
              <Folder size={15} />

              <span>
                {assigning
                  ? "Moving..."
                  : selectedGroup?.name || "Ungrouped"}
              </span>

              <ChevronDown
                size={15}
                className={`group-dropdown-arrow ${
                  groupMenuOpen ? "rotated" : ""
                }`}
              />
            </button>

            {groupMenuOpen && (
              <div className="group-dropdown-menu">
                <div className="group-dropdown-label">
                  MOVE TO COLLECTION
                </div>

                {/* UNGROUPED */}
                <button
                  type="button"
                  className={`group-dropdown-option ${
                    !link.groupId ? "selected" : ""
                  }`}
                  onClick={() => changeGroup("")}
                  disabled={assigning}
                >
                  <Folder size={15} />
                  <span>Ungrouped</span>

                  {!link.groupId && <Check size={15} />}
                </button>

                {/* CUSTOM GROUPS */}
                {groups.map((group) => {
                  const isSelected =
                    String(link.groupId) === String(group._id);

                  return (
                    <button
                      type="button"
                      key={group._id}
                      className={`group-dropdown-option ${
                        isSelected ? "selected" : ""
                      }`}
                      onClick={() => changeGroup(group._id)}
                      disabled={assigning}
                    >
                      <Folder size={15} />
                      <span>{group.name}</span>

                      {isSelected && <Check size={15} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* CLICK COUNT */}
          <div className="click-count">
            <MousePointerClick size={16} />
            <strong key={link.clicks || 0}>
  {(link.clicks || 0).toLocaleString()}
</strong>
            <span>clicks</span>
          </div>

          {/* COPY */}
          <button
  onClick={copyLink}
  title="Copy link"
  className={`copy-action ${copied ? "copied" : ""}`}
>
            {copied ? (
              <Check size={18} />
            ) : (
              <Copy size={18} />
            )}
          </button>

          {/* EDIT */}
          <button
            onClick={() => {
              setOriginalUrl(link.originalUrl);
              setShortCode(link.shortCode);
              setGroupMenuOpen(false);
              setEditing(true);
            }}
            title="Edit link"
          >
            <Pencil size={18} />
          </button>

          {/* DELETE */}
          <button
            onClick={() => onDelete(link._id)}
            title="Delete link"
            className="delete-btn"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editing && (
        <div
          className="edit-modal-overlay"
          onClick={closeEditor}
        >
          <div
            className="edit-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="edit-modal-header">
              <div>
                <div className="edit-modal-icon">
                  <Pencil size={19} />
                </div>

                <h2>Edit your link</h2>

                <p>
                  Update your destination and short URL.
                </p>
              </div>

              <button
                className="edit-close-button"
                onClick={closeEditor}
                type="button"
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveChanges}>
              <label htmlFor={`edit-url-${link._id}`}>
                Destination URL
              </label>

              <input
                id={`edit-url-${link._id}`}
                type="url"
                value={originalUrl}
                onChange={(event) =>
                  setOriginalUrl(event.target.value)
                }
                placeholder="https://www.youtube.com"
                required
              />

              <label htmlFor={`edit-alias-${link._id}`}>
                Custom alias
              </label>

              <div className="edit-alias-input">
                <Link2 size={16} />

                <span className="edit-alias-prefix">
                  {window.location.host}/
                </span>

                <input
                  id={`edit-alias-${link._id}`}
                  type="text"
                  value={shortCode}
                  onChange={(event) =>
                    setShortCode(event.target.value)
                  }
                  placeholder="youtube"
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_-]+"
                  title="Use 3-30 letters, numbers, hyphens or underscores."
                  required
                />
              </div>

              <p className="edit-modal-hint">
                Use 3-30 letters, numbers, hyphens or underscores.
              </p>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="edit-cancel-button"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="edit-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={16} className="spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
