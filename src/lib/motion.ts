/** True when the visitor has asked their device for less movement. */
export const prefersLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
