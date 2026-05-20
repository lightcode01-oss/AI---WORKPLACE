"use client";

import { motion } from "framer-motion";
import { BrainCircuit, Target, Zap, Clock, TrendingUp } from "lucide-react";

import { useEffect, useState } from "react";

type Worker = {
  id: string;
  name: string;
  status: string;
  performanceStats: string;
};

export function WorkerScorecards() {
  const [workers, setWorkers] = useState<Worker[]>([]);

  useEffect(() => {
    const fetchWorkers = () => {
      fetch('/api/dashboard')
        .then(res => res.json())
        .then(data => {
          if (data.workers) setWorkers(data.workers);
        })
        .catch(err => console.error(err));
    };
    
    fetchWorkers();
    const timer = setInterval(fetchWorkers, 30000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {workers.map((worker, i) => {
        const stats = JSON.parse(worker.performanceStats || '{"completed": 0, "approval": "0%", "timeSaved": "0h"}');
        
        // Dynamic colors based on ID
        const colors = [
          "from-blue-500 to-cyan-500",
          "from-purple-500 to-pink-500",
          "from-emerald-500 to-teal-500",
          "from-amber-500 to-orange-500",
          "from-red-500 to-rose-500",
          "from-indigo-500 to-violet-500",
          "from-lime-500 to-green-500",
          "from-fuchsia-500 to-pink-500"
        ];
        const color = colors[i % colors.length];

        return (
        <motion.div
          key={worker.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          className="glass-card p-6 border border-white/10 relative overflow-hidden group"
        >
          {/* Subtle gradient background effect */}
          <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity`} />
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} p-[1px]`}>
                <div className="w-full h-full bg-black rounded-xl flex items-center justify-center">
                  <BrainCircuit className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{worker.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`w-2 h-2 rounded-full ${worker.status === 'WORKING' ? 'bg-blue-500 animate-pulse' : worker.status === 'THINKING' ? 'bg-purple-500 animate-pulse' : 'bg-gray-500'}`} />
                  <span className="text-[10px] text-gray-400 font-mono tracking-wider">{worker.status}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 uppercase font-semibold mb-1 flex items-center gap-1"><Target className="w-3 h-3"/> Tasks</span>
              <span className="text-xl font-bold text-white neon-text">{stats.completed}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 uppercase font-semibold mb-1 flex items-center gap-1"><Zap className="w-3 h-3"/> Quality</span>
              <span className="text-xl font-bold text-white">{stats.approval}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 uppercase font-semibold mb-1 flex items-center gap-1"><Clock className="w-3 h-3"/> Saved</span>
              <span className="text-xl font-bold text-white">{stats.timeSaved}</span>
            </div>
          </div>
        </motion.div>
      )})}
    </div>
  );
}
