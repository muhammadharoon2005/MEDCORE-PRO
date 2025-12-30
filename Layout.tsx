import React, { useState } from "react";
import { User, UserRole, AppNotification } from "../types";
import { Icons, COLORS } from "../Constant";

interface LayoutProps {
  currentUser: User;
  onLogout: () => void;
  currentView: "DASHBOARD" | "PROFILE";
  setCurrentView: (view: "DASHBOARD" | "PROFILE") => void;
  children: React.ReactNode;
  db: any;
}

const Layout: React.FC<LayoutProps> = ({
  currentUser,
  onLogout,
  currentView,
  setCurrentView,
  children,
  db,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const notifications = (db.notifications || []).filter(
    (n: AppNotification) => n.userId === currentUser.id
  );
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-indigo-950 text-white flex flex-col shadow-2xl relative z-20">
        <div className="p-8 flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 transform rotate-12">
            <span className="text-white font-black text-2xl -rotate-12">+</span>
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase">
            MedCore <span className="text-indigo-400">Pro</span>
          </h1>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2">
          <NavItem
            icon={<Icons.Dashboard />}
            label="Dashboard"
            active={currentView === "DASHBOARD"}
            onClick={() => setCurrentView("DASHBOARD")}
          />
          <NavItem
            icon={<Icons.Settings />}
            label="Account Settings"
            active={currentView === "PROFILE"}
            onClick={() => setCurrentView("PROFILE")}
          />
        </nav>

        <div className="p-6 mt-auto border-t border-white/5 bg-black/10">
          <div className="flex items-center gap-4 mb-6 px-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center border-2 border-indigo-400/30 shadow-xl font-black text-lg">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-black truncate text-white">
                {currentUser.name}
              </p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">
                  {currentUser.role}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-4 text-xs font-black uppercase tracking-[0.2em] bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 rounded-2xl transition-all border border-white/5"
          >
            <Icons.Logout />
            System Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 z-10">
          <div>
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">
              Hospital Protocol Interface
            </h2>
            <p className="text-lg font-bold text-slate-800">
              {currentView === "DASHBOARD"
                ? `${currentUser.role} Control Center`
                : "Security & Profile Management"}
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                Status
              </p>
              <p className="text-xs font-bold text-emerald-600">
                Secure Live Connection
              </p>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-xl transition-all relative"
              >
                <Icons.Bell />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-5 h-5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-800">
                      Notifications
                    </h4>
                    <span className="text-[9px] font-bold text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-full">
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="max-h-96 overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        Inbox Clear
                      </div>
                    ) : (
                      notifications
                        .sort(
                          (a, b) =>
                            new Date(b.timestamp).getTime() -
                            new Date(a.timestamp).getTime()
                        )
                        .map((n) => (
                          <div
                            key={n.id}
                            className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${
                              !n.isRead ? "bg-indigo-50/20" : ""
                            }`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter">
                                {n.title}
                              </span>
                              <span className="text-[8px] text-slate-400 font-medium">
                                {new Date(n.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-slate-700">
                              {n.message}
                            </p>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px]">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-4 text-xs font-black uppercase tracking-widest rounded-2xl transition-all transform active:scale-[0.98] ${
      active
        ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/20"
        : "text-indigo-200 hover:bg-white/5 hover:text-white"
    }`}
  >
    <span className={`${active ? "text-white" : "text-indigo-400"}`}>
      {icon}
    </span>
    {label}
  </button>
);

export default Layout;
