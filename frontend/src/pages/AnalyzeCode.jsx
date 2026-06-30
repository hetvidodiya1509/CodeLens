import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { uploadFile } from "../services/firebase";
import { 
  Upload, 
  Terminal, 
  Play, 
  Sparkles, 
  FileCode, 
  CheckCircle,
  Clock,
  Loader
} from "lucide-react";
import Toast from "../components/Toast";

const LANGUAGES = [
  { id: "python", name: "Python" },
  { id: "javascript", name: "JavaScript" },
  { id: "java", name: "Java" },
  { id: "cpp", name: "C++" },
  { id: "c", name: "C" },
  { id: "kotlin", name: "Kotlin" }
];

const AnalyzeCode = () => {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("info");

  // Multi-step progress states
  const [step, setStep] = useState(0);
  const [stepsStatus, setStepsStatus] = useState([
    { name: "Uploading & parsing source", status: "idle" },
    { name: "Generating code summary & concepts", status: "idle" },
    { name: "Detecting bugs & security flaws", status: "idle" },
    { name: "Formulating performance optimizations", status: "idle" },
    { name: "Calculating runtime complexity", status: "idle" },
    { name: "Generating technical documentation", status: "idle" }
  ]);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const updateStepStatus = (index, status) => {
    setStepsStatus(prev => {
      const updated = [...prev];
      updated[index].status = status;
      return updated;
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file) => {
    const name = file.name;
    const ext = name.substring(name.lastIndexOf(".")).toLowerCase();
    
    const extMapping = {
      ".py": "python",
      ".js": "javascript",
      ".java": "java",
      ".cpp": "cpp",
      ".c": "c",
      ".kt": "kotlin"
    };

    if (!(ext in extMapping)) {
      setToastMessage("Unsupported file extension. Please select .py, .js, .java, .cpp, .c, or .kt.");
      setToastType("error");
      return;
    }

    setLanguage(extMapping[ext]);
    setFileName(name);

    // Read the text file content to populate the text area
    const reader = new FileReader();
    reader.onload = (event) => {
      setCode(event.target.result);
      setToastMessage(`Imported ${name} successfully!`);
      setToastType("success");
    };
    reader.readAsText(file);
  };

  const triggerAnalysis = async () => {
    if (!code.trim()) {
      setToastMessage("Please paste code or upload a file first.");
      setToastType("error");
      return;
    }

    setLoading(true);
    setStep(1);
    
    // Set first steps status
    updateStepStatus(0, "loading");
    updateStepStatus(1, "idle");
    updateStepStatus(2, "idle");
    updateStepStatus(3, "idle");
    updateStepStatus(4, "idle");
    updateStepStatus(5, "idle");

    let analysisId = null;
    let finalCode = code;

    try {
      // Step 1 & 2: Base upload / analyze request
      if (fileInputRef.current && fileInputRef.current.files && fileInputRef.current.files[0] && fileName) {
        // Run multipart file upload route
        const fileObj = fileInputRef.current.files[0];
        const formData = new FormData();
        formData.append("file", fileObj);
        
        const uploadResponse = await api.post("/api/upload", formData, {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        });
        analysisId = uploadResponse.data.id;
        finalCode = uploadResponse.data.originalCode;
      } else {
        // Run standard pasted analyze route
        updateStepStatus(0, "success");
        updateStepStatus(1, "loading");
        const analyzeResponse = await api.post("/api/analyze", {
          code: finalCode,
          language
        });
        analysisId = analyzeResponse.data.id;
      }

      updateStepStatus(0, "success");
      updateStepStatus(1, "success");

      // Parallel subsequent analyses
      const payload = { code: finalCode, language, analysisId };
      
      updateStepStatus(2, "loading");
      updateStepStatus(3, "loading");
      updateStepStatus(4, "loading");
      updateStepStatus(5, "loading");

      // Run calls concurrently to speed up extraction, updating UI upon resolutions
      await Promise.all([
        api.post("/api/bugs", payload).then(() => updateStepStatus(2, "success")),
        api.post("/api/optimize", payload).then(() => updateStepStatus(3, "success")),
        api.post("/api/complexity", payload).then(() => updateStepStatus(4, "success")),
        api.post("/api/documentation", payload).then(() => updateStepStatus(5, "success"))
      ]);

      setToastMessage("Code analysis complete!");
      setToastType("success");
      setTimeout(() => {
        navigate(`/analysis/${analysisId}`);
      }, 1000);

    } catch (err) {
      console.error("Analysis pipeline broke:", err);
      setToastMessage("An error occurred during analysis. Verify API key and backend logs.");
      setToastType("error");
      setLoading(false);
      setStep(0);
    }
  };

  const clearForm = () => {
    setCode("");
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Get line numbers block
  const linesCount = code.split("\n").length;
  const lineNumbers = Array.from({ length: linesCount }, (_, i) => i + 1).join("\n");

  return (
    <div className="space-y-6">
      {!loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Code Input Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-brand-500" />
                  Code Workspace
                </h3>
                
                {code && (
                  <button 
                    onClick={clearForm}
                    className="text-xs font-semibold text-rose-500 hover:underline"
                  >
                    Clear Code
                  </button>
                )}
              </div>

              {/* Editor Workspace */}
              <div className="relative border border-slate-200 dark:border-dark-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-dark-950 flex font-mono text-sm leading-6">
                {/* Line Numbers Side Column */}
                <pre className="p-4 select-none text-right text-slate-400 dark:text-slate-600 border-r border-slate-200 dark:border-dark-800 bg-slate-100/50 dark:bg-dark-950/50 w-12 min-h-[300px]">
                  {lineNumbers}
                </pre>
                
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="// Paste your source code snippet here..."
                  className="flex-1 p-4 bg-transparent outline-none resize-none min-h-[300px] text-slate-800 dark:text-slate-100 placeholder-slate-400"
                ></textarea>
              </div>
            </div>
          </div>

          {/* Configuration & Controls */}
          <div className="space-y-6">
            {/* Language Selection */}
            <div className="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Configuration</h3>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Programming Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-dark-700 bg-slate-50 dark:bg-dark-950 outline-none text-slate-800 dark:text-slate-100 text-sm font-semibold transition focus:border-brand-500"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.id} value={lang.id}>{lang.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* File Drag and Drop zone */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className="p-6 border-2 border-dashed border-slate-200 dark:border-dark-700 hover:border-brand-400 rounded-2xl bg-white dark:bg-dark-900 text-center cursor-pointer group transition duration-200"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".py,.js,.java,.cpp,.c,.kt"
              />
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-dark-800 group-hover:bg-brand-50 dark:group-hover:bg-brand-950/40 text-slate-400 group-hover:text-brand-500 flex items-center justify-center transition">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {fileName ? fileName : "Upload Code File"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Drag and drop file, or browse files (.py, .js, .java, etc.)
                  </p>
                </div>
              </div>
            </div>

            {/* Trigger Button */}
            <button
              onClick={triggerAnalysis}
              className="w-full py-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 hover:shadow-brand-500/35 transition active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-white" />
              Launch Analysis
            </button>
          </div>
        </div>
      ) : (
        /* Progress screen */
        <div className="max-w-xl mx-auto py-12 px-6 rounded-3xl bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 shadow-xl space-y-8 animate-fade-in text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center text-brand-500 mb-2">
              <Loader className="w-8 h-8 animate-spin" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Processing Code Analysis</h3>
            <p className="text-sm text-slate-400">Gemini is auditing your code. This takes about 5-10 seconds...</p>
          </div>

          <div className="space-y-4 text-left max-w-sm mx-auto">
            {stepsStatus.map((stepItem, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm py-1.5">
                <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 w-4">{idx + 1}.</span>
                  {stepItem.name}
                </span>
                <span>
                  {stepItem.status === "success" && (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  )}
                  {stepItem.status === "loading" && (
                    <Loader className="w-4 h-4 text-brand-500 animate-spin" />
                  )}
                  {stepItem.status === "idle" && (
                    <Clock className="w-4 h-4 text-slate-300" />
                  )}
                </span>
              </div>
            ))}
          </div>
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

export default AnalyzeCode;
