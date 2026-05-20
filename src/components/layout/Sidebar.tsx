"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  Terminal,
  Database,
  BrainCircuit,
  Workflow,
  ClipboardList,
  Bot,
} from "lucide-react";

const navItems = [
  { name: "Command Center",  href: "/dashboard",   icon: LayoutDashboard },
  { name: "AI Workforce",    href: "/workers",      icon: BrainCircuit    },
  { name: "Task Board",      href: "/tasks",        icon: ClipboardList   },
  { name: "Automation",      href: "/automation",   icon: Workflow        },
  { name: "Client CRM",      href: "/crm",          icon: Users           },
  { name: "Analytics",       href: "/analytics",    icon: Activity        },
  { name: "Knowledge Base",  href: "/knowledge",    icon: Database        },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen border-r border-white/10 glass flex flex-col p-4 fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8 mt-2 px-2">
        <div className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center neon-border flex-shrink-0">
          <Terminal className="w-5 h-5 text-white neon-text" />
        </div>
        <div>
          <h1 className="font-bold text-white tracking-wide text-base">NEXUS OS</h1>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">CEO Terminal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.name} href={item.href}>
              <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 w-[3px] h-6 bg-blue-500 rounded-r-full"
                  />
                )}
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-blue-400" : ""}`} />
                <span className="font-medium text-sm">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/10 pt-3">
        <Link href="/settings">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all">
            <Settings className="w-4 h-4" />
            <span className="font-medium text-sm">Settings</span>
          </div>
        </Link>
        <div className="px-3 py-2 mt-2">
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-500/5 border border-blue-500/15">
            <Bot className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <div>
              <p className="text-[10px] text-blue-400 font-semibold">8 Employees Active</p>
              <p className="text-[10px] text-gray-600">Abhinav Dash — CEO</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
