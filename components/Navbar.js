
"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import {
  Link2,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function Navbar() {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">
          <Link2 size={22} />
        </span>
        <span>linkly</span>
      </div>

      <div className="navbar-auth">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode"
          }
          title={theme === "light" ? "Dark mode" : "Light mode"}
        >
          <span className="theme-toggle-icon">
            {theme === "light" ? (
              <Moon size={17} />
            ) : (
              <Sun size={17} />
            )}
          </span>
        </button>

        {status === "loading" ? (
          <span className="auth-loading">Loading...</span>
        ) : session?.user ? (
          <div className="user-profile">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt="Profile"
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="user-avatar user-avatar-fallback">
                {session.user.name?.charAt(0) || "U"}
              </span>
            )}

            <span className="user-name">
              {session.user.name || "User"}
            </span>

            <button
              className="logout-button"
              onClick={() => signOut({ redirectTo: "/" })}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <div className="auth-switch">
            <button
              className="auth-provider google-login active"
              onClick={() => signIn("google", { redirectTo: "/" })}
              aria-label="Google"
              title="Sign in with Google"
            >
              {/* Google logo */}
              <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true">
                <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/>
                <path fill="#34A853" d="M24 44c5.4 0 10-1.8 13.3-4.9l-6.7-5.1c-1.8 1.2-4 1.9-6.6 1.9-5.1 0-9.4-3.4-10.9-8.1H6.2v5.3A20 20 0 0 0 24 44Z"/>
                <path fill="#FBBC05" d="M13.1 27.8a12 12 0 0 1 0-7.6v-5.3H6.2a20 20 0 0 0 0 18.2l6.9-5.3Z"/>
                <path fill="#EA4335" d="M24 12.1c2.9 0 5.5 1 7.5 3l5.6-5.6C33.7 6.2 29.3 4 24 4A20 20 0 0 0 6.2 14.9l6.9 5.3c1.5-4.7 5.8-8.1 10.9-8.1Z"/>
              </svg>
              <span>Google</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
