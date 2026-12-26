import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { WeightUnits } from "@/constants/weightsAndMeasures";
import { formatDay, WeightPoint } from "@/utils/bodyWeight";

import styles from "./WeightChart.module.css";

interface Props {
  points: WeightPoint[];
  label: string;
  color: string;
}

// With more points than this, the dots would merge into a thick line
const MAX_DOTS = 40;

/** Weight over time, used by the rolling average and the full chart. */
export default function WeightChart({ points, label, color }: Props) {
  const weights = points.flatMap((point) => point.weight ?? []);
  const yAxisRange = [
    Math.max(0, Math.floor(Math.min(...weights)) - 2),
    Math.ceil(Math.max(...weights)) + 2,
  ];

  return (
    <div className={styles.chart}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={points}
          margin={{ top: 5, right: 32, bottom: 0, left: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--lightGray2)" />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(time) => formatDay(time, true)}
            minTickGap={24}
            stroke="var(--lightGray1)"
            tick={{ fill: "var(--silver-light)" }}
          />
          <YAxis
            domain={yAxisRange}
            allowDecimals={false}
            width={44}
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
            dot={points.length <= MAX_DOTS}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
