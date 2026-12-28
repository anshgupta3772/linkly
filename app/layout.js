
import "./globals.css";
import {
  Bricolage_Grotesque,
  Manrope,
  IBM_Plex_Mono,
} from "next/font/google";

import Providers from "@/components/Providers";
import ThemeProvider from "@/components/ThemeProvider";

// Heading font
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

// Body and interface font
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Technical and monospace font
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata = {
  title: "Linkly | Smart URL Shortener",
  description: "Shorten, manage and track your URLs with Linkly.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bricolage.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
      >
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
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
