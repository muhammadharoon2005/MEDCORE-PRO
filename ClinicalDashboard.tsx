import React, { useState } from "react";
import {
  User,
  MedicalRecord,
  AppNotification,
  UserRole,
  InventoryItem,
} from "../types";
import Chat from "./Chat";

interface ClinicalDashboardProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const ClinicalDashboard: React.FC<ClinicalDashboardProps> = ({
  currentUser,
  db,
  setDb,
}) => {
  const [activeView, setActiveView] = useState<
    "fulfillment" | "inventory" | "chat"
  >("fulfillment");
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "MEDICINE",
    stock: 0,
    unit: "",
    minLevel: 10,
  });

  const prescriptions = db.users
    .filter((u: User) => u.medicalHistory && u.medicalHistory.length > 0)
    .flatMap(
      (u: User) =>
        u.medicalHistory?.map((rec: MedicalRecord) => ({
          ...rec,
          patientName: u.name,
          patientId: u.id,
        })) || []
    );

  const inventory = (db.inventory || []) as InventoryItem[];
  const shortages = inventory.filter((item) => item.stock <= item.minLevel);

  const handleDispatch = (
    patientId: string,
    recordId: string,
    doctorName: string
  ) => {
    const nurses = db.users.filter((u: User) => u.role === UserRole.NURSE);
    const newNotifications: AppNotification[] = nurses.map((n) => ({
      id: Math.random().toString(36).substr(2, 9),
      userId: n.id,
      title: "Medication Dispatched",
      message: `Prescription from ${doctorName} for patient ID ${patientId} is dispatched.`,
      type: "MEDICATION",
      isRead: false,
      timestamp: new Date().toISOString(),
      data: { patientId, recordId },
    }));

    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u: User) => {
        if (u.id === patientId && u.medicalHistory) {
          return {
            ...u,
            medicalHistory: u.medicalHistory.map((rec) =>
              rec.id === recordId
                ? { ...rec, prescriptionStatus: "DISPATCHED" }
                : rec
            ),
          };
        }
        return u;
      }),
      notifications: [...(prev.notifications || []), ...newNotifications],
    }));
    alert("Medication dispatched.");
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InventoryItem = {
      id: `inv-${Math.random().toString(36).substr(2, 9)}`,
      name: newItem.name,
      category: newItem.category as any,
      stock: Number(newItem.stock),
      unit: newItem.unit,
      minLevel: Number(newItem.minLevel),
    };

    setDb((prev) => ({
      ...prev,
      inventory: [...(prev.inventory || []), item],
    }));
    setIsAddingItem(false);
    setNewItem({
      name: "",
      category: "MEDICINE",
      stock: 0,
      unit: "",
      minLevel: 10,
    });
  };

  const updateStock = (id: string, amount: number) => {
    setDb((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item: InventoryItem) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + amount) }
          : item
      ),
    }));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in">
      <div className="flex gap-4 border-b border-slate-200 pb-4">
        <button
          onClick={() => setActiveView("fulfillment")}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "fulfillment"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200"
          }`}
        >
          Pharmacy Queue
        </button>
        <button
          onClick={() => setActiveView("inventory")}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "inventory"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200"
          }`}
        >
          Stock Management
        </button>
        <button
          onClick={() => setActiveView("chat")}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
            activeView === "chat"
              ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
              : "bg-white text-slate-400 border border-slate-200"
          }`}
        >
          Inquiry Chat
        </button>
      </div>

      {activeView === "fulfillment" && (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-10 py-6 bg-slate-50 border-b flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
              Active Prescriptions
            </h3>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b">
                <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Patient
                </th>
                <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Rx Details
                </th>
                <th className="px-10 py-5 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {prescriptions.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-10 py-20 text-center text-[10px] font-black text-slate-400 uppercase"
                  >
                    No pending prescriptions
                  </td>
                </tr>
              ) : (
                prescriptions.map((p: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-10 py-6">
                      <p className="font-black text-slate-800 text-sm uppercase">
                        {p.patientName}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Doctor: {p.doctorName}
                      </p>
                    </td>
                    <td className="px-10 py-6">
                      <div className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg inline-block">
                        <p className="font-bold text-xs text-indigo-700">
                          {p.prescription}
                        </p>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-right">
                      {!p.prescriptionStatus ||
                      p.prescriptionStatus === "PENDING" ? (
                        <button
                          onClick={() =>
                            handleDispatch(p.patientId, p.id, p.doctorName)
                          }
                          className="px-6 py-2.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                        >
                          Dispatch
                        </button>
                      ) : (
                        <span className="text-[10px] font-black uppercase text-emerald-500">
                          {p.prescriptionStatus}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeView === "inventory" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
              <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">
                Total SKU Items
              </h4>
              <p className="text-3xl font-black">{inventory.length}</p>
            </div>
            <div
              className={`p-8 rounded-[2rem] text-white transition-all ${
                shortages.length > 0
                  ? "bg-rose-600 shadow-2xl shadow-rose-200"
                  : "bg-emerald-600"
              }`}
            >
              <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">
                Inventory Shortages
              </h4>
              <p className="text-3xl font-black">{shortages.length} Items</p>
            </div>
            <button
              onClick={() => setIsAddingItem(true)}
              className="bg-white border-2 border-dashed border-slate-200 p-8 rounded-[2rem] text-slate-400 hover:border-indigo-600 hover:text-indigo-600 transition-all group"
            >
              <h4 className="text-[10px] font-black uppercase tracking-widest mb-2">
                + Add Medicine
              </h4>
              <p className="text-xs font-bold text-slate-300 group-hover:text-indigo-400">
                Restock Clinical Vault
              </p>
            </button>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-6 bg-slate-50 border-b flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Medical Supply Ledger
              </h3>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  <span className="text-[9px] font-black text-slate-400 uppercase">
                    Critical Low
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[9px] font-black text-slate-400 uppercase">
                    Optimum
                  </span>
                </div>
              </div>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b">
                  <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    Item Specification
                  </th>
                  <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    Category
                  </th>
                  <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">
                    Remaining Stock
                  </th>
                  <th className="px-10 py-5 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    Inventory Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {inventory.map((item: InventoryItem) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      item.stock <= item.minLevel ? "bg-rose-50/30" : ""
                    }`}
                  >
                    <td className="px-10 py-6">
                      <p className="font-black text-slate-800 text-sm uppercase">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        MIN REQ: {item.minLevel} {item.unit}
                      </p>
                    </td>
                    <td className="px-10 py-6">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-slate-200">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-10 py-6 text-center">
                      <div className="flex flex-col items-center">
                        <p
                          className={`text-lg font-black ${
                            item.stock <= item.minLevel
                              ? "text-rose-600"
                              : "text-slate-800"
                          }`}
                        >
                          {item.stock}
                        </p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          {item.unit}
                        </p>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-right space-x-2">
                      <button
                        onClick={() => updateStock(item.id, 50)}
                        className="px-4 py-2 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase rounded-xl hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        +50
                      </button>
                      <button
                        onClick={() => updateStock(item.id, -10)}
                        className="px-4 py-2 bg-slate-100 text-slate-700 text-[10px] font-black uppercase rounded-xl hover:bg-slate-900 hover:text-white transition-all"
                      >
                        -10
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeView === "chat" && (
        <div className="h-[700px] bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
          <Chat currentUser={currentUser} db={db} setDb={setDb} />
        </div>
      )}

      {/* Add Item Modal */}
      {isAddingItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-10 relative animate-in zoom-in-95">
            <button
              onClick={() => setIsAddingItem(false)}
              className="absolute top-8 right-8 text-slate-400 hover:text-slate-800 font-black text-xl"
            >
              ✕
            </button>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-8">
              Stock Entry Node
            </h2>
            <form onSubmit={handleAddItem} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                  Medicine/Item Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  placeholder="EX: Insulin Glargine"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Category
                  </label>
                  <select
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-[10px] uppercase tracking-widest outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={newItem.category}
                    onChange={(e) =>
                      setNewItem({ ...newItem, category: e.target.value })
                    }
                  >
                    <option value="MEDICINE">Medicine</option>
                    <option value="SUPPLY">Supply</option>
                    <option value="EQUIPMENT">Equipment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={newItem.stock}
                    onChange={(e) =>
                      setNewItem({ ...newItem, stock: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Unit (Tablets/Vials)
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    placeholder="EX: Tablets"
                    value={newItem.unit}
                    onChange={(e) =>
                      setNewItem({ ...newItem, unit: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Low Stock Alert Level
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={newItem.minLevel}
                    onChange={(e) =>
                      setNewItem({
                        ...newItem,
                        minLevel: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
              >
                Finalize Stock Addition
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicalDashboard;
