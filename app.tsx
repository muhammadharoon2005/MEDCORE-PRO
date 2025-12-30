import React, { useState, useEffect, useCallback } from "react";
import { User, UserRole, UserStatus } from "./types";
import { getDB, saveDB } from "./store";

// Dashboards
import AdminDashboard from "./components/AdminDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import NurseDashboard from "./components/NurseDashboard";
import PatientDashboard from "./components/PatientDashboard";
import ClinicalDashboard from "./components/ClinicalDashboard";
import AccountantDashboard from "./components/AccountantDashboard";
import ProfileSettings from "./components/ProfileSettings";
import Layout from "./components/Layout";
import Auth from "./components/Auth";
import LandingPage from "./components/LandingPage";

type ViewType = "DASHBOARD" | "PROFILE";
type AppState = "LANDING" | "AUTH" | "PORTAL";

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [db, setDb] = useState(getDB());
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState<AppState>("LANDING");
  const [currentView, setCurrentView] = useState<ViewType>("DASHBOARD");

  // BACKGROUND SYNC ENGINE: Keeps the app "Real-time"
  useEffect(() => {
    const syncWithStorage = () => {
      const latestDB = getDB();
      // Only update if there's actually a change to prevent unnecessary re-renders
      if (JSON.stringify(latestDB) !== JSON.stringify(db)) {
        setDb(latestDB);

        // Update current user if their status/role changed in the DB
        if (currentUser) {
          const updatedUser = latestDB.users.find(
            (u: User) => u.id === currentUser.id
          );
          if (
            updatedUser &&
            JSON.stringify(updatedUser) !== JSON.stringify(currentUser)
          ) {
            setCurrentUser(updatedUser);
            // Refresh session if updated
            localStorage.setItem(
              "medcore_session",
              JSON.stringify(updatedUser)
            );
          }
        }
      }
    };

    // Listen for changes from other tabs
    window.addEventListener("storage", syncWithStorage);

    // Polling for changes within the same tab (tightened to 1000ms for snappier chat)
    const interval = setInterval(syncWithStorage, 1000);

    return () => {
      window.removeEventListener("storage", syncWithStorage);
      clearInterval(interval);
    };
  }, [db, currentUser]);

  useEffect(() => {
    // Check session
    const savedUser = localStorage.getItem("medcore_session");
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        const dbUser = db.users.find((u: User) => u.id === user.id);
        if (dbUser && dbUser.status === UserStatus.APPROVED) {
          setCurrentUser(dbUser);
          setAppState("PORTAL");
        } else {
          localStorage.removeItem("medcore_session");
        }
      } catch (e) {
        localStorage.removeItem("medcore_session");
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    if (user.status === UserStatus.PENDING) {
      alert(
        "Verification Pending: Your account is currently being reviewed by Muhammad Haroon or the Admin team."
      );
      return;
    }
    if (user.status === UserStatus.REJECTED) {
      alert("Access Denied: Your clinical credentials were not approved.");
      return;
    }
    setCurrentUser(user);
    localStorage.setItem("medcore_session", JSON.stringify(user));
    setAppState("PORTAL");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("medcore_session");
    setCurrentView("DASHBOARD");
    setAppState("LANDING");
  };

  const syncDB = useCallback((updater: (db: any) => any) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDB(next);
      return next;
    });
  }, []);

  if (loading)
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-black tracking-[0.4em] text-indigo-400 text-xs uppercase">
          Initializing MedCore Pro
        </p>
      </div>
    );

  if (appState === "LANDING") {
    return <LandingPage onEnterPortal={() => setAppState("AUTH")} />;
  }

  if (appState === "AUTH" && !currentUser) {
    return (
      <div className="relative min-h-screen bg-[#020617]">
        <button
          onClick={() => setAppState("LANDING")}
          className="absolute top-8 left-8 z-50 px-5 py-2.5 bg-white/5 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all border border-white/10"
        >
          ← Return to Website
        </button>
        <Auth onLogin={handleLogin} db={db} setDb={syncDB} />
      </div>
    );
  }

  const renderContent = () => {
    if (!currentUser) return null;

    if (currentView === "PROFILE") {
      return (
        <ProfileSettings
          currentUser={currentUser}
          setDb={syncDB}
          setCurrentUser={setCurrentUser}
        />
      );
    }

    switch (currentUser.role) {
      case UserRole.ADMIN:
        return (
          <AdminDashboard currentUser={currentUser} db={db} setDb={syncDB} />
        );
      case UserRole.DOCTOR:
        return (
          <DoctorDashboard currentUser={currentUser} db={db} setDb={syncDB} />
        );
      case UserRole.NURSE:
        return (
          <NurseDashboard currentUser={currentUser} db={db} setDb={syncDB} />
        );
      case UserRole.PATIENT:
        return (
          <PatientDashboard currentUser={currentUser} db={db} setDb={syncDB} />
        );
      case UserRole.CLINICAL:
        return (
          <ClinicalDashboard currentUser={currentUser} db={db} setDb={syncDB} />
        );
      case UserRole.ACCOUNTANT:
        return (
          <AccountantDashboard
            currentUser={currentUser}
            db={db}
            setDb={syncDB}
          />
        );
      default:
        return (
          <div className="p-20 text-center font-black text-rose-500 uppercase">
            Unauthorized Access Detected
          </div>
        );
    }
  };

  return (
    <Layout
      currentUser={currentUser!}
      onLogout={handleLogout}
      currentView={currentView}
      setCurrentView={setCurrentView}
      db={db}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
