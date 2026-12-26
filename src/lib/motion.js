/** Scroll behaviour for script-driven scrolling, which CSS cannot tone down. */
export const scrollBehavior = () => (
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
);
