import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { WeightUnits } from "@/constants/weightsAndMeasures";
import {
  findHighAndLow,
  formatChange,
  formatDay,
  formatDuration,
  formatPeriod,
  getTicks,
  Period,
  WeightPoint,
} from "@/utils/bodyWeight";

import { useChartDrag } from "./useChartDrag";
import styles from "./WeightChart.module.css";

interface Props {
  points: WeightPoint[];
  /** Shows exactly this period. Without it, the chart fits all the points. */
  period?: Period;
  label: string;
  color: string;
  /** Makes the chart selectable by dragging. Gets the first and last time. */
  onSelect?: (start: number, end: number) => void;
  /** Makes the chart movable by dragging. Gets the distance in time. */
  onPan?: (distance: number) => void;
  /** Makes the wheel zoom. Gets the change in length and the pointer's time. */
  onZoom?: (factor: number, around: number) => void;
}

interface Stat {
  name: string;
  /** Of its marker on the chart */
  color?: string;
  value: number | string;
  detail: string;
}

// How many points to draw past each edge of a period. The line needs one to
// reach the edge, and another to keep the same curve while moving.
const EXTRA_POINTS = 2;

// With more points than this, the dots would merge into a thick line
const MAX_DOTS = 40;

// Space beside the plot. The drag selection needs these to match the chart.
const Y_AXIS_WIDTH = 44;
const RIGHT_MARGIN = 32;

/** Weight over time, used by the weekly trend and the full chart. */
export default function WeightChart({
  points,
  period,
  label,
  color,
  onSelect,
  onPan,
  onZoom,
}: Props) {
  const { start, end } = period ?? {
    start: points[0].time,
    end: points[points.length - 1].time,
  };
  const toTime = (fraction: number) => start + fraction * (end - start);

  const from = points.filter((point) => point.time < start).length;
  const to = points.filter((point) => point.time <= end).length;
  const visible = points.slice(from, to);
  const drawn = points.slice(Math.max(0, from - EXTRA_POINTS), to + EXTRA_POINTS);

  const { ref, handlers, selection, isPanning } = useChartDrag({
    insetLeft: Y_AXIS_WIDTH,
    insetRight: RIGHT_MARGIN,
    onSelect:
      onSelect && ((first, last) => onSelect(toTime(first), toTime(last))),
    onPan: onPan && ((distance) => onPan(distance * (end - start))),
    onZoom: onZoom && ((factor, position) => onZoom(factor, toTime(position))),
  });

  // In a long gap there's nothing but the line between the points around it
  const described = visible.length > 0 ? visible : drawn;
  const weights = described.map((point) => point.weight);
  const yAxisRange = [
    Math.max(0, Math.floor(Math.min(...weights)) - 2),
    Math.ceil(Math.max(...weights)) + 2,
  ];

  const first = described[0];
  const last = described[described.length - 1];
  const { high, low } = findHighAndLow(described);
  const hasHighAndLow = visible.length > 1 && high.weight !== low.weight;

  const highAndLow = [
    { name: "High", color: "var(--core)", ...high },
    { name: "Low", color: "var(--red-1)", ...low },
  ];
  const summary: Stat[] = [
    { name: "Start", value: first.weight, detail: formatDay(first.time) },
    { name: "End", value: last.weight, detail: formatDay(last.time) },
    {
      name: "Change",
      value: formatChange(first.weight, last.weight),
      detail: formatDuration(first.time, last.time),
    },
    ...highAndLow.map(({ name, color, weight, time }) => ({
      name,
      color,
      value: weight,
      detail: formatDay(time),
    })),
  ];

  return (
    <>
      {/* Hidden when there's no start and end, but it keeps its space so the
          chart doesn't jump while moving */}
      <div
        className={styles.summary}
        style={{ visibility: visible.length > 1 ? "visible" : "hidden" }}
      >
        <ul className={styles.stats}>
          {summary.map(({ name, color, value, detail }) => (
            <li key={name}>
              <span className={styles.statName}>
                {color && (
                  <span
                    className={styles.statDot}
                    style={{ backgroundColor: color }}
                  />
                )}
                {name}
              </span>
              <strong className={styles.statValue}>
                {value} {WeightUnits.lbs}
              </strong>
              <span className={styles.statDetail}>{detail}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={ref}
        className={[
          styles.chart,
          (onSelect || onPan) && styles.draggable,
          onPan && styles.pannable,
          (selection || isPanning) && styles.dragging,
        ]
          .filter(Boolean)
          .join(" ")}
        {...handlers}
      >
        {selection && (
          <div
            className={styles.plot}
            style={{ left: Y_AXIS_WIDTH, right: RIGHT_MARGIN }}
          >
            <div
              className={styles.selection}
              style={{
                left: `${selection.start * 100}%`,
                width: `${(selection.end - selection.start) * 100}%`,
              }}
            />
            <span className={styles.selectionDates}>
              {formatPeriod(toTime(selection.start), toTime(selection.end))}
            </span>
          </div>
        )}

        {visible.length === 0 && (
          <div
            className={styles.plot}
            style={{ left: Y_AXIS_WIDTH, right: RIGHT_MARGIN }}
          >
            <span className={styles.nothingLogged}>
              No weight logged in this period
            </span>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={drawn}
            margin={{ top: 5, right: RIGHT_MARGIN, bottom: 0, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--lightGray2)" />
            <XAxis
              dataKey="time"
              type="number"
              scale="time"
              domain={[start, end]}
              allowDataOverflow
              ticks={period && getTicks(period)}
              interval={period ? "equidistantPreserveStart" : "preserveEnd"}
              tickFormatter={(time) => formatDay(time, true)}
              minTickGap={24}
              stroke="var(--lightGray1)"
              tick={{ fill: "var(--silver-light)" }}
            />
            <YAxis
              domain={yAxisRange}
              allowDataOverflow
              allowDecimals={false}
              width={Y_AXIS_WIDTH}
              stroke="var(--lightGray1)"
              tick={{ fill: "var(--silver-light)" }}
            />
            <Tooltip
              labelFormatter={(time) => formatDay(Number(time))}
              formatter={(weight) => [`${weight} ${WeightUnits.lbs}`, label]}
              contentStyle={{
                backgroundColor: "var(--near-black)",
                borderColor: "var(--lightGray2)",
                borderRadius: "var(--border-radius-popup)",
              }}
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke={color}
              strokeWidth={2}
              dot={visible.length <= MAX_DOTS}
              isAnimationActive={false}
            />
            {hasHighAndLow &&
              highAndLow.map((marker) => (
                <ReferenceDot
                  key={marker.name}
                  x={marker.time}
                  y={marker.weight}
                  r={6}
                  fill={marker.color}
                  stroke="var(--black)"
                  strokeWidth={2}
                  zIndex={700} // above the line's own dots, which are at 600
                />
              ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
