import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { 
  FileText, 
  Download, 
  ArrowLeft, 
  Bug, 
  Gauge, 
  Lightbulb, 
  Scroll, 
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronRight,
  Code
} from "lucide-react";
import Toast from "../components/Toast";

const AnalysisDetails = () => {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("explanation");

  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("info");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await api.get(`/api/analysis/${id}`);
        setAnalysis(response.data);
      } catch (err) {
        console.error(err);
        setError("Failed to retrieve analysis details. Verify API connection.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-t-brand-500 border-r-brand-500 border-b-transparent border-l-transparent animate-spin"></div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm text-center flex flex-col items-center justify-center text-slate-400 gap-4">
        <AlertTriangle className="w-12 h-12 text-amber-500" />
        <div>
          <h4 className="font-bold text-slate-700 dark:text-slate-300">Report unavailable</h4>
          <p className="text-xs text-slate-500 mt-1">{error || "The requested analysis report does not exist."}</p>
        </div>
        <Link to="/history" className="px-4 py-2 rounded-xl bg-brand-500 text-white font-semibold text-xs shadow hover:bg-brand-600 transition">
          Return to History
        </Link>
      </div>
    );
  }

  const pdfDownloadUrl = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/analysis/${analysis.id}/pdf`;

  const tabs = [
    { id: "explanation", name: "Explanation", icon: <FileText className="w-4 h-4" /> },
    { id: "bugs", name: "Bugs & Safety", icon: <Bug className="w-4 h-4" /> },
    { id: "optimizations", name: "Optimizations", icon: <Lightbulb className="w-4 h-4" /> },
    { id: "complexity", name: "Complexity", icon: <Gauge className="w-4 h-4" /> },
    { id: "documentation", name: "Documentation", icon: <Scroll className="w-4 h-4" /> }
  ];

  // Helper for bug severity styling
  const getSeverityStyle = (severity) => {
    const s = severity?.toLowerCase() || "low";
    if (s === "high") {
      return "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400";
    }
    if (s === "medium") {
      return "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400";
    }
    return "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/40 text-sky-700 dark:text-sky-400";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header controls block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm">
        <div className="flex items-center gap-3">
          <Link 
            to="/history"
            className="p-2 rounded-xl bg-slate-50 dark:bg-dark-800 border border-slate-100 dark:border-dark-700 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-[10px] font-extrabold uppercase text-brand-600 dark:text-brand-400">
                {analysis.language}
              </span>
              <span className="text-[10px] text-slate-400">
                {new Date(analysis.timestamp * 1000).toLocaleString()}
              </span>
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mt-1">
              {analysis.fileName || "Pasted Code"}
            </h3>
          </div>
        </div>

        <a 
          href={pdfDownloadUrl}
          download
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md shadow-brand-500/20 transition active:scale-[0.98]"
        >
          <Download className="w-4 h-4" />
          Download PDF Report
        </a>
      </div>

      {/* Workspace Tabs Header */}
      <div className="flex border-b border-slate-200 dark:border-dark-800 gap-1 overflow-x-auto pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3.5 border-b-2 font-bold text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "border-brand-500 text-brand-500 bg-brand-500/5 rounded-t-xl"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {tab.icon}
            {tab.name}
          </button>
        ))}
      </div>

      {/* Active Tab Panel Content */}
      <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm min-h-[350px]">
        
        {/* TAB 1: CODE EXPLANATION */}
        {activeTab === "explanation" && (
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-2">Executive Summary</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-dark-950 p-4 rounded-xl border border-slate-100 dark:border-dark-800">
                {analysis.explanation?.summary || "No summary explanation generated."}
              </p>
            </div>

            {analysis.explanation?.concepts && analysis.explanation.concepts.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-3">Key Concepts Map</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.explanation.concepts.map((concept, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/40 text-xs font-semibold text-violet-700 dark:text-violet-400"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.explanation?.lineByLine && analysis.explanation.lineByLine.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-3">Line-by-Line Breakdown</h4>
                <div className="space-y-3">
                  {analysis.explanation.lineByLine.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="flex gap-4 p-4 rounded-xl border border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20 hover:bg-slate-50 dark:hover:bg-dark-950/40 transition"
                    >
                      <div className="w-16 flex-shrink-0 font-mono text-xs font-bold text-brand-500 bg-brand-50 dark:bg-brand-950/40 h-8 rounded-lg flex items-center justify-center border border-brand-100 dark:border-brand-900/30">
                        L: {item.lines}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BUGS & SAFETY */}
        {activeTab === "bugs" && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-rose-500" />
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Static Analysis Issues</h4>
            </div>

            {!analysis.bugs || analysis.bugs.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold">No critical errors or security flaws detected.</p>
                <p className="text-xs text-slate-500">Gemini did not identify bugs or syntax errors in this snippet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {analysis.bugs.map((bug, idx) => (
                  <div 
                    key={idx} 
                    className="p-5 rounded-2xl border border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20 flex flex-col sm:flex-row gap-4 justify-between"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold uppercase ${getSeverityStyle(bug.severity)}`}>
                          {bug.severity} Severity
                        </span>
                        {bug.line && (
                          <span className="px-2 py-0.5 rounded-lg border border-slate-200 dark:border-dark-800 bg-slate-100 dark:bg-dark-800 text-[10px] font-bold text-slate-500">
                            Line: {bug.line}
                          </span>
                        )}
                      </div>
                      
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-snug">{bug.issue}</p>
                      
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        <span className="font-bold text-brand-500">Fix:</span> {bug.remediation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: OPTIMIZATION */}
        {activeTab === "optimizations" && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Performance Improvements</h4>
            </div>

            {!analysis.optimizations || analysis.optimizations.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold">Your code is fully optimized.</p>
                <p className="text-xs text-slate-500">No refactoring recommendations or loops simplifications needed.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {analysis.optimizations.map((opt, idx) => (
                  <div key={idx} className="p-5 rounded-2xl border border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20 space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold uppercase ${getSeverityStyle(opt.impact)}`}>
                          {opt.impact} Impact
                        </span>
                        <span className="text-xs font-bold text-slate-500">Refactor recommendation {idx + 1}</span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">{opt.description}</p>
                    </div>

                    {/* Diff container */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Original Block */}
                      <div className="border border-slate-200 dark:border-dark-800 rounded-xl overflow-hidden bg-slate-100/50 dark:bg-dark-950/80">
                        <p className="px-4 py-2 border-b border-slate-200 dark:border-dark-800 bg-slate-200/50 dark:bg-dark-950 text-xs font-bold text-slate-500 uppercase">Original Code</p>
                        <pre className="p-4 font-mono text-xs text-rose-600 dark:text-rose-400 overflow-x-auto whitespace-pre-wrap leading-5">
                          {opt.original || "// N/A"}
                        </pre>
                      </div>

                      {/* Improved Block */}
                      <div className="border border-slate-200 dark:border-dark-800 rounded-xl overflow-hidden bg-slate-100/50 dark:bg-dark-950/80">
                        <p className="px-4 py-2 border-b border-slate-200 dark:border-dark-800 bg-slate-200/50 dark:bg-dark-950 text-xs font-bold text-slate-500 uppercase">Optimized Code</p>
                        <pre className="p-4 font-mono text-xs text-emerald-600 dark:text-emerald-400 overflow-x-auto whitespace-pre-wrap leading-5">
                          {opt.improved || "// N/A"}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: COMPLEXITY */}
        {activeTab === "complexity" && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-violet-500" />
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Big-O Complexity analysis</h4>
            </div>

            {/* Complexity Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-brand-500/5 border border-brand-500/20 text-center space-y-1">
                <p className="text-xs font-bold text-brand-500 uppercase">Time Complexity</p>
                <p className="text-3xl font-extrabold text-brand-600 dark:text-brand-400 font-mono tracking-tight">
                  {analysis.complexity?.time || "O(?)"}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-violet-500/5 border border-violet-500/20 text-center space-y-1">
                <p className="text-xs font-bold text-violet-500 uppercase">Space Complexity</p>
                <p className="text-3xl font-extrabold text-violet-600 dark:text-violet-400 font-mono tracking-tight">
                  {analysis.complexity?.space || "O(?)"}
                </p>
              </div>
            </div>

            {/* Reasoning details */}
            <div className="space-y-2 mt-4">
              <h5 className="font-bold text-sm text-slate-800 dark:text-slate-100">Step-by-step Complexity Reasoning</h5>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-dark-950 p-4 rounded-xl border border-slate-100 dark:border-dark-800 whitespace-pre-line">
                {analysis.complexity?.reasoning || "No complexity analysis reasoning details generated."}
              </p>
            </div>
          </div>
        )}

        {/* TAB 5: DOCUMENTATION */}
        {activeTab === "documentation" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <Scroll className="w-5 h-5 text-indigo-500" />
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Auto-Generated Documentation</h4>
              </div>

              {analysis.documentation && (
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(analysis.documentation);
                    setToastMessage("Documented code copied to clipboard!");
                    setToastType("success");
                  }}
                  className="text-xs font-bold text-brand-500 hover:underline"
                >
                  Copy Documented Code
                </button>
              )}
            </div>

            {!analysis.documentation ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <CheckCircle className="w-12 h-12 text-indigo-300 mx-auto" />
                <p className="text-sm font-semibold">No comments generated.</p>
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-dark-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-dark-950 font-mono text-sm leading-6">
                <pre className="p-5 overflow-x-auto whitespace-pre text-slate-800 dark:text-slate-200">
                  <code>{analysis.documentation}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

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

export default AnalysisDetails;
