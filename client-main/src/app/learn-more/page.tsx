"use client";
import React from "react";
import Link from "next/link";
import {
  ChevronLeft, Book, Target, Users, Zap, Shield, TrendingUp,
  ArrowRight, Lock, Eye, Cpu, Layers, Gauge,
} from "lucide-react";

export default function LearnMorePage() {
  return (
    <div className="min-h-screen bg-[#0d0523]">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(124,58,237,0.04)_1px,transparent_1px)] bg-size-[48px_48px] pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto max-w-4xl relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-violet-300 hover:text-violet-200 transition-colors mb-6 font-medium text-[14px]">
            <ChevronLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Learn About SafeNet's{" "}
            <span className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Cybersecurity Platform
            </span>
          </h1>

          <p className="text-[18px] text-white/60 leading-relaxed max-w-2xl mb-8">
            Discover how SafeNet empowers organizations and individuals with comprehensive cybersecurity training, real-time threat detection, and AI-powered learning solutions.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 relative">
        <div className="container mx-auto max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
            Core Features & Benefits
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Feature 1 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Book className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Comprehensive Training</h3>
              <p className="text-white/60 leading-relaxed">
                Access curated courses covering all aspects of cybersecurity, from beginner fundamentals to advanced threat analysis and incident response.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Real-Time Protection</h3>
              <p className="text-white/60 leading-relaxed">
                Get instant alerts and threat notifications as they occur, with real-time analysis of potential security risks and vulnerabilities.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">AI-Powered Intelligence</h3>
              <p className="text-white/60 leading-relaxed">
                Leverage advanced machine learning models to detect patterns, predict threats, and provide personalized recommendations for your team.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Team Collaboration</h3>
              <p className="text-white/60 leading-relaxed">
                Work together seamlessly with built-in collaboration tools, shared resources, and organized threat intelligence across your organization.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Gauge className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Performance Analytics</h3>
              <p className="text-white/60 leading-relaxed">
                Track team progress with detailed analytics, completion rates, and certification achievements through comprehensive dashboards.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-900/40">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Multi-Layer Security</h3>
              <p className="text-white/60 leading-relaxed">
                Defense in depth approach covering email security, phishing protection, malware detection, and network threat analysis.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-violet-600/5 via-transparent to-fuchsia-600/5 pointer-events-none" />

        <div className="container mx-auto max-w-5xl relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
            How SafeNet Works
          </h2>

          <div className="space-y-8">
            {/* Step 1 */}
            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-900/40">
                  1
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Sign Up & Configure</h3>
                <p className="text-white/60 leading-relaxed">
                  Create your organization account and customize SafeNet to match your security posture and specific requirements. Set up team members and assign roles.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-900/40">
                  2
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Access Training Content</h3>
                <p className="text-white/60 leading-relaxed">
                  Browse and assign courses from our comprehensive library of cybersecurity training materials. Customize learning paths for different team roles and proficiency levels.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-900/40">
                  3
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Monitor & Protect</h3>
                <p className="text-white/60 leading-relaxed">
                  Enable real-time threat detection and monitoring. SafeNet works continuously to identify suspicious activities and potential security vulnerabilities.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-6 items-start">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-900/40">
                  4
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Track & Improve</h3>
                <p className="text-white/60 leading-relaxed">
                  Measure team progress and security awareness improvements through detailed analytics. Use insights to refine your cybersecurity strategy continuously.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose SafeNet */}
      <section className="py-16 px-4 relative">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
            Why Choose SafeNet?
          </h2>

          <div className="bg-white/5 border border-white/8 rounded-2xl p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <TrendingUp className="w-6 h-6 text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-lg font-bold text-white mb-2">Industry Leading</h4>
                  <p className="text-white/60 text-sm">Trusted by 50,000+ organizations worldwide</p>
                </div>
              </div>

              <div className="flex gap-4">
                <Eye className="w-6 h-6 text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-lg font-bold text-white mb-2">Visibility</h4>
                  <p className="text-white/60 text-sm">Complete visibility into security threats and team awareness</p>
                </div>
              </div>

              <div className="flex gap-4">
                <Lock className="w-6 h-6 text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-lg font-bold text-white mb-2">Protection</h4>
                  <p className="text-white/60 text-sm">Multi-layer defense against evolving threats</p>
                </div>
              </div>

              <div className="flex gap-4">
                <Zap className="w-6 h-6 text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-lg font-bold text-white mb-2">Fast Deployment</h4>
                  <p className="text-white/60 text-sm">Get up and running in minutes, not weeks</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-violet-600/10 via-transparent to-fuchsia-600/10 pointer-events-none" />

        <div className="container mx-auto max-w-2xl text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Protect Your Team?
          </h2>

          <p className="text-[18px] text-white/60 mb-8 leading-relaxed">
            Start your journey to cybersecurity excellence with SafeNet today. Get your free extension installed in minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://chromewebstore.google.com/detail/cyberguard-pro/mloniklcphfedcjnlnpjfnjikieogmdl"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-violet-900/50 transition-all duration-200 group"
            >
              <Shield className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
              Get Extension Now
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
            <Link href="/login" className="inline-flex items-center justify-center gap-2 border border-white/20 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/5 transition-all duration-200">
              Sign In to Dashboard
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/6 py-12 px-4">
        <div className="container mx-auto max-w-5xl text-center text-white/40 text-sm">
          <p>© 2026 SafeNet. All rights reserved. Your security is our priority.</p>
        </div>
      </footer>
    </div>
  );
}
