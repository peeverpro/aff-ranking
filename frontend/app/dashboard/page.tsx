"use client";

import { useEffect, useState, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { RefreshCw, TrendingUp, Eye, MousePointerClick, ShoppingBag, Database, AlertTriangle } from "lucide-react";

const API = "http://localhost:4000";

type AnalyticsSummary = {
  totals: {
    total_posts: number;
    total_views: number;
    total_clicks: number;
    total_conversions: number;
  };
  topProducts: {
    id: number;
    name: string;
    platform: string;
    views: number;
    clicks: number;
    conversions: number;
  }[];
  trend: {
    date: string;
    views: number;
    clicks: number;
    conversions: number;
  }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/analytics/summary`);
      const summaryData = await res.json();
      
      if (!res.ok) {
        throw new Error(summaryData.error || "Failed to fetch analytics summary from server");
      }
      
      // format trend dates for display
      if (summaryData.trend && Array.isArray(summaryData.trend)) {
          summaryData.trend = summaryData.trend.map((t: any) => ({
             ...t,
             displayDate: t.date ? new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric'}) : ''
          }));
      } else {
        summaryData.trend = [];
      }

      if (!summaryData.topProducts || !Array.isArray(summaryData.topProducts)) {
        summaryData.topProducts = [];
      }

      if (!summaryData.totals) {
        summaryData.totals = { total_posts: 0, total_views: 0, total_clicks: 0, total_conversions: 0 };
      }

      setData(summaryData);
    } catch (err: any) {
      setError(err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${API}/api/analytics/sync`, { method: "POST" });
      const syncData = await res.json();
      if (!res.ok) {
        alert(syncData.error || "Sync failed");
      }
      await fetchSummary();
    } catch (err: any) {
      setError("Sync failed: " + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 flex items-center justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight">
          {typeof value === 'number' ? value.toLocaleString() : (value || 0)}
        </h3>
      </div>
      <div className={`p-4 rounded-xl ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Analytics Overview
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Track performance metrics across all platforms
            </p>
          </div>
          <button
            onClick={handleSync}
            disabled={syncing || loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing..." : "Sync Analytics"}
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5 text-red-300 text-sm space-y-2">
            <div className="flex items-center gap-2 font-semibold text-red-400">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <span>Backend / PostgreSQL Connection Required</span>
            </div>
            <p className="text-red-300/80">
              {error}
            </p>
            <div className="text-xs text-red-300/60 pt-2 border-t border-red-500/20">
              💡 Please ensure PostgreSQL is running at <code className="text-red-200">localhost:5432</code> and run <code className="text-red-200">npm run migrate</code> in the backend folder.
            </div>
          </div>
        )}

        {loading && !data ? (
          <div className="text-center text-gray-500 py-20 animate-pulse">
            Loading analytics data...
          </div>
        ) : data ? (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Posts"
                value={data.totals?.total_posts || 0}
                icon={TrendingUp}
                color="bg-blue-500/15 text-blue-400"
              />
              <StatCard
                title="Total Views"
                value={data.totals?.total_views || 0}
                icon={Eye}
                color="bg-pink-500/15 text-pink-400"
              />
              <StatCard
                title="Total Clicks"
                value={data.totals?.total_clicks || 0}
                icon={MousePointerClick}
                color="bg-orange-500/15 text-orange-400"
              />
              <StatCard
                title="Total Conversions"
                value={data.totals?.total_conversions || 0}
                icon={ShoppingBag}
                color="bg-emerald-500/15 text-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart */}
              <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">
                  Performance Trend (7 Days)
                </h3>
                <div className="h-72">
                  {data.trend && data.trend.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                        <XAxis 
                          dataKey="displayDate" 
                          stroke="#9CA3AF" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                        />
                        <YAxis 
                          stroke="#9CA3AF" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: "rgba(17, 24, 39, 0.9)",
                            borderColor: "rgba(255,255,255,0.1)",
                            borderRadius: "0.5rem",
                            color: "#fff",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="views"
                          stroke="#EC4899"
                          strokeWidth={3}
                          dot={{ fill: "#EC4899", strokeWidth: 2 }}
                          activeDot={{ r: 6 }}
                          name="Views"
                        />
                        <Line
                          type="monotone"
                          dataKey="clicks"
                          stroke="#F97316"
                          strokeWidth={3}
                          dot={{ fill: "#F97316", strokeWidth: 2 }}
                          activeDot={{ r: 6 }}
                          name="Clicks"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-500">
                      No trend data available.
                    </div>
                  )}
                </div>
              </div>

              {/* Top Products Table */}
              <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-bold text-white mb-6">
                  Top Performing Products
                </h3>
                <div className="flex-1 overflow-auto">
                  {data.topProducts && data.topProducts.length > 0 ? (
                    <div className="space-y-4">
                      {data.topProducts.map((p, i) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5"
                        >
                          <div className="flex items-center gap-4 overflow-hidden">
                            <div className="flex-shrink-0 w-8 text-center text-xl font-bold text-gray-500">
                              #{i + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="text-white text-sm font-medium truncate">
                                {p.name}
                              </p>
                              <div className="flex gap-2 mt-1">
                                <span className="text-xs text-gray-400 capitalize">
                                  {p.platform}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0 ml-4">
                            <p className="text-emerald-400 font-bold text-sm">
                              {p.conversions} conv.
                            </p>
                            <p className="text-gray-400 text-xs mt-1">
                              {(p.views || 0).toLocaleString()} views
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                      No performance data yet. Sync analytics to populate.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
