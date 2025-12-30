import React, { useState } from "react";
import { User, UserRole, UserStatus, AppNotification } from "../types";

interface AuthProps {
  onLogin: (user: User) => void;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

type AuthMode =
  | "LOGIN"
  | "SIGNUP"
  | "GOOGLE_SELECT"
  | "GOOGLE_PROVISION"
  | "GOOGLE_PASSWORD_CHECK";

const Auth: React.FC<AuthProps> = ({ onLogin, db, setDb }) => {
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Simulated Google Accounts for selection
  const googleAccounts = [
    { name: "Muhammad Haroon", email: "haroon.dev@gmail.com" },
    { name: "Ammar Yaqub", email: "ammar.y@google.com" },
    { name: "Maryam Allahditta", email: "maryam.surgeo@outlook.com" },
    { name: "Humna Zainab", email: "humna.z@gmail.com" },
    { name: "Guest User", email: "guest.medical@gmail.com" },
  ];

  const handleStandardAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);

    setTimeout(() => {
      if (mode === "LOGIN" || mode === "GOOGLE_PASSWORD_CHECK") {
        const user = db.users.find(
          (u: User) => u.email === email && u.password === password
        );
        if (user) {
          onLogin(user);
        } else {
          alert(
            "Authentication Failed: Invalid credentials or account not approved."
          );
        }
      } else if (mode === "SIGNUP") {
        const existing = db.users.find((u: User) => u.email === email);
        if (existing) {
          alert("Conflict: Email already registered in clinical database.");
        } else {
          const newUser: User = {
            id: `usr-${Math.random().toString(36).substr(2, 9)}`,
            name,
            email,
            password,
            role,
            status: UserStatus.PENDING,
          };
          requestApproval(newUser);
        }
      }
      setIsAuthenticating(false);
    }, 1000);
  };

  const handleGoogleSelect = (account: { name: string; email: string }) => {
    setEmail(account.email);
    setName(account.name);

    const existingUser = db.users.find((u: User) => u.email === account.email);

    if (existingUser) {
      // User exists, just ask for their system password
      setMode("GOOGLE_PASSWORD_CHECK");
    } else {
      // New user via Google, must provision role and set a password for MedCore
      setMode("GOOGLE_PROVISION");
    }
  };

  const requestApproval = (newUser: User) => {
    const adminNotif: AppNotification = {
      id: `notif-${Math.random().toString(36).substr(2, 9)}`,
      userId: "admin-1", // Root Admin
      title: "New Access Application",
      message: `${newUser.name} is requesting a ${newUser.role} role via ${newUser.email}.`,
      type: "SYSTEM",
      isRead: false,
      timestamp: new Date().toISOString(),
      data: { applicantId: newUser.id },
    };

    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      notifications: [...(prev.notifications || []), adminNotif],
    }));

    alert(
      "Application Transmitted Successfully. Your credentials are now pending Administrator review."
    );
    setMode("LOGIN");
    setPassword("");
  };

  const handleGoogleProvision = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);

    setTimeout(() => {
      const newUser: User = {
        id: `usr-${Math.random().toString(36).substr(2, 9)}`,
        name,
        email,
        password,
        role,
        status: UserStatus.PENDING,
      };

      requestApproval(newUser);
      setIsAuthenticating(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden font-sans">
      {/* Subtle UI background patterns */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:24px_24px]"></div>

      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] overflow-hidden relative z-10 animate-in border border-slate-100">
        <div className="p-10 pt-12 text-center border-b border-slate-50 bg-slate-50/50">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-100 mb-6 transform rotate-6 hover:rotate-0 transition-transform cursor-pointer">
            <span className="text-white font-black text-3xl -rotate-6 group-hover:rotate-0 transition-transform">
              +
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">
            {mode === "GOOGLE_SELECT"
              ? "Identity Hub"
              : mode === "GOOGLE_PROVISION"
              ? "Finalize Profile"
              : "MedCore Portal"}
          </h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2">
            {mode === "GOOGLE_SELECT"
              ? "Select clinical identity"
              : "Secure Hospital Management"}
          </p>
        </div>

        <div className="p-10">
          {mode === "GOOGLE_SELECT" ? (
            <div className="space-y-3">
              {googleAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => handleGoogleSelect(acc)}
                  className="w-full p-4 flex items-center gap-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-500 hover:bg-slate-50 transition-all group shadow-sm text-left"
                >
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-sm font-black group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    {acc.name.charAt(0)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-black text-slate-800 truncate">
                      {acc.name}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 truncate">
                      {acc.email}
                    </p>
                  </div>
                </button>
              ))}
              <button
                onClick={() => setMode("LOGIN")}
                className="w-full py-4 text-[10px] font-black uppercase text-slate-400 hover:text-indigo-600 tracking-widest transition-all mt-4 border border-dashed border-slate-200 rounded-2xl"
              >
                Use Standard Credentials
              </button>
            </div>
          ) : (
            <form
              onSubmit={
                mode === "GOOGLE_PROVISION"
                  ? handleGoogleProvision
                  : handleStandardAuth
              }
              className="space-y-5"
            >
              {(mode === "SIGNUP" || mode === "GOOGLE_PROVISION") && (
                <div className="space-y-1.5 animate-in slide-in-from-top-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    Legal Full Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium transition-all text-sm"
                    placeholder="Full identity name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    readOnly={mode === "GOOGLE_PROVISION"}
                  />
                </div>
              )}

              {mode !== "GOOGLE_PROVISION" &&
                mode !== "GOOGLE_PASSWORD_CHECK" && (
                  <div className="space-y-1.5 animate-in slide-in-from-top-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                      Workplace Email
                    </label>
                    <input
                      type="email"
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium transition-all text-sm"
                      placeholder="name@hospital.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}

              {(mode === "GOOGLE_PASSWORD_CHECK" ||
                mode === "GOOGLE_PROVISION") && (
                <div className="p-4 bg-indigo-50/50 rounded-2xl mb-4 border border-indigo-100/50 animate-in fade-in">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                    Linked Identity
                  </p>
                  <p className="text-sm font-bold text-slate-700 truncate">
                    {email}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  System Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium transition-all text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {(mode === "SIGNUP" || mode === "GOOGLE_PROVISION") && (
                <div className="space-y-1.5 animate-in slide-in-from-top-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    Requested Clinical Role
                  </label>
                  <select
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-black text-[10px] uppercase tracking-[0.1em] transition-all appearance-none cursor-pointer"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value={UserRole.PATIENT}>Patient Access</option>
                    <option value={UserRole.DOCTOR}>Medical Consultant</option>
                    <option value={UserRole.NURSE}>Nursing Station</option>
                    <option value={UserRole.CLINICAL}>
                      Clinical Specialist
                    </option>
                    <option value={UserRole.ACCOUNTANT}>
                      System Accountant
                    </option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center disabled:opacity-50 mt-2"
              >
                {isAuthenticating ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : mode === "LOGIN" || mode === "GOOGLE_PASSWORD_CHECK" ? (
                  "Authenticate Session"
                ) : (
                  "Submit for Approval"
                )}
              </button>

              {(mode === "LOGIN" || mode === "SIGNUP") && (
                <>
                  <div className="relative flex items-center gap-4 py-3">
                    <div className="flex-1 h-px bg-slate-100"></div>
                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
                      Secure Cloud Sign-In
                    </span>
                    <div className="flex-1 h-px bg-slate-100"></div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMode("GOOGLE_SELECT")}
                    className="w-full py-3.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Continue with Google
                  </button>
                </>
              )}
            </form>
          )}

          <div className="mt-8 text-center">
            {mode === "LOGIN" ? (
              <p className="text-xs font-bold text-slate-400">
                New candidate?{" "}
                <button
                  onClick={() => setMode("SIGNUP")}
                  className="text-indigo-600 font-black uppercase tracking-tighter hover:underline"
                >
                  Apply for Entry
                </button>
              </p>
            ) : mode === "GOOGLE_SELECT" ||
              mode === "GOOGLE_PROVISION" ||
              mode === "GOOGLE_PASSWORD_CHECK" ? (
              <button
                onClick={() => setMode("LOGIN")}
                className="text-[10px] font-black uppercase text-indigo-600 tracking-widest hover:underline"
              >
                Return to Main Terminal
              </button>
            ) : (
              <p className="text-xs font-bold text-slate-400">
                Registered personnel?{" "}
                <button
                  onClick={() => setMode("LOGIN")}
                  className="text-indigo-600 font-black uppercase tracking-tighter hover:underline"
                >
                  Secure Entrance
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
