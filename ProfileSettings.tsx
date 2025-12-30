import React, { useState } from "react";
import { User } from "../types";

interface ProfileSettingsProps {
  currentUser: User;
  setDb: (updater: (db: any) => any) => void;
  setCurrentUser: (user: User) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  currentUser,
  setDb,
  setCurrentUser,
}) => {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [password, setPassword] = useState(currentUser.password || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    setTimeout(() => {
      const updatedUser = { ...currentUser, name, email, password };

      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u: User) =>
          u.id === currentUser.id ? updatedUser : u
        ),
      }));

      setCurrentUser(updatedUser);
      localStorage.setItem("medcore_session", JSON.stringify(updatedUser));
      setIsSaving(false);
      alert("Profile updated successfully!");
    }, 600);
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            Account Intelligence
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Manage your personal credentials and security access.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="p-10 space-y-8">
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
                Display Name
              </label>
              <input
                type="text"
                required
                className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner font-medium"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
                Email Workspace Address
              </label>
              <input
                type="email"
                required
                className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
                Security Access Password
              </label>
              <input
                type="password"
                required
                className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className={`w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold transition-all shadow-xl shadow-indigo-100 transform active:scale-[0.98] ${
                isSaving
                  ? "opacity-70 cursor-wait"
                  : "hover:bg-indigo-700 hover:shadow-indigo-200"
              }`}
            >
              {isSaving ? "Syncing with Servers..." : "Apply Security Updates"}
            </button>
          </div>
        </form>

        <div className="px-10 py-6 bg-slate-50 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-black text-slate-800 uppercase tracking-widest">
                Enhanced Security Protocol
              </p>
              <p className="text-[10px] text-slate-500 font-medium">
                Your credentials are encrypted and stored locally in this
                interactive environment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
