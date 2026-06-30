import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { 
  Terminal, 
  Bug, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  Code, 
  Download,
  AlertTriangle
} from "lucide-react";

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/api/history");
        setHistory(response.data || []);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
        setError("Failed to retrieve metrics. Verify connection to backend API.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Compute stats metrics
  const totalAnalyses = history.length;
  
  const totalBugs = history.reduce((acc, curr) => {
    if (curr.bugs && Array.isArray(curr.bugs)) {
      return acc + curr.bugs.length;
    }
    return acc;
  }, 0);

  const getCommonLanguage = () => {
    if (totalAnalyses === 0) return "N/A";
    const counts = {};
    history.forEach(item => {
      const lang = item.language || "unknown";
      counts[lang] = (counts[lang] || 0) + 1;
    });
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b).toUpperCase();
  };

  const commonLanguage = getCommonLanguage();

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="relative">
          <div className="w-10 h-10 rounded-full border-4 border-t-brand-500 border-r-brand-500 border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Hero Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-tr from-brand-600 to-violet-500 text-white relative overflow-hidden shadow-lg shadow-brand-500/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl"></div>
        <div className="relative z-10 max-w-xl space-y-3">
          <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
            PRO EDITION
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight">AI Code Explainer Pro</h2>
          <p className="text-white/80 text-sm leading-relaxed">
            Explain execution pathways, audit for critical bugs, map optimization refactoring options, and generate standard documentation instantly using Gemini.
          </p>
          <div className="pt-2">
            <Link 
              to="/analyze" 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-brand-600 font-bold text-sm shadow-md hover:bg-slate-50 transition active:scale-[0.98]"
            >
              Analyze New File
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Total Analyses</p>
            <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-slate-100">{totalAnalyses}</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
            <Bug className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Bugs Identified</p>
            <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-slate-100">{totalBugs}</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-shrink-0">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Primary Language</p>
            <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-slate-100">{commonLanguage}</p>
          </div>
        </div>
      </div>

      {/* Recent Activity & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity List */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-800">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" />
                Recent Analyses
              </h3>
              <Link to="/history" className="text-xs font-bold text-brand-500 hover:underline flex items-center gap-1">
                View All History
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {error ? (
              <div className="py-8 flex flex-col items-center justify-center text-slate-400 gap-2">
                <AlertTriangle className="w-8 h-8 text-amber-500" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            ) : totalAnalyses === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-center space-y-2">
                <Code className="w-10 h-10 stroke-1 text-slate-300" />
                <p className="text-sm font-medium">No code analyses run yet.</p>
                <p className="text-xs text-slate-500 max-w-xs">Create your first analysis by clicking 'Analyze New File'.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-dark-800">
                {history.slice(0, 3).map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-dark-950/20 px-2 rounded-xl transition">
                    <div className="min-w-0 pr-3">
                      <p className="font-bold text-sm text-slate-700 dark:text-slate-200 truncate">
                        {item.fileName || "Pasted Code"}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-dark-800 text-[10px] uppercase font-bold text-slate-500">
                          {item.language}
                        </span>
                        <span>{new Date(item.timestamp * 1000).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link 
                        to={`/analysis/${item.id}`}
                        className="px-3.5 py-1.5 rounded-lg border border-slate-100 dark:border-dark-700 hover:bg-slate-50 dark:hover:bg-dark-800 text-xs font-semibold text-slate-600 dark:text-slate-300 transition"
                      >
                        Details
                      </Link>
                      <a 
                        href={`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/analysis/${item.id}/pdf`}
                        download
                        className="p-2 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-950/40 text-brand-500 transition"
                        title="Download PDF Report"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Tips */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-dark-800">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Pro Tips
            </h3>
            <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-3 pt-3 list-disc list-inside">
              <li>Upload individual files (.py, .js, .kt) directly to store source backups in cloud folders.</li>
              <li>Toggle dark mode in the upper right header for comfortable night-time audits.</li>
              <li>Exported PDF reports feature professional dynamic page numbers and tables of bug lists.</li>
              <li>Hover over code line ranges in the report to access breakdown details.</li>
            </ul>
          </div>
          <div className="p-3 bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/50 rounded-xl">
            <p className="text-[11px] font-semibold text-brand-800 dark:text-brand-400">
              💡 Did you know? Gemini API requests are cached in the backend to save tokens during report page loads.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
