"use client";

import { Bell, Search, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import Image from "next/image";

export function Header() {
  const { data: session } = useSession();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="h-20 border-b border-white/10 glass flex items-center justify-between px-8 sticky top-0 z-40">
      <div className="flex-1 max-w-xl relative">
        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="CEO Terminal — Type a command or search..."
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-gray-500"
        />
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span className="text-xs text-gray-400 uppercase tracking-widest font-medium hidden md:block">All Systems Online</span>
        </div>

        <button className="relative p-2 rounded-full hover:bg-white/10 transition-colors">
          <Bell className="w-5 h-5 text-gray-300" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
        </button>

        {/* User Avatar + Dropdown */}
        <div className="relative pl-4 border-l border-white/10">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{session?.user?.name || "CEO"}</p>
              <p className="text-xs text-gray-500">{session?.user?.email || "Nexus OS Admin"}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 border-2 border-white/20 overflow-hidden flex-shrink-0">
              {session?.user?.image ? (
                <Image src={session.user.image} alt="Avatar" width={40} height={40} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {session?.user?.name?.[0]?.toUpperCase() || "C"}
                  </span>
                </div>
              )}
            </div>
          </button>

          {showMenu && (
            <div className="absolute right-0 top-14 glass-card border border-white/15 rounded-xl w-52 py-2 shadow-2xl z-50">
              <div className="px-4 py-2 border-b border-white/10 mb-1">
                <p className="text-sm font-semibold text-white truncate">{session?.user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
