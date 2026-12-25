
"use client";

import { useState } from "react";
import { Search, Link2 } from "lucide-react";
import LinkCard from "./LinkCard";

export default function LinkList({
  links,
  groups,
  onDelete,
  onEdit,
  onAssignGroup,
}) {
  const [search, setSearch] = useState("");

  const filteredLinks = links.filter((link) =>
    link.originalUrl.toLowerCase().includes(search.toLowerCase()) ||
    link.shortCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="links-section">
      <div className="links-heading">
        <div>
          <h2>Your links</h2>
          <p>Manage and monitor your shortened URLs.</p>
        </div>

        <span className="link-count">
          {links.length} links
        </span>
      </div>

      <div className="search-box">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search your links..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="link-list">
        {filteredLinks.length > 0 ? (
          filteredLinks.map((link) => (
            <LinkCard
              key={link._id}
              link={link}
              groups={groups}
              onDelete={onDelete}
              onEdit={onEdit}
              onAssignGroup={onAssignGroup}
            />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Link2 size={28} />
            </div>

            <h3>No links found</h3>
            <p>Create a new link or try another search.</p>
          </div>
        )}
      </div>
    </section>
  );
}
