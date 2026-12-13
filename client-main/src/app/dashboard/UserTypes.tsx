import React from "react";
import { Building2, User, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ORG_FEATURES = [
  "Create and manage custom blogs and quizzes",
  "Register and track student progress",
  "Level-based learning programs",
  "Comprehensive analytics and reporting",
];

const IND_FEATURES = [
  "Access public blogs and learning materials",
  "Contribute your own cybersecurity content",
  "AI-powered learning assistance",
  "Browser extension for daily tips",
];

export default function UserTypes() {
  return (
    <section className="py-24 px-4 bg-[#1a093b] relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-violet-500/30 to-transparent" />

      <div className="container mx-auto">
        <div className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-violet-400 mb-3">Plans</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Built for Every{" "}
            <span className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Security Journey
            </span>
          </h2>
          <p className="text-[16px] text-white/40">Flexible solutions that scale with your needs</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Organizations card */}
          <div className="relative rounded-2xl border border-violet-500/25 bg-violet-500/5 p-8 flex flex-col overflow-hidden group hover:border-violet-500/40 transition-all duration-200">
            <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />

            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-6 shadow-lg shadow-violet-900/50 relative">
              <Building2 className="h-7 w-7 text-white" />
            </div>

            <h3 className="text-[22px] font-bold text-white mb-1">For Organizations</h3>
            <p className="text-[14px] text-white/40 mb-7">Comprehensive training programs for your entire team</p>

            <ul className="space-y-3 mb-8 flex-1">
              {ORG_FEATURES.map((text) => (
                <li key={text} className="flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-violet-400 mt-0.5 shrink-0" />
                  <span className="text-[14px] text-white/60">{text}</span>
                </li>
              ))}
            </ul>

            <Button className="w-full bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 font-semibold h-11 shadow-lg shadow-violet-900/40 transition-all duration-200">
              Start Free
            </Button>
          </div>

          {/* Individuals card */}
          <div className="relative rounded-2xl border border-white/8 bg-white/3 p-8 flex flex-col overflow-hidden group hover:border-white/15 hover:bg-white/5 transition-all duration-200">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/8 rounded-full blur-2xl pointer-events-none" />

            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-indigo-600 to-violet-700 flex items-center justify-center mb-6 shadow-lg shadow-indigo-900/50 relative">
              <User className="h-7 w-7 text-white" />
            </div>

            <h3 className="text-[22px] font-bold text-white mb-1">For Individuals</h3>
            <p className="text-[14px] text-white/40 mb-7">Personal cybersecurity learning journey</p>

            <ul className="space-y-3 mb-8 flex-1">
              {IND_FEATURES.map((text) => (
                <li key={text} className="flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                  <span className="text-[14px] text-white/60">{text}</span>
                </li>
              ))}
            </ul>

            <Button
              variant="outline"
              className="w-full border-white/12 text-white/70 hover:text-white hover:bg-white/8 bg-transparent font-semibold h-11 transition-all duration-200"
            >
              Start Learning Free
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
