import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./brand.css";
import "./globals.css";
import "./tokens.css";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import NavigationLoadingIndicator from "@/app/_components/NavigationLoadingIndicator";
import SkipToContent from "@/app/_components/SkipToContent";
import { ReturnToTracker } from "@/app/_components/auth/returnTo";
import { STALE_BUILD_WATCHER_SCRIPT } from "@/app/_components/staleBuild";

// The app's two typefaces, self-hosted by next/font and published as CSS
// variables on <html>. This is the ONLY place webfonts load — stylesheets
// reference var(--font-sans)/var(--font-mono) and must not re-import faces.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  // After next/font's own Arial stand-in (`@font-face` in globals.css).
  fallback: ["SansFallback", "sans-serif"],
});

// The generated fallback is Arial stretched to JetBrains Mono's average width,
// so code wrapped differently until the font arrived and the page jumped. This
// one is a monospace of the same width (`@font-face` in globals.css).
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["MonoFallback", "monospace"],
});

const SITE_DESCRIPTION =
  "Free, interactive, no sign-up. Browser-based playgrounds and courses for Python, SQL, C++, and more, all running on WebAssembly.";
const DEFAULT_TITLE = `${SITE_NAME}: Learn Python, SQL, C++ in your browser`;

// `metadataBase` resolves relative OG/canonical URLs to absolute production
// URLs; `title.template` appends "· Dataslope". Routes without their own
// openGraph/twitter inherit this site-level card, so every page is shareable.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Every favicon surface paints into a square, and Google's result header
  // then crops that square to a circle, so all four of these are square:
  // pointing at the brand mark itself (1087 x 683) got it scaled non-uniformly
  // and it arrived on the search page visibly squeezed. `scripts/build-favicons.mjs`
  // re-wraps the mark on a square canvas with a safe margin and emits the set.
  //
  // `.ico` first and declared as 48x48 so a browser that understands SVG
  // prefers `favicon.svg` (which is resolution-independent) while anything
  // that does not still finds a raster; 48 is also the size Google's own
  // favicon guidance asks for.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

// Runs before first paint, on EVERY route, and is the only theme script the
// site has. Normalizes localStorage "theme" to the site's binary
// "light" | "dark" contract (anything else is removed, so every consumer
// resolves a missing value to light) and applies it to <html>: the `dark` or
// `light` class plus `color-scheme`, so a returning dark-mode visitor never
// sees a light flash. The explicit `light` class also stops scheme-detecting
// components from falling back to the OS preference.
//
// It lives here rather than in each page because the root layout is the one
// component that is never rendered on the client: it streams once with the
// first document and survives every navigation. Pages used to inline their own
// copy, and React rejects a <script> rendered on the client ("Encountered a
// script tag while rendering React component"), so every in-app navigation to
// one of them logged that error. The class this sets also persists across
// navigations, which is what keeps a client-rendered page in the right theme.
//
// The Fumadocs routes (/courses/<lesson>, /interview-prep/<track>,
// /fumadocs-dev) run next-themes as well, which reads the same key with the
// same light default, so the two agree.
//
// Then, on /playground routes only, it applies the choice to the playground
// CSS custom properties + `data-playground-theme` so the chrome never paints
// in the wrong palette; the palettes mirror THEME_PALETTES in
// playgroundTheme.ts.
const themeBootstrapScript = `
(function () {
  try {
    var stored = null;
    try {
      stored = localStorage.getItem("theme");
      if (stored !== null && stored !== "dark" && stored !== "light") {
        localStorage.removeItem("theme");
        stored = null;
      }
    } catch (e) {}
    var dark = stored === "dark";
    var r = document.documentElement;
    r.classList.toggle("dark", dark);
    r.classList.toggle("light", !dark);
    r.style.colorScheme = dark ? "dark" : "light";
    if (location.pathname.indexOf("/playground") !== 0) return;
    var p = dark
      ? {bg:"#121212",bg2:"#0a0a0a",bg3:"#1c1c1c",border:"#2a2a2a",text:"#c9d1d9",dim:"#8b949e",textMuted:"#b1bac4",fn:"#d2a8ff",kw:"#ff7b72",a1:"#d2a8ff",a2:"#79c0ff"}
      : {bg:"#ffffff",bg2:"#f6f8fa",bg3:"#eaeef2",border:"#d0d7de",text:"#24292f",dim:"#6e7781",textMuted:"#57606a",fn:"#8250df",kw:"#cf222e",a1:"#8250df",a2:"#0550ae"};
    r.style.setProperty("--bg", p.bg);
    r.style.setProperty("--bg2", p.bg2);
    r.style.setProperty("--bg3", p.bg3);
    r.style.setProperty("--border", p.border);
    r.style.setProperty("--text", p.text);
    r.style.setProperty("--text-dim", p.dim);
    r.style.setProperty("--text-muted", p.textMuted);
    r.style.setProperty("--text-complementary", p.fn);
    r.style.setProperty("--theme-primary", p.kw);
    r.style.setProperty("--accent1", p.a1);
    r.style.setProperty("--accent2", p.a2);
    r.setAttribute("data-playground-theme", dark ? "dark" : "light");
  } catch (e) { /* localStorage unavailable, fall back to default theme */ }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Warm up the WASM-runtime/dataset CDNs so the first boot skips
            DNS + TLS. Full preconnect for the two hosts almost every page
            hits; cheap dns-prefetch for the language-specific rest. */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://raw.githubusercontent.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://webr.r-wasm.org" />
        <link rel="dns-prefetch" href="https://cjrtnc.leaningtech.com" />
        <link rel="dns-prefetch" href="https://esm.sh" />
        <link rel="dns-prefetch" href="https://unpkg.com" />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        {/* Flags 404s on hashed build assets, which is how a tab left open
            across a deploy fails. Must run before any chunk loads, and
            before the error boundaries that read the flag. */}
        <script dangerouslySetInnerHTML={{ __html: STALE_BUILD_WATCHER_SCRIPT }} />
      </head>
      <body>
        {/* First tab stop on every page, playground headers alone have ~10
            stops before the editor. Visually hidden until focused. */}
        <SkipToContent />
        {children}
        {/* Corner badge with the brand diamond loader, shown while a slow
            client-side navigation (playgrounds, course pages) is pending. */}
        <NavigationLoadingIndicator />
        {/* Records the last non-auth page per tab so /sign-in can send
            the user back where they came from after authenticating. */}
        <ReturnToTracker />
      </body>
    </html>
  );
}
