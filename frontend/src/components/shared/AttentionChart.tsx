"use client";

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type AttentionDatum = {
  name: string;
  value: number;
  color: string;
};

const COLORS: Record<string, string> = {
  green: "#5c8068",
  amber: "#b17b28",
  red: "#a7473f",
  blue: "#54788c",
  violet: "#6366f1",
};

export function AttentionDonut({ data, height = 180 }: { data: AttentionDatum[]; height?: number }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) {
    return (
      <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 11 }}>
        No data
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={45}
          outerRadius={75}
          paddingAngle={2}
          dataKey="value"
          isAnimationActive={true}
          animationDuration={600}
        >
          {data.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={COLORS[entry.color] || entry.color} stroke="var(--surface)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 4,
            fontSize: 11,
            color: "var(--text)",
          }}
          formatter={(value, name) => {
            const v = typeof value === "number" ? value : 0;
            const n = typeof name === "string" ? name : "";
            return [`${v.toLocaleString()} positions`, n] as [string, string];
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

type BarDatum = {
  label: string;
  value: number;
  color?: string;
};

export function SparkBar({ data, height = 100 }: { data: BarDatum[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <XAxis
          dataKey="label"
          tick={{ fontSize: 9, fill: "var(--faint)" }}
          axisLine={{ stroke: "var(--line)" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 9, fill: "var(--faint)" }}
          axisLine={{ stroke: "var(--line)" }}
          tickLine={false}
          width={20}
        />
        <Tooltip
          cursor={{ fill: "var(--hover)" }}
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 4,
            fontSize: 11,
            color: "var(--text)",
          }}
        />
        <Bar dataKey="value" radius={[3, 3, 0, 0]} isAnimationActive={true} animationDuration={600}>
          {data.map((entry, i) => (
            <Cell key={`bar-${i}`} fill={COLORS[entry.color || "blue"]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
