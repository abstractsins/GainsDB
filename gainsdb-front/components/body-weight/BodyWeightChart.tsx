import { useState } from "react";
import {
  MdAdd,
  MdFullscreen,
  MdFullscreenExit,
  MdRemove,
} from "react-icons/md";

import RangePicker from "./RangePicker";
import WeightChart from "./WeightChart";
import { useFullscreen } from "@/hooks/useFullscreen";
import {
  BodyWeightEntry,
  ChartRange,
  DAY_MS,
  formatPeriod,
  movePeriod,
  Period,
  periodUntilToday,
  RANGE_DAYS,
  resizePeriod,
  toWeightPoints,
} from "@/utils/bodyWeight";

import pageStyles from "@/app/user/body-weight/page.module.css";
import buttonStyles from "@/styles/buttons.module.css";
import styles from "./BodyWeightChart.module.css";

interface Props {
  entries: BodyWeightEntry[];
  /** Shown in place of the chart, such as while loading */
  message: string | null;
}

interface View {
  /** The last one picked. Zooming in keeps it, to go back to. */
  range: ChartRange;
  /** Where the chart was moved or zoomed to, or null for the range's latest */
  period: Period | null;
  /** Whether the period has another length than the range */
  isZoomed: boolean;
}

// How the - and + buttons change the period's length
const BUTTON_ZOOM_OUT = 2;
const BUTTON_ZOOM_IN = 0.5;

/**
 * Every logged weight, over a preset range or a period selected by dragging.
 * When there's more to either side, dragging moves through time instead.
 */
export default function BodyWeightChart({ entries, message }: Props) {
  const [view, setView] = useState<View>({
    range: ChartRange.ThreeMonths,
    period: null,
    isZoomed: false,
  });

  const { ref, isFullscreen, toggleFullscreen } =
    useFullscreen<HTMLDivElement>();

  const allPoints = toWeightPoints(entries);
  const pointsIn = ({ start, end }: Period) =>
    allPoints.filter((point) => point.time >= start && point.time <= end);
  // A single weight or a few hours don't make a chart
  const canShow = (period: Period) =>
    pointsIn(period).length >= 2 && period.end - period.start >= DAY_MS;

  // How far the chart can move. Only used when there are points.
  const limits =
    allPoints.length > 0 ? periodUntilToday(allPoints) : { start: 0, end: 0 };
  const lastTime = allPoints[allPoints.length - 1]?.time ?? 0;

  const periodOf = ({ range, period }: View): Period => {
    if (period) return period;
    if (range === ChartRange.All) return { start: limits.start, end: lastTime };

    // Counts today, and doesn't start before there's anything to show
    const start = limits.end - (RANGE_DAYS[range] - 1) * DAY_MS;
    return { start: Math.max(start, limits.start), end: limits.end };
  };

  const period = periodOf(view);
  const isAllTime = period.start <= limits.start && period.end >= lastTime;

  const onRangeChange = (range: ChartRange) =>
    setView({ range, period: null, isZoomed: false });

  const onSelect = (start: number, end: number) => {
    if (!canShow({ start, end })) return;
    setView({ ...view, period: { start, end }, isZoomed: true });
  };

  // Several of these can come in before the next render, so they start from
  // the current view and not from the one on screen

  const onZoom = (factor: number, around?: number) => {
    setView((current) => {
      const before = periodOf(current);
      if (before.start === before.end) return current;

      const resized = resizePeriod(before, factor, limits, around);
      if (factor < 1 && !canShow(resized)) return current;

      // Within a day, since rounding can leave it just short
      const reachesAll =
        factor > 1 &&
        resized.start - limits.start < DAY_MS &&
        lastTime - resized.end < DAY_MS;
      return reachesAll
        ? { range: ChartRange.All, period: null, isZoomed: false }
        : { ...current, period: resized, isZoomed: true };
    });
  };

  const onPan = (distance: number) => {
    setView((current) => ({
      ...current,
      period: movePeriod(periodOf(current), distance, limits),
    }));
  };

  // The + button zooms in on the middle, or on the latest weight in view when
  // there's too little to show in the middle
  const zoomInAround = [undefined, pointsIn(period).at(-1)?.time].find(
    (around) => canShow(resizePeriod(period, BUTTON_ZOOM_IN, limits, around)),
  );
  const canZoomIn = canShow(
    resizePeriod(period, BUTTON_ZOOM_IN, limits, zoomInAround),
  );

  return (
    <div
      ref={ref}
      className={`${styles.container} ${isFullscreen ? styles.fullscreen : ""}`}
    >
      <div className={styles.header}>
        <h2 className={pageStyles.sectionHeader}>Body Weight Chart</h2>
        <div className={styles.controls}>
          <RangePicker range={view.isZoomed ? null : view.range} onChange={onRangeChange} />
          <button
            type="button"
            className={`${buttonStyles.closeButton} ${styles.fullscreenButton}`}
            aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            title={isFullscreen ? "Exit full screen" : "Full screen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <MdFullscreenExit /> : <MdFullscreen />}
          </button>
        </div>
      </div>

      {message ? (
        <p className={pageStyles.empty}>{message}</p>
      ) : (
        <>
          <WeightChart
            points={allPoints}
            period={isAllTime ? undefined : period}
            label="Weight"
            color="var(--upper-body)"
            onSelect={allPoints.length > 2 ? onSelect : undefined}
            onPan={isAllTime ? undefined : onPan}
            // Elsewhere the wheel scrolls the page
            onZoom={isFullscreen ? onZoom : undefined}
          />
          <div className={styles.zoom}>
            {!isAllTime ? (
              <>
                {formatPeriod(period.start, period.end)}
                <div className={styles.zoomButtons}>
                  <button
                    type="button"
                    className={styles.zoomButton}
                    aria-label="Zoom out"
                    title="Zoom out"
                    onClick={() => onZoom(BUTTON_ZOOM_OUT)}
                  >
                    <MdRemove />
                  </button>
                  <button
                    type="button"
                    className={styles.zoomButton}
                    aria-label="Zoom in"
                    title="Zoom in"
                    disabled={!canZoomIn}
                    onClick={() => onZoom(BUTTON_ZOOM_IN, zoomInAround)}
                  >
                    <MdAdd />
                  </button>
                  <button
                    type="button"
                    className={styles.zoomButton}
                    disabled={!view.period}
                    onClick={() => onRangeChange(view.range)}
                  >
                    Reset
                  </button>
                </div>
              </>
            ) : (
              allPoints.length > 2 && (
                <span>
                  Drag across the chart
                  {isFullscreen && (
                    <span className={styles.wheelHint}> or scroll</span>
                  )}{" "}
                  to zoom in
                </span>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}
