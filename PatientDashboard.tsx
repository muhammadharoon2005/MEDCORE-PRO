import React, { useState } from "react";
import {
  User,
  MedicalRecord,
  BillingRecord,
  Appointment,
  UserRole,
  AppNotification,
} from "../types";
import Chat from "./Chat";

interface PatientDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({
  currentUser,
  db,
  setDb,
}) => {
  const [activeTab, setActiveTab] = useState<
    "records" | "appointments" | "finance" | "chat"
  >("records");
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  const [apptData, setApptData] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
  });

  const patientAppointments = db.appointments.filter(
    (a: Appointment) => a.patientId === currentUser.id
  );
  const doctors = db.users.filter((u: User) => u.role === UserRole.DOCTOR);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doctor = doctors.find((d: User) => d.id === apptData.doctorId);
    if (!doctor) return;

    if (editingAppt) {
      setDb((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a: Appointment) =>
          a.id === editingAppt.id
            ? {
                ...a,
                doctorId: apptData.doctorId,
                doctorName: doctor.name,
                date: apptData.date,
                time: apptData.time,
                reason: apptData.reason,
                lastModifiedBy: "PATIENT",
              }
            : a
        ),
        notifications: [
          ...(prev.notifications || []),
          {
            id: Math.random().toString(36).substr(2, 9),
            userId: apptData.doctorId,
            title: "Appointment Modified",
            message: `Patient ${currentUser.name} updated the appointment scheduled for ${apptData.date}.`,
            type: "SYSTEM",
            isRead: false,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
    } else {
      const newAppt: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        patientId: currentUser.id,
        patientName: currentUser.name,
        doctorId: apptData.doctorId,
        doctorName: doctor.name,
        date: apptData.date,
        time: apptData.time,
        reason: apptData.reason,
        status: "SCHEDULED",
        createdBy: "PATIENT",
      };

      setDb((prev) => ({
        ...prev,
        appointments: [...(prev.appointments || []), newAppt],
        notifications: [
          ...(prev.notifications || []),
          {
            id: Math.random().toString(36).substr(2, 9),
            userId: apptData.doctorId,
            title: "New Patient Booking",
            message: `Patient ${currentUser.name} requested an appointment on ${apptData.date} at ${apptData.time}.`,
            type: "SYSTEM",
            isRead: false,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
    }

    setIsBookingModalOpen(false);
    setEditingAppt(null);
    setApptData({ doctorId: "", date: "", time: "", reason: "" });
  };

  const openEdit = (appt: Appointment) => {
    setEditingAppt(appt);
    setApptData({
      doctorId: appt.doctorId,
      date: appt.date,
      time: appt.time,
      reason: appt.reason,
    });
    setIsBookingModalOpen(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
      {/* Patient Profile Card */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm text-center">
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white rounded-[2rem] mx-auto flex items-center justify-center text-3xl font-black mb-6 shadow-xl shadow-indigo-100 transform rotate-3">
            <span className="-rotate-3">{currentUser.name.charAt(0)}</span>
          </div>
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">
            {currentUser.name}
          </h3>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-8">
            Patient Access ID: {currentUser.id}
          </p>

          <div className="space-y-2">
            <TabButton
              active={activeTab === "records"}
              onClick={() => setActiveTab("records")}
              label="Medical Records"
            />
            <TabButton
              active={activeTab === "appointments"}
              onClick={() => setActiveTab("appointments")}
              label="My Appointments"
            />
            <TabButton
              active={activeTab === "finance"}
              onClick={() => setActiveTab("finance")}
              label="Finance & Bills"
            />
            <TabButton
              active={activeTab === "chat"}
              onClick={() => setActiveTab("chat")}
              label="Support Chat"
            />
          </div>
        </div>

        {/* Quick Next Visit Widget */}
        <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-50/20 rounded-full blur-3xl group-hover:bg-indigo-50/40 transition-all"></div>
          <h4 className="font-black text-[10px] uppercase tracking-[0.3em] mb-6 text-indigo-400">
            Action Center
          </h4>
          <button
            onClick={() => {
              setIsBookingModalOpen(true);
              setEditingAppt(null);
              setApptData({ doctorId: "", date: "", time: "", reason: "" });
            }}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all mb-4 shadow-xl shadow-indigo-900/50"
          >
            + Request Consultation
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-3 space-y-6 animate-in">
        {activeTab === "records" && (
          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">
                Clinical History
              </h3>
            </div>
            <div className="p-10">
              {!currentUser.medicalHistory ||
              currentUser.medicalHistory.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-slate-400 font-black uppercase tracking-widest text-xs">
                    No medical records encrypted in system.
                  </p>
                </div>
              ) : (
                <div className="space-y-10">
                  {currentUser.medicalHistory.map((rec: MedicalRecord) => (
                    <div
                      key={rec.id}
                      className="relative pl-12 border-l-4 border-indigo-500/10 pb-4 group"
                    >
                      <div className="absolute w-5 h-5 bg-white border-4 border-indigo-600 rounded-full -left-[14px] top-0 shadow-lg shadow-indigo-200 group-hover:scale-125 transition-transform"></div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] bg-indigo-50 px-3 py-1 rounded-full">
                          {rec.date}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          Consultant: {rec.doctorName}
                        </span>
                      </div>
                      <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 group-hover:border-indigo-200 transition-all">
                        <h4 className="font-black text-slate-800 uppercase tracking-tight mb-4 text-lg">
                          Diagnosis: {rec.diagnosis}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-2">
                              Prescribed Protocol
                            </p>
                            <p className="text-sm font-medium text-slate-700 leading-relaxed">
                              {rec.treatment}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-2">
                              Pharmacy Data
                            </p>
                            <div className="bg-indigo-600 text-white px-4 py-3 rounded-xl inline-block shadow-lg shadow-indigo-100">
                              <p className="text-xs font-black tracking-widest uppercase">
                                {rec.prescription}
                              </p>
                            </div>
                            {rec.prescriptionStatus && (
                              <p
                                className={`mt-3 text-[10px] font-black uppercase tracking-widest ${
                                  rec.prescriptionStatus === "RECEIVED"
                                    ? "text-emerald-500"
                                    : "text-amber-500 animate-pulse"
                                }`}
                              >
                                Status: {rec.prescriptionStatus}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">
                Scheduled Consultations
              </h3>
              <span className="text-[10px] font-black text-slate-400 uppercase">
                Live Schedule
              </span>
            </div>
            <div className="p-10">
              {patientAppointments.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-slate-400 font-black uppercase tracking-widest text-xs">
                    No appointments scheduled.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {patientAppointments.map((app: Appointment) => (
                    <div
                      key={app.id}
                      className={`p-8 border rounded-[2rem] transition-all group ${
                        app.lastModifiedBy === "DOCTOR"
                          ? "border-indigo-600 bg-indigo-50/30"
                          : "border-slate-100 hover:border-indigo-500"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black group-hover:bg-indigo-600 transition-colors">
                          {app.doctorName.charAt(0)}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              app.status === "SCHEDULED"
                                ? "bg-amber-100 text-amber-600"
                                : app.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-rose-100 text-rose-600"
                            }`}
                          >
                            {app.status}
                          </span>
                          {app.lastModifiedBy === "DOCTOR" && (
                            <span className="text-[8px] font-black uppercase text-indigo-600 animate-pulse">
                              Modified by Doctor
                            </span>
                          )}
                        </div>
                      </div>
                      <h4 className="font-black text-slate-800 uppercase tracking-tight text-lg mb-1">
                        Dr. {app.doctorName}
                      </h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">
                        {app.reason}
                      </p>
                      <div className="flex items-center gap-4 text-sm font-bold text-slate-600 border-t border-slate-100 pt-6 mb-6">
                        <span className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>{" "}
                          {app.date}
                        </span>
                        <span className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>{" "}
                          {app.time}
                        </span>
                      </div>
                      {app.status === "SCHEDULED" && (
                        <button
                          onClick={() => openEdit(app)}
                          className="w-full py-3 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all"
                        >
                          Reschedule Protocol
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "finance" && (
          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">
                Financial Statements
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Service Description
                    </th>
                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Billing Date
                    </th>
                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                      Amount
                    </th>
                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!currentUser.billingRecords ||
                  currentUser.billingRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-10 py-20 text-center text-slate-400 font-black uppercase tracking-widest text-xs"
                      >
                        No billing history found in ledger.
                      </td>
                    </tr>
                  ) : (
                    currentUser.billingRecords.map((bill: BillingRecord) => (
                      <tr
                        key={bill.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-10 py-6">
                          <p className="font-black text-slate-800 text-sm uppercase tracking-tighter">
                            {bill.description}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            Invoice: {bill.id}
                          </p>
                        </td>
                        <td className="px-10 py-6 text-slate-500 text-xs font-bold">
                          {bill.date}
                        </td>
                        <td className="px-10 py-6 text-right font-black text-slate-900">
                          ${bill.amount.toFixed(2)}
                        </td>
                        <td className="px-10 py-6 text-right">
                          <span
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                              bill.status === "PAID"
                                ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                : "bg-rose-100 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {bill.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div className="h-[700px] bg-white rounded-[3rem] border border-slate-200 shadow-xl overflow-hidden">
            <Chat currentUser={currentUser} db={db} setDb={setDb} />
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-10 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute top-8 right-8 text-slate-400 font-black"
            >
              ✕
            </button>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-8">
              {editingAppt ? "Modify Appointment" : "Clinical Booking Node"}
            </h2>
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                  Select Specialist
                </label>
                <select
                  required
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-[10px] uppercase tracking-widest outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  value={apptData.doctorId}
                  onChange={(e) =>
                    setApptData({ ...apptData, doctorId: e.target.value })
                  }
                >
                  <option value="">Select Doctor...</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialization})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Desired Date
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
                    Desired Time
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
                  Symptoms / Reason
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  placeholder="EX: Severe migraine since 2 days"
                  value={apptData.reason}
                  onChange={(e) =>
                    setApptData({ ...apptData, reason: e.target.value })
                  }
                />
              </div>
              <button
                type="submit"
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
              >
                {editingAppt
                  ? "Confirm Update Request"
                  : "Initialize Clinical Request"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all transform active:scale-95 ${
      active
        ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
        : "text-slate-400 hover:bg-slate-50 hover:text-slate-800"
    }`}
  >
    {label}
  </button>
);

export default PatientDashboard;
