import React, { useState } from "react";
import {
  User,
  UserRole,
  Task,
  VitalsRecord,
  AppNotification,
  MedicalRecord,
} from "../types";
import Chat from "./Chat";

interface NurseDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const NurseDashboard: React.FC<NurseDashboardProps> = ({
  currentUser,
  db,
  setDb,
}) => {
  const [vitals, setVitals] = useState({
    patientId: "",
    bp: "",
    hr: "",
    temp: "",
  });
  const [activeView, setActiveView] = useState<"station" | "chat">("station");
  const nurseTasks = db.tasks.filter(
    (t: Task) => t.assignedTo === UserRole.NURSE
  );
  const medicationNotifications = (db.notifications || []).filter(
    (n: AppNotification) =>
      n.userId === currentUser.id && n.type === "MEDICATION" && !n.isRead
  );

  const toggleTask = (taskId: string) => {
    setDb((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t: Task) =>
        t.id === taskId
          ? { ...t, status: t.status === "DONE" ? "TODO" : "DONE" }
          : t
      ),
    }));
  };

  const approveMedication = (notif: AppNotification) => {
    const { patientId, recordId } = notif.data;
    const patient = db.users.find((u: User) => u.id === patientId);
    const record = patient?.medicalHistory?.find(
      (r: MedicalRecord) => r.id === recordId
    );

    if (!record) return;

    const doctorNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      userId: record.doctorId,
      title: "Medication Handover Complete",
      message: `Nurse ${currentUser.name} confirmed patient ${patient.name} received prescribed medication.`,
      type: "SYSTEM",
      isRead: false,
      timestamp: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      notifications: [
        ...(prev.notifications || []).map((n: AppNotification) =>
          n.id === notif.id ? { ...n, isRead: true } : n
        ),
        doctorNotif,
      ],
      users: prev.users.map((u: User) => {
        if (u.id === patientId && u.medicalHistory) {
          return {
            ...u,
            medicalHistory: u.medicalHistory.map((rec) =>
              rec.id === recordId
                ? { ...rec, prescriptionStatus: "RECEIVED" }
                : rec
            ),
          };
        }
        return u;
      }),
    }));
    alert("Medication receipt confirmed. Doctor has been notified.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
      <div className="lg:col-span-1 space-y-4">
        <button
          onClick={() => setActiveView("station")}
          className={`w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "station"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          Nurse Station
        </button>
        <button
          onClick={() => setActiveView("chat")}
          className={`w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "chat"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          Patient Chat
        </button>

        {activeView === "station" && medicationNotifications.length > 0 && (
          <div className="p-6 bg-rose-600 rounded-[2rem] text-white shadow-xl animate-pulse">
            <h3 className="text-[10px] font-black uppercase mb-4">
              Urgent Dispatch verification
            </h3>
            <div className="space-y-3">
              {medicationNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-4 bg-white/10 rounded-xl border border-white/5"
                >
                  <p className="text-[10px] font-bold mb-2">{notif.message}</p>
                  <button
                    onClick={() => approveMedication(notif)}
                    className="w-full py-2 bg-white text-rose-600 rounded-lg text-[10px] font-black uppercase"
                  >
                    Approve Handover
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-3">
        {activeView === "station" ? (
          <div className="space-y-8">
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden p-8">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6">
                Task Queue
              </h3>
              <div className="space-y-4">
                {nurseTasks.map((task: Task) => (
                  <div
                    key={task.id}
                    className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between"
                  >
                    <div>
                      <h4
                        className={`text-sm font-bold ${
                          task.status === "DONE"
                            ? "line-through opacity-40"
                            : ""
                        }`}
                      >
                        {task.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">
                        {task.description}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase ${
                        task.status === "DONE"
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-indigo-600 text-white"
                      }`}
                    >
                      {task.status === "DONE" ? "Completed" : "Finish Task"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[700px] bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
            <Chat currentUser={currentUser} db={db} setDb={setDb} />
          </div>
        )}
      </div>
    </div>
  );
};

export default NurseDashboard;
