"use client";

import { motion } from "framer-motion";
import { Activity, BellRing, CheckCircle2, TrendingUp, Search } from "lucide-react";
import { useEffect, useState } from "react";

type ActivityFeed = {
  id: string;
  aiWorkerId: string;
  message: string;
  timestamp: string;
  aiWorker: { name: string, role: string };
};

export function AINotificationCenter() {
  const [notifications, setNotifications] = useState<ActivityFeed[]>([]);

  // Fetch real activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await fetch('/api/dashboard');
        const data = await res.json();
        if (data.activities) {
          setNotifications(data.activities);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchActivities();
    const timer = setInterval(fetchActivities, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Activity className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Live Activity Feed</h2>
            <p className="text-xs text-gray-400">Real-time worker updates</p>
          </div>
        </div>
        <span className="flex h-3 w-3 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {notifications.map((notif, i) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {notif.message.toLowerCase().includes("fail") ? (
                  <Search className="w-4 h-4 text-red-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-200">{notif.aiWorker?.name || "System"}</p>
                <p className="text-sm text-gray-400 mt-1">{notif.message}</p>
                <p className="text-xs text-gray-500 mt-2">{new Date(notif.timestamp).toLocaleTimeString()}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
