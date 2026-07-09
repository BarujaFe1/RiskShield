"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ThresholdPoint } from "@/types";

export function ThresholdChart({ points }: { points: ThresholdPoint[] }) {
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <LineChart data={points}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="threshold" stroke="#93a4bd" />
          <YAxis domain={[0, 1]} stroke="#93a4bd" />
          <Tooltip
            contentStyle={{
              background: "#121c2e",
              border: "1px solid rgba(212,160,23,0.25)",
              borderRadius: 8,
            }}
          />
          <Legend />
          <Line type="monotone" dataKey="precision" stroke="#d4a017" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="recall" stroke="#3d8bfd" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="f1" stroke="#2fbf71" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
