"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, Plus, X, Loader2, Brain } from "lucide-react";

type MemoryItem = { id: string; key: string; value: string; updatedAt: string };

export default function KnowledgePage() {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchMemories = async () => {
    const res = await fetch("/api/knowledge");
    const data = await res.json();
    if (data.memories) setMemories(data.memories);
    setLoading(false);
  };

  useEffect(() => { fetchMemories(); }, []);

  const addMemory = async () => {
    if (!newKey.trim() || !newVal.trim()) return;
    setAdding(true);
    await fetch("/api/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: newKey, value: newVal }),
    });
    setNewKey("");
    setNewVal("");
    setShowForm(false);
    await fetchMemories();
    setAdding(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Knowledge Base</h1>
          <p className="text-gray-400 mt-1">Deep memory injected into all your AI employees. Everything they know about you.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-medium transition-all"
        >
          <Plus className="w-4 h-4" /> Add Memory
        </button>
      </div>

      {/* Add Memory Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-blue-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2"><Brain className="w-4 h-4 text-blue-400" /> Inject New Memory</h3>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-gray-500" /></button>
          </div>
          <input value={newKey} onChange={e => setNewKey(e.target.value)} placeholder="Memory Key (e.g. MY_GOALS, BCA_PROGRESS)" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-600" />
          <textarea value={newVal} onChange={e => setNewVal(e.target.value)} placeholder="Memory content — what should your AI employees know about this?" rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-600" />
          <button onClick={addMemory} disabled={adding} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all">
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {adding ? "Saving..." : "Save to AI Memory"}
          </button>
        </motion.div>
      )}

      {/* Memory Cards */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading memory...
        </div>
      ) : memories.length === 0 ? (
        <div className="glass-card p-12 text-center border border-white/10">
          <Brain className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold">No Memory Items Found</h3>
          <p className="text-gray-500 mt-2 text-sm">Visit <code className="text-blue-400">/api/train</code> to inject your identity profile, or add memories above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {memories.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="glass-card p-5 border border-white/10 hover:border-white/20 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded font-mono">{m.key}</span>
                <span className="ml-auto text-[10px] text-gray-600">{new Date(m.updatedAt).toLocaleDateString("en-IN")}</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed line-clamp-4">{m.value}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
