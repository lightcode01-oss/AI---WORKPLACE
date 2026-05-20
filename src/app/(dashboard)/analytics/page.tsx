"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, TrendingUp, CheckCircle2, Clock, XCircle, BrainCircuit, Loader2 } from "lucide-react";

type Task = { id: string; status: string; aiWorker: { name: string; role: string }; createdAt: string; };

export default function AnalyticsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tasks").then(r => r.json()).then(d => { if (Array.isArray(d)) setTasks(d); setLoading(false); });
  }, []);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === "COMPLETED").length;
  const failed = tasks.filter(t => t.status === "FAILED" || t.status === "REJECTED").length;
  const pending = tasks.filter(t => t.status === "PENDING").length;
  const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Group tasks by worker
  const byWorker: Record<string, { total: number; completed: number; name: string }> = {};
  tasks.forEach(t => {
    const name = t.aiWorker?.name || "Unknown";
    if (!byWorker[name]) byWorker[name] = { total: 0, completed: 0, name };
    byWorker[name].total++;
    if (t.status === "COMPLETED") byWorker[name].completed++;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Analytics</h1>
        <p className="text-gray-400 mt-1">Performance metrics across your entire AI workforce.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Tasks", value: total, icon: Activity, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Completed", value: completed, icon: CheckCircle2, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "Failed", value: failed, icon: XCircle, color: "text-red-400", bg: "bg-red-500/10" },
          { label: "Success Rate", value: `${successRate}%`, icon: TrendingUp, color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass-card p-5 border border-white/10">
            <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-medium mb-1">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Worker Performance */}
      <div className="glass-card border border-white/10 p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-blue-400" /> Employee Performance
        </h2>
        {loading ? <Loader2 className="w-5 h-5 animate-spin text-gray-500" /> : Object.values(byWorker).length === 0 ? (
          <p className="text-gray-500 text-sm">No task data yet. Assign tasks to your employees first.</p>
        ) : (
          <div className="space-y-4">
            {Object.values(byWorker).sort((a, b) => b.total - a.total).map((w, i) => {
              const rate = w.total > 0 ? Math.round((w.completed / w.total) * 100) : 0;
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-gray-300 font-medium">{w.name}</span>
                    <span className="text-xs text-gray-500">{w.completed}/{w.total} tasks • {rate}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rate}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
