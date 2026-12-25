
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const ThemeContext = createContext(null);

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [ripple, setRipple] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("linkly-theme");
    const initialTheme = savedTheme === "dark" ? "dark" : "light";

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const toggleTheme = useCallback((event) => {
    if (ripple) return;

    const nextTheme = theme === "light" ? "dark" : "light";
    const rect = event.currentTarget.getBoundingClientRect();

    const x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
    const y = ((rect.top + rect.height / 2) / window.innerHeight) * 100;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.theme = nextTheme;
      localStorage.setItem("linkly-theme", nextTheme);
      setTheme(nextTheme);
      return;
    }

    setRipple({
      x,
      y,
      color: nextTheme === "dark" ? "#101014" : "#f7f8fc",
    });

    timeoutRef.current = window.setTimeout(() => {
      document.documentElement.dataset.theme = nextTheme;
      localStorage.setItem("linkly-theme", nextTheme);
      setTheme(nextTheme);
      setRipple(null);
      timeoutRef.current = null;
    }, 1050);
  }, [theme, ripple]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}

      {ripple && (
        <div className="liquid-theme-overlay">
          <svg
            className="liquid-theme-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <filter
                id="ink-distortion"
                x="-50"
                y="-50"
                width="200"
                height="200"
                filterUnits="userSpaceOnUse"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.045"
                  numOctaves="2"
                  seed="12"
                  result="noise"
                >
                  <animate
                    attributeName="baseFrequency"
                    values="0.035;0.055;0.04"
                    dur="1050ms"
                    repeatCount="1"
                  />
                </feTurbulence>

                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="17"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>

              <mask
                id="ink-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="100"
                height="100"
              >
                <rect width="100" height="100" fill="black" />

                <g filter="url(#ink-distortion)" fill="white">
                  <circle
                    cx={ripple.x}
                    cy={ripple.y}
                    r="0"
                  >
                    <animate
                      attributeName="r"
                      from="0"
                      to="155"
                      dur="1000ms"
                      fill="freeze"
                    />
                  </circle>

                  <circle cx={ripple.x} cy={ripple.y} r="0">
                    <animate
                      attributeName="r"
                      from="0"
                      to="155"
                      dur="1000ms"
                      fill="freeze"
                    />
                  </circle>
                </g>
              </mask>
            </defs>

            <rect
              width="100"
              height="100"
              fill={ripple.color}
              mask="url(#ink-mask)"
              filter="drop-shadow(0 0 5px rgba(255,255,255,0.65))"
            />
          </svg>
        </div>
      )}
    </ThemeContext.Provider>
  );
}
