const OPEN_MS = 320;
const CLOSE_MS = 240;
const EASING = "cubic-bezier(0.2, 0, 0, 1)";

interface ZoomElements {
  backdrop: HTMLElement;
  panel: HTMLElement;
}

const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves and scales the laid-out panel onto the given box. */
const flip = (box: DOMRect, panel: DOMRect) =>
  `translate(${box.left - panel.left}px, ${box.top - panel.top}px) scale(${box.width / panel.width})`;

export const animateZoomIn = (
  { backdrop, panel }: ZoomElements,
  thumbnail: DOMRect
) => {
  if (prefersReducedMotion()) {
    return;
  }
  const timing = { duration: OPEN_MS, easing: EASING };
  const expanded = panel.getBoundingClientRect();
  panel.animate(
    [{ transform: flip(thumbnail, expanded) }, { transform: "none" }],
    timing
  );
  backdrop.animate([{ opacity: 0 }, { opacity: 1 }], timing);
};

export const animateZoomOut = (
  { backdrop, panel }: ZoomElements,
  thumbnail: DOMRect,
  onFinish: () => void
) => {
  // Capture the visible position in case the opening animation is still playing.
  const visible = panel.getBoundingClientRect();
  const { opacity } = getComputedStyle(backdrop);
  for (const animation of [
    ...panel.getAnimations(),
    ...backdrop.getAnimations(),
  ]) {
    animation.cancel();
  }
  if (prefersReducedMotion()) {
    onFinish();
    return;
  }

  const expanded = panel.getBoundingClientRect();
  const timing: KeyframeAnimationOptions = {
    duration: CLOSE_MS,
    easing: EASING,
    fill: "forwards",
  };
  const fade = backdrop.animate([{ opacity }, { opacity: 0 }], timing);
  const shrink = panel.animate(
    [
      { transform: flip(visible, expanded) },
      { transform: flip(thumbnail, expanded) },
    ],
    timing
  );
  const finish = () => {
    fade.cancel();
    shrink.cancel();
    onFinish();
  };
  shrink.finished.then(finish, finish);
};
