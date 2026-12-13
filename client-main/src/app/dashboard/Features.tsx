import React from "react";
import { BookOpen, Brain, CheckCircle, Globe } from "lucide-react";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Interactive Blogs",
    desc: "Stay current with curated cybersecurity articles, threat breakdowns, and best-practice guides written by experts.",
    gradient: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/20",
  },
  {
    icon: CheckCircle,
    title: "Smart Questionnaires",
    desc: "Adaptive quizzes that test real-world knowledge and track team-wide progress with detailed scoring insights.",
    gradient: "from-fuchsia-500 to-pink-600",
    glow: "shadow-fuchsia-500/20",
  },
  {
    icon: Globe,
    title: "Browser Extension",
    desc: "Six-engine real-time threat detection that silently guards every site your team visits — zero configuration needed.",
    gradient: "from-blue-500 to-indigo-600",
    glow: "shadow-blue-500/20",
  },
  {
    icon: Brain,
    title: "AI Assistant",
    desc: "An always-on AI tutor that answers security questions, explains concepts, and guides learners at their own pace.",
    gradient: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-500/20",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[#0d0a1f] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(124,58,237,0.03)_1px,transparent_1px)] bg-size-[48px_48px] pointer-events-none" />

      <div className="container mx-auto relative z-10">
        {/* Heading */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-violet-400 mb-3">Platform</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Complete Cybersecurity{" "}
            <span className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Learning Platform
            </span>
          </h2>
          <p className="text-[16px] text-white/40 leading-relaxed">
            Everything your organization needs to build a security-conscious culture — in one place.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, gradient, glow }) => (
            <div
              key={title}
              className="group relative bg-white/3 border border-white/7 rounded-2xl p-6 hover:bg-white/5 hover:border-white/12 transition-all duration-200 overflow-hidden"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-br from-violet-600/5 to-transparent pointer-events-none rounded-2xl" />

              <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${gradient} flex items-center justify-center mb-5 shadow-lg ${glow}`}>
                <Icon className="h-6 w-6 text-white" />
              </div>

              <h3 className="text-[15px] font-bold text-white mb-2">{title}</h3>
              <p className="text-[13px] text-white/40 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
