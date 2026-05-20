"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Clock, XCircle, Loader2, ChevronRight, X,
  BrainCircuit, Calendar, FileText, RefreshCw
} from "lucide-react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  output: string | null;
  feedback: string | null;
  createdAt: string;
  updatedAt: string;
  aiWorker: { name: string; role: string };
};

const STATUS_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string; border: string }> = {
  PENDING:         { label: "Pending",     icon: Clock,        color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
  IN_PROGRESS:     { label: "Working...",  icon: Loader2,      color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/30"   },
  THINKING:        { label: "Thinking...", icon: Loader2,      color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30" },
  COMPLETED:       { label: "Completed",   icon: CheckCircle2, color: "text-green-400",  bg: "bg-green-500/10",  border: "border-green-500/30"  },
  WAITING_APPROVAL:{ label: "Review",      icon: ChevronRight, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30" },
  FAILED:          { label: "Failed",      icon: XCircle,      color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/30"    },
  REJECTED:        { label: "Rejected",    icon: XCircle,      color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/30"    },
};

const COLUMNS = ["PENDING", "IN_PROGRESS", "COMPLETED", "FAILED"];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (Array.isArray(data)) setTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    const t = setInterval(fetchTasks, 8000); // Poll every 8s for live updates
    return () => clearInterval(t);
  }, [fetchTasks]);

  const triggerEngine = async () => {
    setRunning(true);
    try {
      await fetch("/api/cron/worker-engine");
      await fetchTasks();
    } finally {
      setRunning(false);
    }
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, feedback }),
    });
    setSelectedTask(null);
    setFeedback("");
    await fetchTasks();
  };

  const getColumn = (status: string) => {
    if (status === "IN_PROGRESS" || status === "THINKING") return "IN_PROGRESS";
    if (status === "WAITING_APPROVAL" || status === "COMPLETED") return "COMPLETED";
    if (status === "FAILED" || status === "REJECTED") return "FAILED";
    return "PENDING";
  };

  const columnTasks = (col: string) => tasks.filter(t => getColumn(t.status) === col);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Task Command Board</h1>
          <p className="text-gray-400 mt-1">Real-time view of all employee tasks and AI outputs</p>
        </div>
        <button
          onClick={triggerEngine}
          disabled={running}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)]"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {running ? "Processing Tasks..." : "Run Worker Engine"}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map(col => {
          const count = columnTasks(col).length;
          const cfg = STATUS_CONFIG[col] || STATUS_CONFIG["PENDING"];
          return (
            <div key={col} className={`glass-card p-4 border ${cfg.border}`}>
              <p className={`text-xs uppercase tracking-widest font-semibold ${cfg.color} mb-1`}>{cfg.label}</p>
              <p className="text-3xl font-bold text-white">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-card p-12 text-center border border-white/10">
          <BrainCircuit className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg">No Tasks Yet</h3>
          <p className="text-gray-500 mt-2 text-sm">Go to the Dashboard and assign a task via Quick Directives, or go to AI Workforce and assign manually.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {COLUMNS.map(col => {
            const cfg = STATUS_CONFIG[col];
            const colTasks = columnTasks(col);
            return (
              <div key={col} className="flex flex-col gap-3">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${cfg.bg} border ${cfg.border}`}>
                  <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${cfg.color}`}>{cfg.label}</span>
                  <span className="ml-auto text-xs text-gray-500 font-mono">{colTasks.length}</span>
                </div>
                {colTasks.map((task, i) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedTask(task)}
                    className="glass-card p-4 border border-white/10 hover:border-white/25 cursor-pointer transition-all group"
                  >
                    <div className="flex items-start gap-2 mb-3">
                      <BrainCircuit className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm font-semibold text-white leading-tight">{task.title}</p>
                    </div>
                    <p className="text-xs text-blue-400 font-medium mb-2">{task.aiWorker?.name}</p>
                    {task.output && col === "COMPLETED" && (
                      <p className="text-xs text-gray-400 line-clamp-2 mb-2">{task.output.substring(0, 100)}...</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-gray-600 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(task.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className="text-[10px] text-gray-500 group-hover:text-blue-400 transition-colors">View →</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Task Output Modal */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setSelectedTask(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card border border-white/20 w-full max-w-2xl max-h-[85vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between p-6 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {(() => {
                      const cfg = STATUS_CONFIG[selectedTask.status] || STATUS_CONFIG["PENDING"];
                      const Icon = cfg.icon;
                      return (
                        <span className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                          <Icon className={`w-3 h-3 ${selectedTask.status === "IN_PROGRESS" ? "animate-spin" : ""}`} />
                          {cfg.label}
                        </span>
                      );
                    })()}
                    <span className="text-xs text-gray-500">{selectedTask.aiWorker?.name}</span>
                  </div>
                  <h2 className="text-lg font-bold text-white">{selectedTask.title}</h2>
                  {selectedTask.description && (
                    <p className="text-sm text-gray-400 mt-1">{selectedTask.description}</p>
                  )}
                </div>
                <button onClick={() => setSelectedTask(null)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body — AI Output */}
              <div className="flex-1 overflow-y-auto p-6">
                {selectedTask.output ? (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-4 h-4 text-green-400" />
                      <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider">AI Output</h3>
                    </div>
                    <pre className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed font-mono bg-white/5 p-4 rounded-xl border border-white/10">
                      {selectedTask.output}
                    </pre>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-gray-600" />
                    <p>{selectedTask.status === "PENDING" ? "Task is queued. Click 'Run Worker Engine' to process." : "Employee is working on this..."}</p>
                  </div>
                )}

                {/* CEO Feedback */}
                {selectedTask.status === "COMPLETED" && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Your Feedback (Optional)</h3>
                    <textarea
                      value={feedback}
                      onChange={e => setFeedback(e.target.value)}
                      placeholder="Add feedback to improve this employee's future performance..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white resize-none h-20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-600"
                    />
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              {(selectedTask.status === "COMPLETED" || selectedTask.status === "WAITING_APPROVAL") && (
                <div className="p-6 border-t border-white/10 flex gap-3">
                  <button
                    onClick={() => updateTaskStatus(selectedTask.id, "REJECTED")}
                    className="flex-1 py-2.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-all"
                  >
                    ❌ Request Redo
                  </button>
                  <button
                    onClick={() => updateTaskStatus(selectedTask.id, "COMPLETED")}
                    className="flex-1 py-2.5 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-all"
                  >
                    ✅ Approve & Archive
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
