import React, { useState } from "react";
import { User, BillingRecord } from "../types";
import Chat from "./Chat";

interface AccountantDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const EXCHANGE_RATES: Record<string, { symbol: string; rate: number }> = {
  USD: { symbol: "$", rate: 1 },
  GBP: { symbol: "£", rate: 0.78 },
  EUR: { symbol: "€", rate: 0.92 },
  PKR: { symbol: "Rs", rate: 278.4 },
  AED: { symbol: "د.إ", rate: 3.67 },
  SAR: { symbol: "SR", rate: 3.75 },
};

const AccountantDashboard: React.FC<AccountantDashboardProps> = ({
  currentUser,
  db,
  setDb,
}) => {
  const [currency, setCurrency] = useState("USD");
  const [activeView, setActiveView] = useState<"ledger" | "chat">("ledger");
  const bills = (db.bills || []) as BillingRecord[];

  const formatCurrency = (amount: number) => {
    const data = EXCHANGE_RATES[currency] || EXCHANGE_RATES.USD;
    const value = amount * data.rate;
    return `${data.symbol} ${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
    })}`;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in">
      <div className="flex gap-4 border-b border-slate-200 pb-4">
        <button
          onClick={() => setActiveView("ledger")}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "ledger"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200"
          }`}
        >
          Financial Ledger
        </button>
        <button
          onClick={() => setActiveView("chat")}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "chat"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200"
          }`}
        >
          Billing Support Chat
        </button>
      </div>

      {activeView === "ledger" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Volume"
              value={formatCurrency(bills.reduce((a, c) => a + c.amount, 0))}
              color="bg-slate-900"
            />
            <StatCard
              title="Settled"
              value={formatCurrency(
                bills
                  .filter((b) => b.status === "PAID")
                  .reduce((a, c) => a + c.amount, 0)
              )}
              color="bg-emerald-600"
            />
            <StatCard
              title="Arrears"
              value={formatCurrency(
                bills
                  .filter((b) => b.status === "UNPAID")
                  .reduce((a, c) => a + c.amount, 0)
              )}
              color="bg-rose-600"
            />
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-3 tracking-widest">
                Display Currency
              </label>
              <select
                className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {Object.keys(EXCHANGE_RATES).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-10 py-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Transaction History
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Patient Identity
                    </th>
                    <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                      Settlement Amount
                    </th>
                    <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">
                      Protocol Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bills.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-10 py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs"
                      >
                        No transactions recorded
                      </td>
                    </tr>
                  ) : (
                    bills.map((b) => (
                      <tr
                        key={b.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-10 py-6">
                          <p className="font-black text-slate-800 text-sm uppercase tracking-tighter">
                            {b.patientName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            Ref: {b.id}
                          </p>
                        </td>
                        <td className="px-10 py-6 text-right font-black text-slate-900">
                          {formatCurrency(b.amount)}
                        </td>
                        <td className="px-10 py-6 text-center">
                          <span
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                              b.status === "PAID"
                                ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                : "bg-rose-100 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="h-[700px] bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
          <Chat currentUser={currentUser} db={db} setDb={setDb} />
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, color }: any) => (
  <div
    className={`${color} p-7 rounded-[2rem] text-white shadow-xl shadow-slate-200/50 transform transition-transform hover:scale-[1.02]`}
  >
    <h4 className="text-[10px] font-black uppercase opacity-60 mb-2 tracking-[0.2em]">
      {title}
    </h4>
    <p className="text-2xl font-black tracking-tighter">{value}</p>
  </div>
);

export default AccountantDashboard;
