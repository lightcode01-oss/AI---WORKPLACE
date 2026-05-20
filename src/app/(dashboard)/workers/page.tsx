"use client";

import { useEffect, useState, useCallback } from "react";
import { BrainCircuit, Play, FileText, Plus, X, Loader2, ChevronDown, CheckCircle2, Clock, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Worker = {
  id: string;
  name: string;
  role: string;
  status: string;
  performanceStats: string;
  tasks?: Task[];
};

type Task = {
  id: string;
  title: string;
  status: string;
  output: string | null;
  createdAt: string;
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  EMP1_Scheduler: "Manages your timetable & Google Calendar syncs",
  EMP2_ChiefOfStaff: "Oversees all workers, tracks CEO goals & motives",
  EMP3_Scriptwriter: "Writes YouTube scripts for techmagnitude (long + shorts)",
  EMP4_VibeSnaps: "Creates B-roll, scenes & music curation for Vibe.Snaps",
  EMP5_LeadHunter: "Scrapes Google Maps leads & drafts outreach pitches",
  EMP6_TimezoneManager: "Schedules global outreach in IST & manages pipeline",
  EMP7_MarketAnalyst: "Tracks trends & tutors you in BCA concepts",
  EMP8_SoundingBoard: "Validates your ideas & builds 3-step action plans",
};

const STATUS_DOT: Record<string, string> = {
  IDLE: "bg-gray-500",
  THINKING: "bg-purple-500 animate-pulse",
  WORKING: "bg-blue-500 animate-pulse",
  WAITING_APPROVAL: "bg-orange-500 animate-pulse",
};

const CARD_COLORS = [
  "from-blue-500 to-cyan-500",
  "from-purple-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-red-500 to-rose-500",
  "from-indigo-500 to-violet-500",
  "from-lime-500 to-green-500",
  "from-fuchsia-500 to-pink-500",
];

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigningTo, setAssigningTo] = useState<Worker | null>(null);
  const [viewingOutput, setViewingOutput] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    const [wRes, tRes] = await Promise.all([
      fetch("/api/dashboard"),
      fetch("/api/tasks"),
    ]);
    const wData = await wRes.json();
    const tData = await tRes.json();
    if (wData.workers) setWorkers(wData.workers);
    if (Array.isArray(tData)) setTasks(tData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 15000);
    return () => clearInterval(t);
  }, [fetchData]);

  const getWorkerTasks = (workerId: string) =>
    tasks.filter(t => (t as any).aiWorkerId === workerId || (t as any).aiWorker?.name === workers.find(w => w.id === workerId)?.name)
         .slice(0, 3);

  const triggerEngine = async () => {
    await fetch("/api/cron/worker-engine");
    await fetchData();
  };

  const submitTask = async () => {
    if (!taskTitle.trim() || !assigningTo) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: taskTitle, description: taskDesc, aiWorkerId: assigningTo.id }),
      });
      if (res.ok) {
        setAssigningTo(null);
        setTaskTitle("");
        setTaskDesc("");
        await fetchData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-500">
      <Loader2 className="w-6 h-6 animate-spin mr-2" /> Booting AI Workforce...
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">AI Workforce</h1>
          <p className="text-gray-400 mt-1">Your 8 autonomous employees — assign, monitor, and review their work.</p>
        </div>
        <button
          onClick={triggerEngine}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all font-medium shadow-[0_0_20px_rgba(37,99,235,0.4)]"
        >
          <Play className="w-4 h-4" /> Run All Pending Tasks
        </button>
      </div>

      {workers.length === 0 ? (
        <div className="glass-card p-12 text-center border border-white/10">
          <BrainCircuit className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg">No Workers Found</h3>
          <p className="text-gray-500 mt-2 text-sm">
            Visit <code className="text-blue-400">/api/seed</code> in your browser to initialize your 8 AI employees.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {workers.map((worker, i) => {
            const stats = (() => { try { return JSON.parse(worker.performanceStats || "{}"); } catch { return {}; } })();
            const color = CARD_COLORS[i % CARD_COLORS.length];
            const workerTasks = getWorkerTasks(worker.id);
            const isActive = worker.status !== "IDLE";

            return (
              <motion.div
                key={worker.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="glass-card border border-white/10 flex flex-col overflow-hidden relative group"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.04] group-hover:opacity-[0.09] transition-opacity`} />

                {/* Card Header */}
                <div className="p-5 relative">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} p-[1.5px] flex-shrink-0`}>
                      <div className="w-full h-full bg-black rounded-xl flex items-center justify-center">
                        <BrainCircuit className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${STATUS_DOT[worker.status] || "bg-gray-500"}`} />
                      <span className="text-[10px] text-gray-400 font-mono tracking-wider">{worker.status}</span>
                    </div>
                  </div>
                  <h3 className="font-bold text-white text-sm leading-tight">{worker.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{ROLE_DESCRIPTIONS[worker.role] || worker.role}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="bg-white/5 rounded-lg p-2 border border-white/5 text-center">
                      <p className="text-[10px] text-gray-500 mb-0.5">Tasks Done</p>
                      <p className="text-lg font-bold text-white">{stats.completed || 0}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 border border-white/5 text-center">
                      <p className="text-[10px] text-gray-500 mb-0.5">Quality</p>
                      <p className="text-lg font-bold text-white">{stats.approval || "—"}</p>
                    </div>
                  </div>
                </div>

                {/* Recent Tasks */}
                {workerTasks.length > 0 && (
                  <div className="px-5 pb-3 relative space-y-1.5">
                    <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-1">Recent Tasks</p>
                    {workerTasks.map(task => (
                      <button
                        key={task.id}
                        onClick={() => task.output && setViewingOutput(task)}
                        className="w-full text-left flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-all group/task"
                      >
                        {task.status === "COMPLETED" ? <CheckCircle2 className="w-3 h-3 text-green-400 flex-shrink-0" /> :
                         task.status === "FAILED" ? <XCircle className="w-3 h-3 text-red-400 flex-shrink-0" /> :
                         <Clock className="w-3 h-3 text-yellow-400 flex-shrink-0" />}
                        <span className="text-xs text-gray-300 truncate flex-1">{task.title}</span>
                        {task.output && <span className="text-[10px] text-blue-400 opacity-0 group-hover/task:opacity-100 transition-opacity">View</span>}
                      </button>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-auto p-4 pt-3 relative border-t border-white/5">
                  <button
                    onClick={() => setAssigningTo(worker)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white text-sm font-medium transition-all"
                  >
                    <Plus className="w-4 h-4" /> Assign Task
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Assign Task Modal */}
      <AnimatePresence>
        {assigningTo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setAssigningTo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card border border-white/20 w-full max-w-lg p-7"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-white">Assign Task</h2>
                  <p className="text-sm text-blue-400">{assigningTo.name}</p>
                </div>
                <button onClick={() => setAssigningTo(null)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Task Title *</label>
                  <input
                    value={taskTitle}
                    onChange={e => setTaskTitle(e.target.value)}
                    placeholder={
                      assigningTo.role === "EMP3_Scriptwriter" ? "Write YouTube script on AI agents for beginners" :
                      assigningTo.role === "EMP5_LeadHunter" ? "Find digital marketing agencies in Bhubaneswar" :
                      "Describe what you need..."
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Extra Context (Optional)</label>
                  <textarea
                    value={taskDesc}
                    onChange={e => setTaskDesc(e.target.value)}
                    placeholder="Add any additional instructions or context..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-600"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setAssigningTo(null)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition-all">
                    Cancel
                  </button>
                  <button
                    onClick={submitTask}
                    disabled={submitting || !taskTitle.trim()}
                    className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-medium transition-all flex items-center justify-center gap-2"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    {submitting ? "Dispatching..." : "Dispatch Task"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Output Viewer Modal */}
      <AnimatePresence>
        {viewingOutput && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setViewingOutput(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="glass-card border border-white/20 w-full max-w-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div>
                  <span className="text-xs text-green-400 font-bold uppercase tracking-wider">✅ AI Output</span>
                  <h2 className="text-lg font-bold text-white mt-1">{viewingOutput.title}</h2>
                </div>
                <button onClick={() => setViewingOutput(null)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <pre className="text-sm text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-white/5 p-4 rounded-xl border border-white/10">
                  {viewingOutput.output}
                </pre>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
