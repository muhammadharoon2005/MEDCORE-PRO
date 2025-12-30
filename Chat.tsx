import React, { useState, useEffect, useRef } from "react";
import { User, UserRole, Message, AppNotification } from "../types";

interface ChatProps {
  currentUser: User;
  db: any;
  setDb: (updater: (db: any) => any) => void;
}

const Chat: React.FC<ChatProps> = ({ currentUser, db, setDb }) => {
  const [inputText, setInputText] = useState("");
  const [selectedRecipientId, setSelectedRecipientId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Default retention policy if not set
  const currentRetentionPolicy =
    currentUser.chatSettings?.retentionPolicy || "NEVER";

  const isPatient = currentUser.role === UserRole.PATIENT;
  const chatRecipients = db.users.filter((u: User) => {
    if (u.id === currentUser.id) return false;
    if (u.role === UserRole.ADMIN) return false;

    const matchesSearch = u.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (isPatient) {
      return [
        UserRole.DOCTOR,
        UserRole.NURSE,
        UserRole.CLINICAL,
        UserRole.ACCOUNTANT,
      ].includes(u.role);
    } else {
      return u.role === UserRole.PATIENT;
    }
  });

  // Cleanup logic for disappearing messages
  useEffect(() => {
    const cleanupMessages = () => {
      const now = new Date();
      setDb((prev) => {
        const filteredMessages = (prev.messages || []).filter((m: Message) => {
          // Rule 1: Delete if retention is 24_HOURS and it's older than 24h
          if (m.retentionPolicy === "24_HOURS") {
            const ageInHours =
              (now.getTime() - new Date(m.createdAt).getTime()) /
              (1000 * 60 * 60);
            if (ageInHours >= 24) return false;
          }
          // Rule 2: Delete if retention is AFTER_SEEN and it's been seen by the receiver
          if (
            m.retentionPolicy === "AFTER_SEEN" &&
            m.isSeen &&
            m.receiverId === currentUser.id
          ) {
            return false;
          }
          return true;
        });

        if (filteredMessages.length !== (prev.messages || []).length) {
          return { ...prev, messages: filteredMessages };
        }
        return prev;
      });
    };

    const interval = setInterval(cleanupMessages, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, []);

  const relevantMessages = (db.messages || []).filter(
    (m: Message) =>
      (m.senderId === currentUser.id && m.receiverId === selectedRecipientId) ||
      (m.senderId === selectedRecipientId && m.receiverId === currentUser.id)
  );

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Sync "Seen" status and notifications when opening a chat
  useEffect(() => {
    if (selectedRecipientId) {
      setDb((prev) => {
        let changed = false;

        // 1. Mark incoming messages as seen
        const updatedMessages = prev.messages.map((m: Message) => {
          if (
            m.senderId === selectedRecipientId &&
            m.receiverId === currentUser.id &&
            !m.isSeen
          ) {
            changed = true;
            return { ...m, isSeen: true };
          }
          return m;
        });

        // 2. Clear notifications for this contact
        const updatedNotifications = (prev.notifications || []).map(
          (n: AppNotification) => {
            if (
              n.userId === currentUser.id &&
              n.type === "MESSAGE" &&
              n.data?.senderId === selectedRecipientId
            ) {
              changed = true;
              return { ...n, isRead: true };
            }
            return n;
          }
        );

        if (changed) {
          return {
            ...prev,
            messages: updatedMessages,
            notifications: updatedNotifications,
          };
        }
        return prev;
      });

      // Delay scroll to ensure DOM has rendered messages
      setTimeout(scrollToBottom, 100);
    }
  }, [selectedRecipientId, db.messages.length]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedRecipientId) return;

    const now = new Date();
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      receiverId: selectedRecipientId,
      text: inputText,
      timestamp: now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      createdAt: now.toISOString(),
      isSeen: false,
      retentionPolicy: currentRetentionPolicy,
    };

    const newNotification: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      userId: selectedRecipientId,
      title: "New Secure Message",
      message: `${currentUser.name}: ${inputText.substring(0, 30)}${
        inputText.length > 30 ? "..." : ""
      }`,
      type: "MESSAGE",
      isRead: false,
      timestamp: now.toISOString(),
      data: { senderId: currentUser.id },
    };

    setDb((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), newMessage],
      notifications: [...(prev.notifications || []), newNotification],
    }));
    setInputText("");
    setTimeout(scrollToBottom, 50);
  };

  const updateRetentionPolicy = (
    policy: "NEVER" | "24_HOURS" | "AFTER_SEEN"
  ) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u: User) =>
        u.id === currentUser.id
          ? {
              ...u,
              chatSettings: { ...u.chatSettings, retentionPolicy: policy },
            }
          : u
      ),
    }));
    setShowSettings(false);
  };

  return (
    <div className="flex h-full bg-white overflow-hidden">
      {/* Sidebar Recipients */}
      <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50/30">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.2em]">
              Contact Directory
            </h3>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-8 h-8 flex items-center justify-center hover:bg-slate-200 rounded-xl transition-all"
              title="Privacy Settings"
            >
              ⚙️
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search contacts..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30">
              🔍
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chatRecipients.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
              No contacts established
            </div>
          ) : (
            chatRecipients.map((recipient: User) => {
              const unreadForThisContact = (db.notifications || []).filter(
                (n: AppNotification) =>
                  n.userId === currentUser.id &&
                  !n.isRead &&
                  n.data?.senderId === recipient.id
              ).length;

              const lastMsg = (db.messages || [])
                .filter(
                  (m: Message) =>
                    (m.senderId === currentUser.id &&
                      m.receiverId === recipient.id) ||
                    (m.senderId === recipient.id &&
                      m.receiverId === currentUser.id)
                )
                .slice(-1)[0];

              return (
                <button
                  key={recipient.id}
                  onClick={() => setSelectedRecipientId(recipient.id)}
                  className={`w-full text-left p-5 hover:bg-white transition-all flex items-center gap-4 relative group border-b border-slate-100 ${
                    selectedRecipientId === recipient.id
                      ? "bg-white border-r-4 border-indigo-600 shadow-sm"
                      : ""
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-2xl flex items-center justify-center font-black text-lg shadow-lg group-hover:scale-105 transition-transform">
                    {recipient.name.charAt(0)}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-black text-slate-800 truncate uppercase tracking-tighter">
                        {recipient.name}
                      </p>
                      {lastMsg && (
                        <span className="text-[8px] text-slate-400 font-bold">
                          {lastMsg.timestamp}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black truncate">
                        {lastMsg ? lastMsg.text : recipient.role}
                      </p>
                      {unreadForThisContact > 0 && (
                        <div className="bg-indigo-600 text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white ml-2 flex-shrink-0">
                          {unreadForThisContact}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedRecipientId ? (
          <>
            <div className="p-5 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-sm">
                  {db.users
                    .find((u: any) => u.id === selectedRecipientId)
                    ?.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-sm uppercase">
                    {
                      db.users.find((u: any) => u.id === selectedRecipientId)
                        ?.name
                    }
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">
                      Secure Session Live
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Privacy Protocol
                  </span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      currentRetentionPolicy === "NEVER"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-indigo-100 text-indigo-600"
                    }`}
                  >
                    {currentRetentionPolicy.replace("_", " ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 p-8 overflow-y-auto space-y-6 bg-slate-50/50 relative custom-scrollbar">
              {relevantMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                    💬
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest">
                    Encrypted Log Established
                  </p>
                </div>
              ) : (
                relevantMessages.map((msg: Message) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.senderId === currentUser.id
                        ? "justify-end"
                        : "justify-start"
                    } animate-in slide-in-from-bottom-2`}
                  >
                    <div className={`max-w-[75%] relative group`}>
                      <div
                        className={`p-4 rounded-[1.5rem] shadow-sm transition-all ${
                          msg.senderId === currentUser.id
                            ? "bg-indigo-600 text-white rounded-tr-none"
                            : "bg-white text-slate-800 rounded-tl-none border border-slate-200"
                        }`}
                      >
                        <p className="text-sm leading-relaxed font-medium">
                          {msg.text}
                        </p>
                        <div
                          className={`flex items-center justify-end gap-1.5 mt-2 opacity-60`}
                        >
                          <p className="text-[8px] font-black uppercase tracking-tighter">
                            {msg.timestamp}
                          </p>
                          {msg.senderId === currentUser.id && (
                            <span
                              className={`text-[10px] font-bold ${
                                msg.isSeen ? "text-sky-300" : ""
                              }`}
                            >
                              {msg.isSeen ? "✓✓" : "✓"}
                            </span>
                          )}
                        </div>
                      </div>
                      {msg.retentionPolicy !== "NEVER" && (
                        <div className="absolute -top-3 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[8px] font-black bg-slate-800 text-white px-2 py-0.5 rounded-full uppercase tracking-widest">
                            Expires:{" "}
                            {msg.retentionPolicy === "24_HOURS"
                              ? "24h"
                              : "After Read"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-6 bg-white border-t border-slate-200">
              <form
                onSubmit={handleSendMessage}
                className="flex gap-4 items-center"
              >
                <input
                  type="text"
                  placeholder="Type secure message..."
                  className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-sm font-medium transition-all"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && !e.shiftKey && handleSendMessage(e)
                  }
                />
                <button className="w-14 h-14 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-90 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 rotate-45"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-12 text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-8 border border-slate-100 transform rotate-6">
              <span className="text-4xl -rotate-6">🗨️</span>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tighter">
              Unified Communication Interface
            </h3>
            <p className="max-w-xs text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-loose">
              Select a clinical peer or patient from the left directory to
              initialize a zero-latency encrypted transmission.
            </p>
          </div>
        )}
      </div>

      {/* Privacy Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 relative animate-in zoom-in-95">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-8 right-8 w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-400 hover:text-slate-800 rounded-full font-black"
            >
              ✕
            </button>
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">
              Message Disappearance
            </h3>
            <p className="text-xs font-medium text-slate-400 mb-8">
              Set the automated purge protocol for your outgoing transmissions.
            </p>

            <div className="space-y-4">
              <PolicyOption
                label="Persistent Logs"
                desc="Messages remain indefinitely in the clinical ledger."
                active={currentRetentionPolicy === "NEVER"}
                onClick={() => updateRetentionPolicy("NEVER")}
              />
              <PolicyOption
                label="24-Hour Purge"
                desc="System automatically deletes message after one cycle."
                active={currentRetentionPolicy === "24_HOURS"}
                onClick={() => updateRetentionPolicy("24_HOURS")}
              />
              <PolicyOption
                label="Instant Self-Destruct"
                desc="Message is purged as soon as the recipient reads it."
                active={currentRetentionPolicy === "AFTER_SEEN"}
                onClick={() => updateRetentionPolicy("AFTER_SEEN")}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PolicyOption = ({ label, desc, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full p-6 rounded-3xl border-2 text-left transition-all group ${
      active
        ? "border-indigo-600 bg-indigo-50/50"
        : "border-slate-100 hover:border-slate-300"
    }`}
  >
    <div className="flex justify-between items-center mb-1">
      <span
        className={`font-black text-sm uppercase ${
          active ? "text-indigo-600" : "text-slate-800"
        }`}
      >
        {label}
      </span>
      {active && <div className="w-2 h-2 rounded-full bg-indigo-600"></div>}
    </div>
    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest group-hover:text-slate-500 transition-colors">
      {desc}
    </p>
  </button>
);

export default Chat;
