"use client";

import { motion } from "framer-motion";
import { Users, Mail, Phone, Plus, Filter, Target } from "lucide-react";
import { useEffect, useState } from "react";

export default function CRMPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leads")
      .then(res => res.json())
      .then(data => {
        if (data.leads) setLeads(data.leads);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const totalLeads = leads.length;
  const activeOutreach = leads.filter(l => l.status === "CONTACTED").length;
  const closedDeals = leads.filter(l => l.status === "CLOSED").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Client CRM</h1>
          <p className="text-gray-400 mt-2">Manage leads scraped by Lead Hunter AI and track outreach.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-medium">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Leads", value: totalLeads },
          { label: "Active Outreach", value: activeOutreach },
          { label: "Meetings Booked", value: 0 },
          { label: "Closed Deals", value: closedDeals },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 border border-white/10">
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="glass-card border border-white/10 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <Users className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-bold text-white">AI-Sourced Lead Pipeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-xs uppercase tracking-wider text-gray-400">
                <th className="p-4 font-medium">Company</th>
                <th className="p-4 font-medium">Contact</th>
                <th className="p-4 font-medium">Industry</th>
                <th className="p-4 font-medium">AI Score</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">Loading leads...</td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">No leads in pipeline. Assign the Lead Hunter to scrape some!</td>
                </tr>
              ) : leads.map((lead, i) => (
                <motion.tr 
                  key={lead.id || i} 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  transition={{ delay: i * 0.1 }}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="p-4 text-white font-medium">{lead.name}</td>
                  <td className="p-4 text-gray-400 text-sm flex items-center gap-2">
                    <Mail className="w-3 h-3" /> {lead.email}
                  </td>
                  <td className="p-4 text-gray-400 text-sm">{lead.industry}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-mono">{lead.score}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-mono tracking-wider ${
                      lead.status === 'LEAD' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                      lead.status === 'CONTACTED' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                      'bg-green-500/10 text-green-400 border border-green-500/20'
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-xs font-medium text-blue-400 hover:text-blue-300">Generate Pitch</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
