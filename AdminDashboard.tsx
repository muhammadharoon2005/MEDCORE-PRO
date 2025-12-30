import React, { useState } from "react";
import {
  User,
  UserStatus,
  UserRole,
  Appointment,
  Message,
  InventoryItem,
  BillingRecord,
  ContactInquiry,
} from "../types";

interface AdminDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ db, setDb }) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "approvals" | "directory" | "logs"
  >("approvals");
  const pendingUsers = db.users.filter(
    (u: User) => u.status === UserStatus.PENDING
  );
  const allUsers = db.users.filter((u: User) => u.role !== UserRole.ADMIN);

  const updateStatus = (userId: string, status: UserStatus) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u: User) =>
        u.id === userId ? { ...u, status } : u
      ),
    }));
  };

  const exportToExcel = () => {
    // Generate simple tables for each data type
    const createTable = (headers: string[], rows: any[][]) => {
      let html = '<table border="1"><thead><tr>';
      headers.forEach((h) => (html += `<th>${h}</th>`));
      html += "</tr></thead><tbody>";
      rows.forEach((r) => {
        html += "<tr>";
        r.forEach((c) => (html += `<td>${c}</td>`));
        html += "</tr>";
      });
      html += "</tbody></table>";
      return html;
    };

    const usersRows = db.users.map((u: User) => [
      u.id,
      u.name,
      u.email,
      u.role,
      u.status,
    ]);
    const apptRows = db.appointments.map((a: Appointment) => [
      a.id,
      a.patientName,
      a.doctorName,
      a.date,
      a.time,
      a.status,
      a.reason,
    ]);
    const inventoryRows = (db.inventory || []).map((i: InventoryItem) => [
      i.id,
      i.name,
      i.category,
      i.stock,
      i.unit,
      i.minLevel,
    ]);
    const billsRows = (db.bills || []).map((b: BillingRecord) => [
      b.id,
      b.patientName,
      b.amount,
      b.status,
      b.date,
      b.description,
    ]);
    const chatRows = (db.messages || []).map((m: Message) => [
      m.id,
      m.senderId,
      m.receiverId,
      m.text,
      m.timestamp,
      m.retentionPolicy,
    ]);
    const inquiryRows = (db.inquiries || []).map((i: ContactInquiry) => [
      i.id,
      i.name,
      i.email,
      i.message,
      i.timestamp,
    ]);

    const finalHtml = `
      <html>
        <head><meta charset="utf-8"></head>
        <body>
          <h2>Personnel Directory</h2> ${createTable(
            ["ID", "Name", "Email", "Role", "Status"],
            usersRows
          )}
          <h2>Appointments</h2> ${createTable(
            ["ID", "Patient", "Doctor", "Date", "Time", "Status", "Reason"],
            apptRows
          )}
          <h2>Inventory</h2> ${createTable(
            ["ID", "Name", "Category", "Stock", "Unit", "Min Level"],
            inventoryRows
          )}
          <h2>Financial Ledger</h2> ${createTable(
            ["ID", "Patient", "Amount", "Status", "Date", "Description"],
            billsRows
          )}
          <h2>Chat History</h2> ${createTable(
            ["ID", "Sender", "Receiver", "Message", "Time", "Policy"],
            chatRows
          )}
          <h2>Web Inquiries</h2> ${createTable(
            ["ID", "Name", "Email", "Message", "Time"],
            inquiryRows
          )}
        </body>
      </html>
    `;

    const blob = new Blob([finalHtml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MedCorePro_MasterLedger_${
      new Date().toISOString().split("T")[0]
    }.xls`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div className="flex gap-4">
          <TabBtn
            active={activeSubTab === "approvals"}
            onClick={() => setActiveSubTab("approvals")}
            label={`Pending Approvals (${pendingUsers.length})`}
          />
          <TabBtn
            active={activeSubTab === "directory"}
            onClick={() => setActiveSubTab("directory")}
            label="Global Directory"
          />
          <TabBtn
            active={activeSubTab === "logs"}
            onClick={() => setActiveSubTab("logs")}
            label="Security Audit"
          />
        </div>
        <button
          onClick={exportToExcel}
          className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl flex items-center gap-3"
        >
          <span>📊</span> Export Master Ledger (.XLS)
        </button>
      </div>

      {activeSubTab === "approvals" && (
        <section className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="px-10 py-8 bg-slate-50 border-b border-slate-100">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">
              Incoming Role Requests
            </h3>
            <p className="text-[11px] text-slate-400 font-medium uppercase mt-1">
              Review and authenticate new personnel signatures.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Credential Name
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Requested Access
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Email Signature
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">
                    Verification
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-8 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]"
                    >
                      Queue Clear: No pending verifications
                    </td>
                  </tr>
                ) : (
                  pendingUsers.map((user: User) => (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <p className="font-black text-slate-800 text-sm uppercase tracking-tighter">
                          {user.name}
                        </p>
                      </td>
                      <td className="px-8 py-6">
                        <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-xs text-slate-500 font-medium">
                        {user.email}
                      </td>
                      <td className="px-8 py-6 text-right space-x-3">
                        <button
                          onClick={() =>
                            updateStatus(user.id, UserStatus.APPROVED)
                          }
                          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                        >
                          Authenticate
                        </button>
                        <button
                          onClick={() =>
                            updateStatus(user.id, UserStatus.REJECTED)
                          }
                          className="px-4 py-2 border border-rose-200 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all"
                        >
                          Decline
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeSubTab === "directory" && (
        <section className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allUsers.map((user: User) => (
              <div
                key={user.id}
                className="p-6 border border-slate-100 rounded-3xl hover:border-indigo-500 transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black group-hover:bg-indigo-600 transition-colors">
                    {user.name.charAt(0)}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                      user.status === UserStatus.APPROVED
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {user.status}
                  </span>
                </div>
                <h4 className="font-black text-slate-800 uppercase tracking-tighter mb-1">
                  {user.name}
                </h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-4">
                  {user.role}
                </p>
                <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-black uppercase hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                    Edit Rights
                  </button>
                  <button className="px-3 py-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeSubTab === "logs" && (
        <div className="bg-slate-900 rounded-[2.5rem] p-12 text-white text-center border border-white/5 shadow-2xl">
          <h2 className="text-2xl font-black uppercase tracking-widest mb-4">
            Security Protocol
          </h2>
          <p className="text-slate-400 max-w-sm mx-auto text-sm mb-12 font-medium">
            Monitoring all AES-256 encrypted terminal sessions and clinical data
            exchanges.
          </p>
          <div className="space-y-4 max-w-xl mx-auto text-left">
            <LogItem
              time="14:22:01"
              msg="System Administrator authenticated via Secure Link"
            />
            <LogItem
              time="13:45:12"
              msg="Diagnostic differential generated by Neural Engine (House G.)"
            />
            <LogItem
              time="12:11:59"
              msg="New Patient signature detected in provision queue"
            />
            <LogItem
              time="10:02:44"
              msg="Inventory sync completed: Restock initiated for Insulin"
            />
          </div>
        </div>
      )}
    </div>
  );
};

const TabBtn = ({ active, onClick, label }: any) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
      active
        ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
        : "text-slate-400 hover:bg-white hover:text-slate-800"
    }`}
  >
    {label}
  </button>
);

const LogItem = ({ time, msg }: any) => (
  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex gap-4 items-center">
    <span className="text-[10px] font-mono text-indigo-400">{time}</span>
    <span className="text-xs font-medium text-slate-300">{msg}</span>
  </div>
);

export default AdminDashboard;
