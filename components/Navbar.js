
"use client";

import { useState } from "react";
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

  const [selectedProvider, setSelectedProvider] = useState("google");

  async function handleSignIn(provider) {
    setSelectedProvider(provider);
    await signIn(provider, { redirectTo: "/" });
  }

  return (
    <nav className="navbar">
      {/* Brand */}
      <div className="brand">
        <span className="brand-icon">
          <Link2 size={22} />
        </span>
        <span>linkly</span>
      </div>

      {/* Navbar actions */}
      <div className="navbar-auth">
        {/* Theme toggle */}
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

        {/* Authentication loading */}
        {status === "loading" ? (
          <span className="auth-loading">Loading...</span>
        ) : session?.user ? (
          /* Logged-in user */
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
          /* Logged-out user */
          <div className="auth-switch">
            {/* Google login */}
            <button
              className={`auth-provider google-login ${
                selectedProvider === "google" ? "active" : ""
              }`}
              onClick={() => handleSignIn("google")}
              aria-label="Login with Google"
              title="Login with Google"
            >
              <svg
                viewBox="0 0 48 48"
                width="19"
                height="19"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"
                />
                <path
                  fill="#34A853"
                  d="M24 44c5.4 0 10-1.8 13.3-4.9l-6.7-5.1c-1.8 1.2-4 1.9-6.6 1.9-5.1 0-9.4-3.4-10.9-8.1H6.2v5.3A20 20 0 0 0 24 44Z"
                />
                <path
                  fill="#FBBC05"
                  d="M13.1 27.8a12 12 0 0 1 0-7.6v-5.3H6.2a20 20 0 0 0 0 18.2l6.9-5.3Z"
                />
                <path
                  fill="#EA4335"
                  d="M24 12.1c2.9 0 5.5 1 7.5 3l5.6-5.6C33.7 6.2 29.3 4 24 4A20 20 0 0 0 6.2 14.9l6.9 5.3c1.5-4.7 5.8-8.1 10.9-8.1Z"
                />
              </svg>

              <span>Google</span>
            </button>

            {/* GitHub login */}
            <button
              className={`auth-provider github-login ${
                selectedProvider === "github" ? "active" : ""
              }`}
              onClick={() => handleSignIn("github")}
              aria-label="Login with GitHub"
              title="Login with GitHub"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.09.67-3.74-1.31-3.74-1.31-.5-1.28-1.23-1.62-1.23-1.62-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.19.7-1.46-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.22 1.13-3-.11-.28-.49-1.42.11-2.96 0 0 .92-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.04-1.14 3.04-1.14.6 1.54.22 2.68.11 2.96.7.78 1.12 1.78 1.12 3.01 0 4.27-2.6 5.21-5.08 5.49.4.35.75 1.02.75 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
              </svg>

              <span>GitHub</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
