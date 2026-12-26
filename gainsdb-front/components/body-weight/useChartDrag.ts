import { PointerEvent, useEffect, useRef, useState } from "react";

interface Options {
  /** Space between the edges of the element and the plot, in pixels */
  insetLeft: number;
  insetRight: number;
  /** Called with both ends as fractions of the plot's width, 0 to 1 */
  onSelect?: (start: number, end: number) => void;
  /**
   * Called while moving sideways, with the distance as a fraction of the plot's
   * width. Positive is towards later dates. Takes over dragging from onSelect,
   * which then needs Shift.
   */
  onPan?: (distance: number) => void;
  /**
   * Makes the wheel zoom. Called with how much longer the period should get
   * (below 1 is shorter), and the pointer's place as a fraction of the plot.
   */
  onZoom?: (factor: number, position: number) => void;
}

// Shorter drags count as a click or tap
const MIN_DRAG_PX = 8;
const WHEEL_LINE_PX = 16; // Firefox can report lines instead of pixels

const ZOOM_PER_PX = 0.002; // about 20% for one step of a mouse wheel
const PINCH_SPEED = 5; // pinching a trackpad gives much smaller numbers
const MAX_ZOOM_PX = 400; // per event, which can be several steps in one

/** Selecting part of a chart, or moving along it, with a mouse or finger. */
export function useChartDrag({
  insetLeft,
  insetRight,
  onSelect,
  onPan,
  onZoom,
}: Options) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; isPan: boolean } | null>(null);
  const lastX = useRef(0);
  const [selected, setSelected] = useState<{ from: number; to: number }>();
  const [isPanning, setIsPanning] = useState(false);

  const plotWidth = () =>
    (ref.current?.clientWidth ?? 0) - insetLeft - insetRight;

  const toFraction = (clientX: number) => {
    const left = ref.current?.getBoundingClientRect().left ?? 0;
    const fraction = (clientX - left - insetLeft) / plotWidth();
    return Math.min(1, Math.max(0, fraction));
  };

  const stop = () => {
    start.current = null;
    setSelected(undefined);
    setIsPanning(false);
  };

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      const isPan = Boolean(onPan) && !event.shiftKey;
      if (isPan || onSelect) start.current = { x: event.clientX, isPan };
      lastX.current = event.clientX;
    },
    onPointerMove: (event: PointerEvent) => {
      if (!start.current || !event.isPrimary) return;
      if (event.buttons === 0) return stop(); // released outside the chart

      const { x, isPan } = start.current;
      const isDragging = isPanning || selected;
      if (!isDragging && Math.abs(event.clientX - x) < MIN_DRAG_PX) return;

      // Keeps the drag going when the pointer leaves the chart
      ref.current?.setPointerCapture(event.pointerId);

      if (isPan) {
        setIsPanning(true);
        onPan?.((lastX.current - event.clientX) / plotWidth());
        lastX.current = event.clientX;
      } else {
        setSelected({ from: toFraction(x), to: toFraction(event.clientX) });
      }
    },
    onPointerUp: () => {
      if (selected) {
        const { from, to } = selected;
        onSelect?.(Math.min(from, to), Math.max(from, to));
      }
      stop();
    },
    // Also fires when a touch turns out to be a vertical scroll
    onPointerCancel: stop,
  };

  // Sideways swipes and Shift + wheel move, the plain wheel can zoom. React can't cancel wheel events, and
  // without that a swipe can also make the browser go back a page.
  const latestOnWheel = useRef<(event: WheelEvent) => void>(undefined);
  useEffect(() => {
    latestOnWheel.current = (event) => {
      const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const isPan = isSideways || event.shiftKey;
      if (isPan ? !onPan : !onZoom) return;

      event.preventDefault();
      if (start.current) return; // in the middle of a drag

      const delta = isSideways ? event.deltaX : event.deltaY;
      const pixels = event.deltaMode === 1 ? delta * WHEEL_LINE_PX : delta;
      if (isPan) return onPan?.(pixels / plotWidth());

      // Browsers report a pinch as the wheel with Ctrl held
      const zoomPixels = event.ctrlKey ? pixels * PINCH_SPEED : pixels;
      const capped = Math.min(MAX_ZOOM_PX, Math.max(-MAX_ZOOM_PX, zoomPixels));
      onZoom?.(Math.exp(capped * ZOOM_PER_PX), toFraction(event.clientX));
    };
  });
  useEffect(() => {
    const element = ref.current;
    const handleWheel = (event: WheelEvent) => latestOnWheel.current?.(event);
    element?.addEventListener("wheel", handleWheel, { passive: false });
    return () => element?.removeEventListener("wheel", handleWheel);
  }, []);

  return {
    ref,
    handlers,
    isPanning,
    selection: selected && {
      start: Math.min(selected.from, selected.to),
      end: Math.max(selected.from, selected.to),
    },
  };
}
