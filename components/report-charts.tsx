"use client";

import { useEffect } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "@/components/heroui-client";

interface ChartPoint {
  name: string;
  total: number;
}

interface ReportChartsProps {
  byLocation: ChartPoint[];
  monthly: ChartPoint[];
}

const BAR_COLORS = [
  "#0ea5e9",
  "#38bdf8",
  "#6366f1",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#14b8a6",
  "#64748b",
];

const tooltipStyle = {
  borderRadius: "12px",
  border: "none",
  boxShadow:
    "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
} as const;

const truncateLabel = (v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v);

export function ReportCharts({ byLocation, monthly }: ReportChartsProps) {
  // Saat pengguna mencetak, layout berubah ke lebar penuh — picu recharts
  // agar mengukur ulang ukuran kontainer supaya grafik tidak gepeng/terpotong.
  useEffect(() => {
    const trigger = () => window.dispatchEvent(new Event("resize"));
    window.addEventListener("beforeprint", trigger);
    window.addEventListener("afterprint", trigger);
    return () => {
      window.removeEventListener("beforeprint", trigger);
      window.removeEventListener("afterprint", trigger);
    };
  }, []);

  return (
    <div className="report-charts-grid grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Tren Pelunasan per Bulan */}
      <Card className="report-card border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
                Tren Pelunasan
              </h2>
              <p className="text-sm text-neutral-500">
                Jumlah arsip berdasarkan tanggal pelunasan per bulan
              </p>
            </div>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPelunasan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#737373" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#737373" }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ stroke: "#d4d4d8", strokeWidth: 1, strokeDasharray: "4 4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Arsip"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPelunasan)"
                    activeDot={{ r: 6, strokeWidth: 0, fill: "#0284c7" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Arsip per Lokasi */}
      <Card className="report-card border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
                Arsip per Lokasi
              </h2>
              <p className="text-sm text-neutral-500">
                10 lokasi berkas dengan arsip terbanyak
              </p>
            </div>
            <div className="h-[300px] w-full mt-4">
              {byLocation.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-neutral-400">
                  Belum ada data.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byLocation} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#737373" }}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={72}
                      tickFormatter={truncateLabel}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#737373" }}
                      allowDecimals={false}
                    />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f5f5f5" }} />
                    <Bar dataKey="total" name="Arsip" radius={[6, 6, 0, 0]}>
                      {byLocation.map((_, i) => (
                        <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
