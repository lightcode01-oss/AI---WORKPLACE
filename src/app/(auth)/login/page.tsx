"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { LogIn, Terminal, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black z-0" />
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]"
      />
      <motion.div
        animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]"
      />

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md p-8 glass-card border border-white/10"
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 1, ease: "backOut" }}
            className="w-16 h-16 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center mb-4 neon-border"
          >
            <Terminal className="w-8 h-8 text-white neon-text" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-white neon-text">NEXUS OS</h1>
          <p className="text-sm text-gray-400 mt-2">Access Your AI Workforce</p>
        </div>

        <div className="space-y-6">
          <Button 
            onClick={() => {
              setLoading(true);
              signIn("google", { callbackUrl: "/dashboard" });
            }}
            className="w-full bg-white text-black hover:bg-gray-200 py-6 text-lg font-medium transition-all"
            disabled={loading}
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <ShieldAlert className="w-5 h-5 mr-2 inline-block" />
              </motion.div>
            ) : (
              <LogIn className="w-5 h-5 mr-2 inline-block" />
            )}
            {loading ? "Authenticating..." : "Sign In with Google"}
          </Button>
        </div>

        <div className="mt-8 text-center border-t border-white/10 pt-6">
          <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Online. Awaiting Authentication.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
