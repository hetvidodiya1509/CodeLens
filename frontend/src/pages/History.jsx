import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { 
  History as HistoryIcon, 
  Search, 
  Trash2, 
  Download, 
  Eye, 
  Clock, 
  FileText,
  AlertTriangle,
  Code
} from "lucide-react";
import Toast from "../components/Toast";

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [langFilter, setLangFilter] = useState("all");

  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("info");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get("/api/history");
      setHistory(response.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load your analysis history. Ensure API server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this analysis report from your history?")) {
      return;
    }

    try {
      await api.delete(`/api/analysis/${id}`);
      setHistory(prev => prev.filter(item => item.id !== id));
      setToastMessage("Analysis record deleted successfully.");
      setToastType("success");
    } catch (err) {
      console.error(err);
      setToastMessage("Failed to delete the analysis record.");
      setToastType("error");
    }
  };

  // Filter criteria
  const filteredHistory = history.filter((item) => {
    const nameMatch = (item.fileName || "Pasted Code").toLowerCase().includes(searchQuery.toLowerCase());
    const langMatch = langFilter === "all" || item.language.toLowerCase() === langFilter.toLowerCase();
    return nameMatch && langMatch;
  });

  const languages = ["all", ...new Set(history.map(item => item.language.toLowerCase()))];

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-t-brand-500 border-r-brand-500 border-b-transparent border-l-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header controls block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <HistoryIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Analysis Logs</h3>
            <p className="text-xs text-slate-500">Access and manage all previous code audit reports</p>
          </div>
        </div>

        {/* Filter inputs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search file name..."
              className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-dark-700 bg-slate-50 dark:bg-dark-950 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-brand-500 w-full sm:w-48"
            />
          </div>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-dark-700 bg-slate-50 dark:bg-dark-950 outline-none text-slate-800 dark:text-slate-100 font-semibold uppercase focus:border-brand-500"
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang === "all" ? "All Languages" : lang}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main List */}
      {error ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm text-center flex flex-col items-center justify-center text-slate-400 gap-2">
          <AlertTriangle className="w-8 h-8 text-amber-500" />
          <p className="text-sm font-semibold">{error}</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="p-16 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm text-center space-y-3">
          <FileText className="w-12 h-12 stroke-1 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-700 dark:text-slate-300">No matching reports found</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            {searchQuery || langFilter !== "all" 
              ? "Try adjusting your search query or language filters."
              : "Launch an audit from the code workspace to generate history reports."}
          </p>
          {!searchQuery && langFilter === "all" && (
            <div className="pt-2">
              <Link to="/analyze" className="px-4 py-2 rounded-xl bg-brand-500 text-white font-semibold text-xs shadow hover:bg-brand-600 transition">
                Create Audit
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-[10px] font-extrabold uppercase text-brand-600 dark:text-brand-400">
                    {item.language}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(item.timestamp * 1000).toLocaleDateString()}
                  </span>
                </div>
                
                <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate" title={item.fileName || "Pasted Code"}>
                  {item.fileName || "Pasted Code"}
                </h4>
                
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {item.explanation?.summary || "No explanation summary cached for this record."}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-dark-800">
                <div className="flex items-center gap-2">
                  <Link 
                    to={`/analysis/${item.id}`} 
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow transition active:scale-[0.98]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Open
                  </Link>
                  <a 
                    href={`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/analysis/${item.id}/pdf`}
                    download
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-dark-700 hover:bg-slate-50 dark:hover:bg-dark-800 font-semibold text-xs text-slate-600 dark:text-slate-300 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </a>
                </div>

                <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition"
                  title="Delete analysis report"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
};

export default History;
