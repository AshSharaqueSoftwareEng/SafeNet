import React from "react";
import { Shield } from "lucide-react";

const LINKS = {
  Product:   ["Features", "Browser Extension", "AI Assistant"],
  Company:   ["About", "Blog", "Careers", "Press"],
  Resources: ["Documentation", "API Reference", "Status", "Security"],
  Legal:     ["Privacy", "Terms", "Cookies", "Compliance"],
};

export default function Footer() {
  return (
    <footer className="bg-[#0d0523] border-t border-white/6 pt-16 pb-8 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-900/60">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-[17px] font-bold bg-linear-to-r from-violet-300 to-fuchsia-300 text-transparent bg-clip-text">
                SafeNet
              </span>
            </div>
            <p className="text-[13px] text-white/30 leading-relaxed">
              Empowering organizations with cybersecurity education and real-time browser protection.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, items]) => (
            <div key={group}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/30 mb-4">{group}</h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-[13px] text-white/40 hover:text-white transition-colors duration-150">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/6 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-white/20">
            &copy; {new Date().getFullYear()} SafeNet. All rights reserved.
          </p>
          <p className="text-[12px] text-white/20">
            Empowering cybersecurity awareness worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
