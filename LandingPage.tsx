import React, { useState, useEffect } from "react";
import { getDB, saveDB } from "../store";
import { ContactInquiry } from "../types";

interface LandingPageProps {
  onEnterPortal: () => void;
}

interface Service {
  id: string;
  title: string;
  short: string;
  details: string;
  icon: string;
  fullDescription: string;
  availability: string;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterPortal }) => {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [activeService, setActiveService] = useState<Service | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Save to DB
    const db = getDB();
    const newInquiry: ContactInquiry = {
      id: Math.random().toString(36).substr(2, 9),
      name: contactForm.name,
      email: contactForm.email,
      message: contactForm.message,
      timestamp: new Date().toISOString(),
    };

    db.inquiries = [...(db.inquiries || []), newInquiry];
    saveDB(db);

    alert(
      `Transmission Received. Thank you ${contactForm.name}! Muhammad Haroon will contact you at ${contactForm.email} shortly. For immediate assistance, call 03018961144.`
    );
    setContactForm({ name: "", email: "", message: "" });
  };

  const services: Service[] = [
    {
      id: "diagnostics",
      title: "Digital Diagnostics",
      short: "State of the art imaging and laboratory systems.",
      details:
        "Our facility is equipped with AI-driven imaging (MRI, CT, X-Ray) that provides instant results.",
      icon: "🔬",
      availability: "24/7 Clinical Hours",
      fullDescription:
        "MedCore Pro uses a distributed diagnostic network. Our AI-assisted radiologists analyze scans in real-time, delivering reports directly to your mobile device.",
    },
    {
      id: "telemedicine",
      title: "Telemedicine Suite",
      short: "Connect with top specialists globally.",
      details:
        "Bridging the gap between home and hospital. Patients can access secure video consultations.",
      icon: "📱",
      availability: "By Appointment & Emergency",
      fullDescription:
        "Our encrypted Telemedicine Suite allows for virtual physical exams through integrated wearable data. Patients can consult with board-certified specialists without leaving their residence.",
    },
    {
      id: "pharmacy",
      title: "Smart Pharmacy",
      short: "Automated prescription fulfillment.",
      details:
        "No more waiting in lines. Our smart pharmacy system syncs directly with your doctor's orders.",
      icon: "💊",
      availability: "9:00 AM - 10:00 PM Daily",
      fullDescription:
        "The Smart Pharmacy module eliminates medication errors through automated dispensing units. Once a doctor signs an electronic prescription, our system notifies you when the pickup is ready.",
    },
    {
      id: "cardiology",
      title: "Advanced Cardiology",
      short: "Comprehensive heart health monitoring.",
      details:
        "Specialized care for heart conditions using the latest non-invasive monitoring technology.",
      icon: "🫀",
      availability: "Specialist Hours",
      fullDescription:
        "Our Cardiac Center features zero-latency ECG monitoring and 4D echocardiography. We provide long-term heart health tracking through the MedCore app.",
    },
    {
      id: "pediatrics",
      title: "Pediatric Excellence",
      short: "Dedicated care for the younger generation.",
      details:
        "Our pediatric wing is designed to be child-friendly while maintaining medical standards.",
      icon: "👶",
      availability: "Full Clinical Coverage",
      fullDescription:
        "MedCore Pediatrics focuses on neuro-developmental tracking and childhood immunity. We provide a digital immunization ledger and specialized pediatric emergency response.",
    },
    {
      id: "emergency",
      title: "24/7 Emergency Care",
      short: "Rapid response for critical situations.",
      details:
        "Our emergency department is always ready with integrated trauma protocols.",
      icon: "🚨",
      availability: "Immediate / Always Open",
      fullDescription:
        "Our Level 1 Trauma integration ensures that ambulance teams can relay patient vitals to the OR before arrival. Immediate blood-bank access and instant diagnostic prioritization.",
    },
  ];

  useEffect(() => {
    if (activeService) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [activeService]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 scroll-smooth">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <span className="text-white font-black text-xl">+</span>
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900 uppercase">
              MedCore <span className="text-indigo-600">Pro</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection("services")}
              className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]"
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection("about")}
              className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]"
            >
              Our Staff
            </button>
            <button
              onClick={() => scrollToSection("hospitals")}
              className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]"
            >
              For Hospitals
            </button>
            <button
              onClick={() => scrollToSection("contact")}
              className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]"
            >
              Contact
            </button>
            <button
              onClick={onEnterPortal}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all transform hover:scale-105 active:scale-95"
            >
              Portal Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-48 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-2/3 h-full bg-indigo-50/40 -z-10 skew-x-[-15deg] transform translate-x-1/4"></div>
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-10">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white border border-indigo-100 text-indigo-700 rounded-full shadow-sm">
              <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                Scalable Multi-Hospital OS
              </span>
            </div>
            <h1 className="text-6xl lg:text-8xl font-black text-slate-900 leading-[0.95] tracking-tighter">
              Precision <span className="text-indigo-600">Healthcare</span> for
              Everyone.
            </h1>
            <p className="text-xl text-slate-500 max-w-lg leading-relaxed font-medium">
              A unified management ecosystem designed for patients, clinical
              staff, and modern hospitals worldwide.
            </p>
            <div className="flex flex-wrap gap-5 pt-4">
              <button
                onClick={onEnterPortal}
                className="px-12 py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl shadow-indigo-300/40 hover:bg-indigo-700 transition-all hover:translate-y-[-4px]"
              >
                Launch App
              </button>
              <button
                onClick={() => scrollToSection("services")}
                className="px-12 py-6 bg-white border-2 border-slate-100 text-slate-900 rounded-[2rem] flex items-center justify-center font-black text-xs uppercase tracking-[0.3em] hover:border-indigo-600 transition-all"
              >
                Explore Services
              </button>
            </div>
          </div>
          <div className="relative group">
            <div className="w-full aspect-square bg-slate-100 rounded-[4rem] overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)]">
              <img
                src="https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2070&auto=format&fit=crop"
                alt="Modern Medical Hub"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-40 px-6 bg-slate-50 scroll-mt-24">
        <div className="max-w-7xl mx-auto text-center mb-24">
          <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.5em] mb-4">
            Clinical Capabilities
          </h4>
          <h2 className="text-4xl lg:text-6xl font-black text-slate-900 leading-none tracking-tighter">
            Specialized Care Departments
          </h2>
        </div>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-10 bg-white border border-slate-200 rounded-[3rem] shadow-xl shadow-slate-200/20 hover:border-indigo-600 transition-all group flex flex-col"
            >
              <div className="text-4xl mb-8 transform group-hover:scale-125 transition-transform duration-300">
                {service.icon}
              </div>
              <h4 className="text-2xl font-black text-slate-900 mb-2">
                {service.title}
              </h4>
              <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest mb-4">
                {service.availability}
              </p>
              <p className="text-slate-500 font-medium leading-relaxed mb-8 flex-1">
                {service.short}
              </p>
              <button
                onClick={() => setActiveService(service)}
                className="w-full py-4 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all"
              >
                Full Details
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Service Detail Modal */}
      {activeService && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden relative p-12">
            <button
              onClick={() => setActiveService(null)}
              className="absolute top-8 right-8 text-2xl font-black"
            >
              ✕
            </button>
            <div className="text-6xl mb-8">{activeService.icon}</div>
            <h2 className="text-4xl font-black text-slate-900 mb-2 uppercase tracking-tight">
              {activeService.title}
            </h2>
            <p className="text-indigo-600 font-black text-xs uppercase tracking-widest mb-8">
              {activeService.availability}
            </p>
            <p className="text-lg text-slate-700 font-medium leading-relaxed mb-8">
              {activeService.fullDescription}
            </p>
            <button
              onClick={onEnterPortal}
              className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-indigo-700 transition-all"
            >
              Access Department Portal
            </button>
          </div>
        </div>
      )}

      {/* For Hospitals (B2B) Section */}
      <section
        id="hospitals"
        className="py-40 px-6 bg-slate-900 text-white relative scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-4">
              Enterprise Distribution
            </h4>
            <h2 className="text-4xl lg:text-7xl font-black mb-8 leading-[0.9] tracking-tighter">
              Multi-Hospital Operating Ecosystem.
            </h2>
            <p className="text-xl text-slate-400 mb-12 font-medium leading-relaxed">
              License MedCore Pro for your facility. Managed by Muhammad Haroon.
            </p>
            <div className="space-y-6 mb-12">
              <div className="flex items-center gap-4">
                <span className="text-indigo-400 text-xl font-bold">✓</span>
                <p className="text-slate-400 font-medium">
                  Cloud Scalability for any size.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-indigo-400 text-xl font-bold">✓</span>
                <p className="text-slate-400 font-medium">
                  Inter-Hospital Referral Network.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => scrollToSection("contact")}
                className="px-10 py-5 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all"
              >
                Contact B2B Sales
              </button>
            </div>
          </div>
          <div className="bg-slate-800 p-8 rounded-[4rem] border border-white/5 shadow-2xl">
            <h4 className="text-xl font-black uppercase mb-4">Network Lead</h4>
            <p className="text-indigo-400 font-bold mb-1 uppercase tracking-widest">
              MUHAMMAD HAROON
            </p>
            <p className="text-slate-500 text-sm">233504@students.au.edu.pk</p>
            <p className="text-slate-500 text-sm">03018961144</p>
            <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed italic">
                "For licensing information and enterprise-grade deployment,
                reach out via the provided channels."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-40 px-6 scroll-mt-24">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl lg:text-6xl font-black mb-12 uppercase tracking-tighter">
            Clinical Leadership
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="p-8 bg-slate-50 rounded-3xl group hover:bg-indigo-600 transition-all">
              <img
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2070&auto=format&fit=crop"
                className="w-24 h-24 rounded-full mx-auto mb-6 object-cover border-4 border-white group-hover:border-indigo-400"
              />
              <h4 className="font-black text-xl group-hover:text-white uppercase tracking-tight">
                MUHAMMAD HAROON
              </h4>
              <p className="text-indigo-600 font-bold text-xs uppercase mb-4 group-hover:text-indigo-200 tracking-widest">
                Chief Medical Officer
              </p>
            </div>
            <div className="p-8 bg-slate-50 rounded-3xl group hover:bg-indigo-600 transition-all">
              <img
                src="https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=2070&auto=format&fit=crop"
                className="w-24 h-24 rounded-full mx-auto mb-6 object-cover border-4 border-white group-hover:border-indigo-400"
              />
              <h4 className="font-black text-xl group-hover:text-white uppercase tracking-tight">
                MARYAM ALLAHDITTA
              </h4>
              <p className="text-indigo-600 font-bold text-xs uppercase mb-4 group-hover:text-indigo-200 tracking-widest">
                Head of Surgery
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-40 px-6 bg-slate-50 scroll-mt-24">
        <div className="max-w-4xl mx-auto bg-slate-900 rounded-[4rem] p-12 lg:p-24 text-white relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4 uppercase tracking-tighter">
              Get in Touch
            </h2>
            <p className="text-slate-400 font-medium">
              Muhammad Haroon: 233504@students.au.edu.pk • 03018961144
            </p>
          </div>
          <form onSubmit={handleContactSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input
                type="text"
                required
                placeholder="Full Name"
                className="bg-slate-950 p-6 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm({ ...contactForm, name: e.target.value })
                }
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="bg-slate-950 p-6 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm({ ...contactForm, email: e.target.value })
                }
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Inquiry Details"
              className="w-full bg-slate-950 p-6 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              value={contactForm.message}
              onChange={(e) =>
                setContactForm({ ...contactForm, message: e.target.value })
              }
            ></textarea>
            <button
              type="submit"
              className="w-full py-6 bg-indigo-600 rounded-2xl font-black uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-900/40"
            >
              Send Secure Inquiry
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-16 px-6 border-t text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">
            © 2024 MedCore Pro OS • Muhammad Haroon Network
          </p>
          <div className="flex gap-6">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
              Support: 03018961144
            </span>
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
              Email: 233504@students.au.edu.pk
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
