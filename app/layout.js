
import "./globals.css";
import Providers from "@/components/Providers";
import ThemeProvider from "@/components/ThemeProvider";

export const metadata = {
  title: "Linkly | Smart URL Shortener",
  description:
    "Shorten, manage and track your URLs with Linkly.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* Water ripple filter */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: "absolute" }}
        >
          <filter id="water-ripple">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="2"
              seed="8"
            />
            <feDisplacementMap
              in="SourceGraphic"
              scale="22"
            />
          </filter>
        </svg>

        <ThemeProvider>
          <Providers>
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
