// Single breakpoint: 1200px and below is the mobile tier, above is desktop.
export const DESKTOP_QUERY = "(min-width: 1201px)";

export const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;
