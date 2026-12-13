import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Cat() {
  return (
    <section className="py-24 px-4 relative overflow-hidden bg-[#0d0a1f]">
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-violet-500/30 to-transparent" />

      {/* Glow blobs */}
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto text-center relative z-10 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1.5 mb-8">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span className="text-[11px] font-bold text-violet-300 tracking-wide">Start for free — no credit card</span>
        </div>

        <h2 className="text-4xl md:text-6xl font-bold text-white mb-5 leading-tight">
          Ready to Strengthen Your{" "}
          <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            Cyber Defense?
          </span>
        </h2>

        <p className="text-[17px] text-white/40 mb-10 leading-relaxed">
          Join thousands of organizations that trust SafeNet for cybersecurity education and real-time protection.
        </p>
{/* 
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            size="lg"
            className="bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 font-semibold h-12 px-8 text-[15px] shadow-xl shadow-violet-900/50 transition-all duration-200 group"
          >
            Start Free Trial
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/10 text-white/60 hover:text-white hover:bg-white/5 bg-transparent font-semibold h-12 px-8 text-[15px] transition-all duration-200"
          >
            Schedule Demo
          </Button>
        </div> */}

        {/* Trust row */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-[12px] text-white/25 font-medium">
          {["No credit card required", "Cancel anytime", "SOC 2 compliant", "GDPR ready"].map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-violet-500 inline-block" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
