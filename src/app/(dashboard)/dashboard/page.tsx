"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Database, FileText, Mail, Play, Zap, BrainCircuit,
  Clock, CheckCircle2, XCircle, Loader2, ChevronRight, RefreshCw
} from "lucide-react";
import Link from "next/link";

type Worker = { id: string; name: string; role: string; status: string; };
type Activity = { id: string; message: string; timestamp: string; aiWorker: { name: string } };

const QUICK_DIRECTIVES = [
  { label: "Write YouTube Script on AI Agents", role: "EMP3_Scriptwriter", icon: FileText, color: "text-blue-400", border: "border-blue-500/20 hover:border-blue-500/50" },
  { label: "Find Tech Startup Leads (Bhubaneswar)", role: "EMP5_LeadHunter", icon: Database, color: "text-green-400", border: "border-green-500/20 hover:border-green-500/50" },
  { label: "Draft Client Outreach Email", role: "EMP5_LeadHunter", icon: Mail, color: "text-purple-400", border: "border-purple-500/20 hover:border-purple-500/50" },
  { label: "Plan My Week Schedule", role: "EMP1_Scheduler", icon: Clock, color: "text-yellow-400", border: "border-yellow-500/20 hover:border-yellow-500/50" },
  { label: "Analyse AI Market Trends", role: "EMP7_MarketAnalyst", icon: ChevronRight, color: "text-red-400", border: "border-red-500/20 hover:border-red-500/50" },
  { label: "Validate My Business Idea", role: "EMP8_SoundingBoard", icon: BrainCircuit, color: "text-pink-400", border: "border-pink-500/20 hover:border-pink-500/50" },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [taskStats, setTaskStats] = useState<Record<string, number>>({});
  const [dispatching, setDispatching] = useState<string | null>(null);
  const [engineRunning, setEngineRunning] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (data.workers) setWorkers(data.workers);
      if (data.activities) setActivities(data.activities);
      if (data.taskStats) setTaskStats(data.taskStats);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const t = setInterval(fetchDashboard, 10000);
    return () => clearInterval(t);
  }, [fetchDashboard]);

  const dispatchQuickTask = async (directive: typeof QUICK_DIRECTIVES[0]) => {
    const worker = workers.find(w => w.role === directive.role);
    if (!worker) { alert(`Employee (${directive.role}) not found. Please visit /api/seed first.`); return; }

    setDispatching(directive.label);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: directive.label, description: "", aiWorkerId: worker.id }),
      });
      await fetchDashboard();
    } finally {
      setDispatching(null);
    }
  };

  const runEngine = async () => {
    setEngineRunning(true);
    await fetch("/api/cron/worker-engine");
    await fetchDashboard();
    setEngineRunning(false);
  };

  const firstName = session?.user?.name?.split(" ")[0] || "CEO";
  const totalTasks = Object.values(taskStats).reduce((a, b) => a + b, 0);
  const activePipelines = workers.filter(w => w.status !== "IDLE").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* CEO Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-gray-400 mt-1">
            {activePipelines > 0
              ? `${activePipelines} employee${activePipelines > 1 ? "s" : ""} currently active • ${totalTasks} total tasks logged`
              : "All employees standing by. Issue a directive below."}
          </p>
        </div>
        <button
          onClick={runEngine}
          disabled={engineRunning}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2.5 rounded-lg font-medium transition-all disabled:opacity-60"
        >
          {engineRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {engineRunning ? "Processing..." : "Run Worker Engine"}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Pending", value: taskStats["PENDING"] || 0, color: "text-yellow-400", dot: "bg-yellow-500" },
          { label: "In Progress", value: taskStats["IN_PROGRESS"] || 0, color: "text-blue-400", dot: "bg-blue-500" },
          { label: "Completed", value: taskStats["COMPLETED"] || 0, color: "text-green-400", dot: "bg-green-500" },
          { label: "Failed", value: taskStats["FAILED"] || 0, color: "text-red-400", dot: "bg-red-500" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-2 h-2 rounded-full ${stat.dot}`} />
              <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">{stat.label}</p>
            </div>
            <p className={`text-4xl font-bold ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Workers Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">AI Workforce Status</h2>
          <Link href="/workers" className="text-xs text-blue-400 hover:text-blue-300">Manage all →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
          {workers.map((worker, i) => {
            const isActive = worker.status !== "IDLE";
            return (
              <div key={worker.id} className={`glass-card p-3 border text-center ${isActive ? "border-blue-500/30" : "border-white/10"}`}>
                <div className={`w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center ${isActive ? "bg-blue-500/20" : "bg-white/5"}`}>
                  <BrainCircuit className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-gray-600"}`} />
                </div>
                <p className="text-[10px] text-gray-400 font-medium leading-tight truncate">{worker.name.replace(" AI", "").replace("EMP ", "E")}</p>
                <span className={`text-[9px] font-mono mt-1 block ${isActive ? "text-blue-400" : "text-gray-600"}`}>{worker.status}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Quick Directives */}
        <section className="lg:col-span-2 glass-card p-6 border border-white/10 flex flex-col">
          <div className="flex items-center gap-2 mb-5">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white">Quick Directives</h2>
          </div>
          <div className="flex-1 space-y-2.5">
            {QUICK_DIRECTIVES.map((action, i) => {
              const isDispatching = dispatching === action.label;
              return (
                <button
                  key={i}
                  onClick={() => dispatchQuickTask(action)}
                  disabled={!!dispatching}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border ${action.border} hover:bg-white/10 transition-all text-left group disabled:opacity-50`}
                >
                  <div className="flex items-center gap-3">
                    <action.icon className={`w-4 h-4 ${action.color} flex-shrink-0`} />
                    <span className="text-sm font-medium text-gray-200">{action.label}</span>
                  </div>
                  {isDispatching
                    ? <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                    : <Play className="w-3.5 h-3.5 text-gray-600 group-hover:text-white transition-colors" />
                  }
                </button>
              );
            })}
          </div>
          <Link href="/tasks" className="mt-4 text-center text-xs text-blue-400 hover:text-blue-300">
            View all tasks on Task Board →
          </Link>
        </section>

        {/* Live Activity Feed */}
        <section className="lg:col-span-3 glass-card p-6 border border-white/10 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <h2 className="text-lg font-bold text-white">Live Activity Feed</h2>
            </div>
            <span className="text-xs text-gray-600">Updates every 10s</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {activities.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No activity yet. Dispatch a task above to get started.</p>
              </div>
            ) : activities.map((activity, i) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/8"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-300">{activity.aiWorker?.name || "System"}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{activity.message}</p>
                </div>
                <span className="text-[10px] text-gray-700 flex-shrink-0 font-mono">
                  {new Date(activity.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
