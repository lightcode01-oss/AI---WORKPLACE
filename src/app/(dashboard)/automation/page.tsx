"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Workflow, Clock, Plus, Play, Loader2, X, Zap } from "lucide-react";

const AUTOMATIONS = [
  { name: "Daily YouTube Script Brief", trigger: "Every day at 9:00 AM IST", employee: "EMP3_Scriptwriter", active: true },
  { name: "Weekly Lead Scrape — Bhubaneswar Tech", trigger: "Every Monday at 10:00 AM IST", employee: "EMP5_LeadHunter", active: true },
  { name: "BCA Study Plan Update", trigger: "Every Sunday at 8:00 PM IST", employee: "EMP7_MarketAnalyst", active: false },
  { name: "Weekly CEO Report", trigger: "Every Friday at 6:00 PM IST", employee: "EMP2_ChiefOfStaff", active: true },
];

export default function AutomationPage() {
  const [automations, setAutomations] = useState(AUTOMATIONS);

  const toggle = (i: number) => {
    setAutomations(prev => prev.map((a, idx) => idx === i ? { ...a, active: !a.active } : a));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Automation Rules</h1>
          <p className="text-gray-400 mt-1">Schedule recurring tasks that your AI employees run automatically.</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-medium transition-all">
          <Plus className="w-4 h-4" /> Add Rule
        </button>
      </div>

      {/* Active count */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Rules", value: automations.length },
          { label: "Active", value: automations.filter(a => a.active).length },
          { label: "Paused", value: automations.filter(a => !a.active).length },
        ].map((s, i) => (
          <div key={i} className="glass-card p-5 border border-white/10">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{s.label}</p>
            <p className="text-3xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Rules List */}
      <div className="space-y-3">
        {automations.map((auto, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`glass-card p-5 border flex items-center justify-between gap-4 ${auto.active ? "border-green-500/20" : "border-white/10"}`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${auto.active ? "bg-green-500/10" : "bg-white/5"}`}>
                <Workflow className={`w-5 h-5 ${auto.active ? "text-green-400" : "text-gray-600"}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{auto.name}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" /> {auto.trigger}
                </p>
                <p className="text-xs text-blue-400 mt-0.5">{auto.employee}</p>
              </div>
            </div>
            <button
              onClick={() => toggle(i)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                auto.active
                  ? "bg-green-500/15 text-green-400 border border-green-500/30 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/30"
                  : "bg-white/5 text-gray-500 border border-white/10 hover:bg-green-500/15 hover:text-green-400 hover:border-green-500/30"
              }`}
            >
              {auto.active ? "ACTIVE — Pause" : "PAUSED — Activate"}
            </button>
          </motion.div>
        ))}
      </div>

      <p className="text-xs text-gray-600 text-center">Note: Automation triggers will be connected to the server cron job in the next update.</p>
    </div>
  );
}
