
import { Link2 } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">
          <Link2 size={22} />
        </span>
        <span>linkly</span>
      </div>

      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        className="github-link"
        title="GitHub"
      >
        GitHub ↗
      </a>
    </nav>
  );
}
