import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { 
  LayoutDashboard, 
  Code2, 
  History, 
  User, 
  LogOut, 
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: "Analyze Code", path: "/analyze", icon: <Code2 className="w-5 h-5" /> },
    { name: "History", path: "/history", icon: <History className="w-5 h-5" /> },
    { name: "Profile", path: "/profile", icon: <User className="w-5 h-5" /> },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 z-30 h-screen bg-white dark:bg-dark-900 border-r border-slate-100 dark:border-dark-800 transition-all duration-300 flex flex-col justify-between ${
        isOpen ? "w-64" : "w-20"
      }`}
    >
      {/* Sidebar Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-dark-800">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-500 flex items-center justify-center text-white flex-shrink-0 shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            {isOpen && (
              <span className="font-bold text-lg bg-gradient-to-r from-brand-600 to-violet-500 bg-clip-text text-transparent whitespace-nowrap animate-fade-in">
                Explainer Pro
              </span>
            )}
          </div>
          
          <button 
            onClick={toggleSidebar} 
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-dark-800 border border-slate-100 dark:border-dark-700 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-dark-800 hover:text-slate-900 dark:hover:text-slate-100"
                }`
              }
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {isOpen && <span className="animate-fade-in whitespace-nowrap">{item.name}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Sidebar Footer (User details & Logout) */}
      <div className="p-3 border-t border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20">
        {isOpen ? (
          <div className="flex items-center justify-between gap-3 px-2 py-2 mb-2 rounded-xl bg-white dark:bg-dark-900/50 border border-slate-100 dark:border-dark-800 shadow-sm">
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">SIGNED IN AS</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user?.email}</p>
            </div>
          </div>
        ) : null}

        <button
          onClick={logout}
          className={`w-full flex items-center justify-center gap-3 px-3 py-3 rounded-xl font-medium text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all duration-200`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span className="animate-fade-in whitespace-nowrap">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
