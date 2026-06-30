import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { 
  User, 
  Mail, 
  Cpu, 
  Settings, 
  Activity, 
  LogOut,
  ShieldCheck,
  ToggleLeft,
  Sparkles
} from "lucide-react";

const Profile = () => {
  const { user, logout } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/api/history");
        setHistory(response.data || []);
      } catch (err) {
        console.error("Profile statistics loading failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const mockModeActive = import.meta.env.VITE_MOCK_MODE === "true";
  const apiURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      {/* Account Info Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0">
          <User className="w-8 h-8" />
        </div>
        
        <div className="text-center sm:text-left flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">User Settings</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Review your user namespace configurations</p>
          <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
            <span className="px-2 py-0.5 rounded-lg bg-brand-50 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900/40 text-[10px] font-bold text-brand-600 dark:text-brand-400">
              UID: {user?.uid || "mock-user-123"}
            </span>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 text-sm font-semibold transition active:scale-[0.98]"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Details (Email etc) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-dark-800">
            <Settings className="w-5 h-5 text-slate-400" />
            Account Details
          </h4>
          
          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Email Address</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-4 h-4 text-slate-400" />
                {user?.email || "mock-developer@example.com"}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Account Status</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Verified Active
              </p>
            </div>
          </div>
        </div>

        {/* Configuration details */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-dark-800">
            <Cpu className="w-5 h-5 text-slate-400" />
            Active Integration Status
          </h4>
          
          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Frontend Mode</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5 flex items-center gap-1.5">
                <ToggleLeft className={`w-4 h-4 ${mockModeActive ? "text-amber-500" : "text-emerald-500"}`} />
                {mockModeActive ? "Offline Local Mock Mode" : "Production Live Mode"}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Backend Host URL</span>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-0.5 bg-slate-50 dark:bg-dark-950 p-2 rounded-lg border border-slate-100 dark:border-dark-800 truncate">
                {apiURL}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Statistics Block */}
      <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm space-y-4">
        <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-dark-800">
          <Activity className="w-5 h-5 text-slate-400" />
          Aggregate Workspace Statistics
        </h4>

        {loading ? (
          <p className="text-xs text-slate-400">Loading your statistics...</p>
        ) : (
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-800">
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{history.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Analyses Saved</p>
            </div>
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-800">
              <p className="text-xl font-extrabold text-rose-500">
                {history.reduce((a, c) => a + (c.bugs ? c.bugs.length : 0), 0)}
              </p>
              <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Bugs Flagged</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-800">
              <p className="text-xl font-extrabold text-brand-500">
                {history.reduce((a, c) => a + (c.optimizations ? c.optimizations.length : 0), 0)}
              </p>
              <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Improvements Made</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
