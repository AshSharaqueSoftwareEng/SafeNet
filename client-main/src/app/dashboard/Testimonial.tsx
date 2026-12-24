import React from "react";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote: "Knowledge is your best defense. SafeNet transformed our security culture from reactive to proactive.",
    name: "Sarah Johnson",
    role: "CISO",
    company: "TechCorp",
    initials: "SJ",
    gradient: "from-violet-500 to-fuchsia-600",
  },
  {
    quote: "Our team's phishing click rate dropped by 78% in just three months after adopting SafeNet's training.",
    name: "Marcus Lee",
    role: "Head of IT Security",
    company: "FinEdge",
    initials: "ML",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    quote: "The AI assistant is remarkable — it explains complex threats in plain language anyone can understand.",
    name: "Priya Nair",
    role: "Security Director",
    company: "HealthPlus",
    initials: "PN",
    gradient: "from-emerald-500 to-teal-600",
  },
];

export default function Testimonial() {
  return (
    <section className="py-24 px-4 bg-[#0d0523] relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-violet-500/20 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto relative z-10">
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-violet-400 mb-3">Testimonials</p>
          <h2 className="text-4xl font-bold text-white">
            Trusted by Security{" "}
            <span className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Leaders
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {TESTIMONIALS.map(({ quote, name, role, company, initials, gradient }) => (
            <div
              key={name}
              className="bg-white/3 border border-white/7 rounded-2xl p-6 flex flex-col gap-5 hover:bg-white/5 hover:border-white/12 transition-all duration-200"
            >
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-[14px] text-white/55 leading-relaxed flex-1">
                &ldquo;{quote}&rdquo;
              </p>

              <div className="flex items-center gap-3 pt-4 border-t border-white/6">
                <div className={`w-9 h-9 rounded-full bg-linear-to-br ${gradient} flex items-center justify-center text-[12px] font-bold text-white shrink-0`}>
                  {initials}
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white">{name}</p>
                  <p className="text-[11px] text-white/35">{role} · {company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
