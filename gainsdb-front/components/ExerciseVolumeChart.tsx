import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ExeToolTip from "@/components/ExeToolTip";
import SkeletonRows from "@/components/SkeletonRows";
import styles from "./ExerciseVolumeChart.module.css";

interface VolumeHistory {
  workout_date: string;
  total_volume: number;
}

interface Props {
  exerciseId: number;
}

// "2025-02-08" or "2025-02-08T00:00:00.000Z" -> "02/08/25"
const shortenedDate = (date: string) => {
  const [year, month, day] = date.split("T")[0].split("-");
  return `${month}/${day}/${year.slice(-2)}`;
};

export default function ExerciseVolumeChart({ exerciseId }: Props) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [dataSet, setDataSet] = useState<VolumeHistory[]>([]);
  const token = session?.user?.authToken || localStorage.getItem("token");
  const server = process.env.NEXT_PUBLIC_BACKEND;
  const userId = session?.user?.id || localStorage.getItem("userId");

  useEffect(() => {
    let isCurrent = true; // Ignore the response if the card closes first

    const fetchVolumeHistory = async () => {
      setLoading(true);
      setMessage(null);

      try {
        const response = await fetch(
          `${server}/api/user/${userId}/exercises/${exerciseId}/volume-history`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        // The backend sends 404 when the exercise has never been logged
        if (response.status === 404) {
          if (isCurrent) setMessage("No workout history yet.");
          return;
        }
        if (!response.ok) throw new Error(`Status ${response.status}`);

        const data: VolumeHistory[] = await response.json();
        if (!isCurrent) return;

        setDataSet(
          data.map((workout) => ({
            workout_date: shortenedDate(workout.workout_date),
            total_volume: Math.trunc(Number(workout.total_volume)),
          })),
        );
      } catch (err) {
        console.error("Error loading volume history:", err);
        if (isCurrent) setMessage("Couldn't load the chart.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchVolumeHistory();

    return () => {
      isCurrent = false;
    };
  }, [exerciseId, server, token, userId]);

  if (loading) return <SkeletonRows count={8} />;
  if (message) return <p className={styles.message}>{message}</p>;

  const volumes = dataSet.map((workout) => workout.total_volume);
  const yAxisRange = [
    Math.max(0, Math.min(...volumes) - 200),
    Math.max(...volumes) + 500,
  ];

  return (
    <div className={styles.chart}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={dataSet}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--lightGray2)" />
          <XAxis
            dataKey="workout_date"
            stroke="var(--lightGray1)"
            tick={{ fill: "var(--silver-light)" }}
          />
          <YAxis
            domain={yAxisRange}
            stroke="var(--lightGray1)"
            tick={{ fill: "var(--silver-light)" }}
          />
          <Tooltip content={<ExeToolTip />} />
          <Line
            type="monotone"
            dataKey="total_volume"
            stroke="#8884d8"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
