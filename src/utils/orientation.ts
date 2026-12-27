export interface LogicalViewport {
  w: number;
  h: number;
  rotated: boolean;
}

/**
 * Attempts to lock native device orientation to landscape when supported by the browser.
 * Safe no-op on browsers that disallow locking outside fullscreen (such as iOS Safari).
 */
export function tryLockLandscape(): void {
  try {
    const orient = (window.screen as unknown as {
      orientation?: { lock?: (mode: string) => Promise<void> };
    })?.orientation;
    const result = orient?.lock?.('landscape');
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        // Fallback CSS auto-rotation handles browsers that deny screen.orientation.lock
      });
    }
  } catch {
    // Ignore unsupported orientation lock errors
  }
}

export function isPortraitViewport(): boolean {
  return typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
}

/**
 * Always returns horizontal (landscape) dimensions (w >= h) matching the CSS-rotated stage on phones.
 */
export function getLogicalViewport(): LogicalViewport {
  if (typeof window === 'undefined') {
    return { w: 1280, h: 720, rotated: false };
  }
  const rotated = window.innerHeight > window.innerWidth;
  return {
    w: rotated ? window.innerHeight : window.innerWidth,
    h: rotated ? window.innerWidth : window.innerHeight,
    rotated,
  };
}

/**
 * Maps physical screen pointer deltas into the horizontal game coordinate frame
 * when the root container is rotated +90deg clockwise inside a portrait phone viewport.
 */
export function mapScreenDelta(dx: number, dy: number): { dx: number; dy: number } {
  if (!isPortraitViewport()) return { dx, dy };
  return { dx: dy, dy: -dx };
}
