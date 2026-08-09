/**
 * Trustie Brand Design System & Style Guide
 * Centralized design tokens and utility class mappings for consistency across all pages.
 */

export const brandTokens = {
  colors: {
    primary: "#0089FF",
    primaryHover: "#0076E0",
    primaryLight: "#E8F3FF",
    primaryBorder: "#BDE0FF",
    background: "#F8FAFC",
    foreground: "#0F172A",
    cardBg: "#FFFFFF",
    cardBorder: "#E2E8F0",
    cardBorderHover: "#CBD5E1",
    subtext: "#475569",
    heroBg: "#EBF3FE",
    badgeBg: "#FFFFFF",
    starAccent: "#F59E0B",
  },
  typography: {
    fontSans: "var(--font-inter), sans-serif",
  },
  radius: {
    badge: "12px",
    button: "12px",
    card: "24px",
    banner: "32px",
  },
};

// Reusable Tailwind CSS class combinations matching the brand style guide
export const brandClasses = {
  // Page Containers
  container: "landing-section",
  dividerWrapper: "section-divider-wrapper",
  divider: "section-divider",

  // Headings
  headingMain: "section-heading",
  subheadingMain: "section-subheading",
  
  // Buttons
  btnPrimary: "btn-primary-shopify px-5 py-2.5 rounded-xl text-sm font-semibold",
  btnSecondary: "btn-secondary-demo px-5 py-2.5 rounded-xl text-sm font-semibold",
  btnCta: "btn-cta-shopify",
  btnLearnMore: "btn-learn-more",

  // Badges
  badgePill: "feature-badge",

  // Cards
  cardBase: "feature-card",
  cardTitle: "feature-card-title",
  cardDesc: "feature-card-desc",

  // Header / Nav
  navLink: "hero-nav-link",
  navbarPill: "hero-navbar-pill",
};
