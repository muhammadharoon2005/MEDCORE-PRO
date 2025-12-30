import React, { useState } from "react";
import {
  User,
  Appointment,
  MedicalRecord,
  AppNotification,
  UserRole,
} from "../types";
import { getMedicalInsights } from "../geminiService";
import Chat from "./Chat";

interface DoctorDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  currentUser,
  db,
  setDb,
}) => {
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [activeView, setActiveView] = useState<"consultation" | "chat">(
    "consultation"
  );
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [prescription, setPrescription] = useState("");
  const [aiInsights, setAiInsights] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Appointment Form State
  const [isApptModalOpen, setIsApptModalOpen] = useState(false);
  const [editingApptId, setEditingApptId] = useState<string | null>(null);
  const [apptData, setApptData] = useState({
    patientId: "",
    date: "",
    time: "",
    reason: "",
  });

  const appointments = (db.appointments || []).filter(
    (a: Appointment) => a.doctorId === currentUser.id
  );
  const unreadNotifications = (db.notifications || []).filter(
    (n: AppNotification) => n.userId === currentUser.id && !n.isRead
  );
  const patients = (db.users || []).filter(
    (u: User) => u.role === UserRole.PATIENT
  );

  const handleAiInquiry = async () => {
    if (!diagnosis) {
      alert("Please provide some preliminary diagnosis or symptoms first.");
      return;
    }
    setLoadingAi(true);
    const insights = await getMedicalInsights(diagnosis);
    setAiInsights(insights);
    setLoadingAi(false);
  };

  const handleCompleteConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    const newRecord: MedicalRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split("T")[0],
      diagnosis,
      doctorName: currentUser.name,
      doctorId: currentUser.id,
      treatment,
      prescription,
      prescriptionStatus: "PENDING",
    };

    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u: User) =>
        u.id === selectedAppointment.patientId
          ? {
              ...u,
              medicalHistory: [...(u.medicalHistory || []), newRecord],
            }
          : u
      ),
      appointments: prev.appointments.map((a: Appointment) =>
        a.id === selectedAppointment.id ? { ...a, status: "COMPLETED" } : a
      ),
    }));

    setSelectedAppointment(null);
    setDiagnosis("");
    setTreatment("");
    setPrescription("");
    setAiInsights("");
    alert("Consultation recorded. Prescription sent to Clinical Specialist.");
  };

  const handleApptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p: User) => p.id === apptData.patientId);
    if (!patient) return alert("Select a valid patient.");

    if (editingApptId) {
      setDb((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a: Appointment) =>
          a.id === editingApptId
            ? {
                ...a,
                patientId: apptData.patientId,
                patientName: patient.name,
                date: apptData.date,
                time: apptData.time,
                reason: apptData.reason,
                lastModifiedBy: "DOCTOR",
              }
            : a
        ),
        notifications: [
          ...(prev.notifications || []),
          {
            id: Math.random().toString(36).substr(2, 9),
            userId: apptData.patientId,
            title: "Appointment Update",
            message: `Dr. ${currentUser.name} has modified your appointment details. Check your schedule.`,
            type: "SYSTEM",
            isRead: false,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
    } else {
      const newAppt: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        patientId: apptData.patientId,
        patientName: patient.name,
        doctorId: currentUser.id,
        doctorName: currentUser.name,
        date: apptData.date,
        time: apptData.time,
        reason: apptData.reason,
        status: "SCHEDULED",
        createdBy: "DOCTOR",
      };
      setDb((prev) => ({
        ...prev,
        appointments: [...(prev.appointments || []), newAppt],
      }));
    }

    setIsApptModalOpen(false);
    setEditingApptId(null);
    setApptData({ patientId: "", date: "", time: "", reason: "" });
  };

  const openEditAppt = (appt: Appointment) => {
    setEditingApptId(appt.id);
    setApptData({
      patientId: appt.patientId,
      date: appt.date,
      time: appt.time,
      reason: appt.reason,
    });
    setIsApptModalOpen(true);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
      {/* Sidebar: Notifications & Navigation */}
      <div className="xl:col-span-1 space-y-6">
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setActiveView("consultation")}
            className={`w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
              activeView === "consultation"
                ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
                : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Consultations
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
        </div>

        {activeView === "consultation" && (
          <>
            <button
              onClick={() => {
                setIsApptModalOpen(true);
                setEditingApptId(null);
                setApptData({ patientId: "", date: "", time: "", reason: "" });
              }}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
            >
              + Create Appointment
            </button>

            {unreadNotifications.length > 0 && (
              <div className="p-5 bg-emerald-600 rounded-2xl text-white shadow-xl shadow-emerald-100 animate-pulse">
                <h4 className="text-xs font-black uppercase tracking-widest mb-1">
                  System Alert
                </h4>
                <p className="text-sm font-bold">
                  {unreadNotifications[unreadNotifications.length - 1].message}
                </p>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
              <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4">
                Appointments
              </h2>
              <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[400px]">
                {appointments.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-black uppercase text-center py-10">
                    No Schedule Found
                  </p>
                ) : (
                  appointments.map((app: Appointment) => (
                    <div
                      key={app.id}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        selectedAppointment?.id === app.id
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-slate-100 hover:border-indigo-300"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span
                          className="text-[10px] font-black text-indigo-600 uppercase"
                          onClick={() =>
                            app.status === "SCHEDULED" &&
                            setSelectedAppointment(app)
                          }
                        >
                          {app.time}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditAppt(app)}
                            className="text-[8px] font-black text-slate-400 hover:text-indigo-600 uppercase"
                          >
                            Edit
                          </button>
                          <span
                            className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                              app.status === "SCHEDULED"
                                ? "bg-amber-100 text-amber-600"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                      </div>
                      <p
                        className="text-xs font-bold text-slate-800"
                        onClick={() =>
                          app.status === "SCHEDULED" &&
                          setSelectedAppointment(app)
                        }
                      >
                        {app.patientName}
                      </p>
                      {app.createdBy === "PATIENT" && (
                        <p className="text-[8px] font-black text-indigo-500 uppercase mt-1">
                          Patient Booked
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Suite */}
      <div className="xl:col-span-3">
        {activeView === "consultation" ? (
          selectedAppointment ? (
            <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl border border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
              <div className="px-10 py-8 border-b border-white/10 bg-slate-950/50 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                    Consultation Node
                  </h3>
                  <p className="text-indigo-400 font-bold text-sm">
                    Patient: {selectedAppointment.patientName} • Case Ref:{" "}
                    {selectedAppointment.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAiInquiry}
                  disabled={loadingAi}
                  className="px-6 py-3 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600/30 transition-all flex items-center gap-3 disabled:opacity-50"
                >
                  {loadingAi ? (
                    <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "🧬"
                  )}
                  Neural Insight Engine
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3">
                <form
                  onSubmit={handleCompleteConsultation}
                  className="lg:col-span-2 p-10 space-y-8 border-r border-white/5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        Symptomology & Diagnosis
                      </label>
                      <textarea
                        required
                        className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 min-h-[120px] font-medium"
                        placeholder="Clinical findings..."
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        Proposed Treatment
                      </label>
                      <textarea
                        required
                        className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 min-h-[120px] font-medium"
                        placeholder="Medical plan..."
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      Electronic Prescription (e-Rx)
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-6 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 font-medium"
                      placeholder="Medication name and dosage..."
                      value={prescription}
                      onChange={(e) => setPrescription(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-2xl shadow-indigo-900/40 border border-indigo-400/20"
                  >
                    Authorize & Finalize Record
                  </button>
                </form>

                <div className="p-10 bg-slate-950/30">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-black text-white text-xs">
                      AI
                    </div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                      Neural Output
                    </h4>
                  </div>
                  <div className="prose prose-invert prose-sm">
                    {aiInsights ? (
                      <div className="p-6 bg-white/5 rounded-3xl border border-white/5 animate-in fade-in">
                        <p className="text-slate-300 text-sm leading-relaxed">
                          {aiInsights}
                        </p>
                      </div>
                    ) : (
                      <div className="p-8 border border-white/5 border-dashed rounded-3xl text-center">
                        <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest">
                          Awaiting Differential Input
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-20 bg-white rounded-[2.5rem] border border-slate-200 border-dashed">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-10 h-10 text-slate-300"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">
                Clinical Standby
              </h3>
              <p className="text-slate-400 max-w-xs text-sm font-medium">
                Select a patient from the appointment queue to initiate a secure
                consultation node.
              </p>
            </div>
          )
        ) : (
          <div className="h-[700px] bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
            <Chat currentUser={currentUser} db={db} setDb={setDb} />
          </div>
        )}
      </div>

      {/* Appointment Modal */}
      {isApptModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-10 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsApptModalOpen(false)}
              className="absolute top-8 right-8 text-slate-400 hover:text-slate-800 font-black"
            >
              ✕
            </button>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-8">
              {editingApptId ? "Update Appointment" : "Schedule Consultation"}
            </h2>

            <form onSubmit={handleApptSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                  Target Patient
                </label>
                <select
                  required
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-xs uppercase outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  value={apptData.patientId}
                  onChange={(e) =>
                    setApptData({ ...apptData, patientId: e.target.value })
                  }
                >
                  <option value="">Choose Personnel...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Protocol Date
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-xs outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={apptData.date}
                    onChange={(e) =>
                      setApptData({ ...apptData, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Time Slot
                  </label>
                  <input
                    type="time"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-xs outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={apptData.time}
                    onChange={(e) =>
                      setApptData({ ...apptData, time: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                  Clinical Reason
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  placeholder="EX: Routine Follow-up"
                  value={apptData.reason}
                  onChange={(e) =>
                    setApptData({ ...apptData, reason: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 transition-all"
              >
                Confirm System Entry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
