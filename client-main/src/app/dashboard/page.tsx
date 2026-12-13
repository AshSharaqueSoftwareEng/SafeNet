import Header from "@/app/dashboard/Header";
import Hero from "@/app/dashboard/Hero";
import Features from "@/app/dashboard/Features";
import UserTypes from "@/app/dashboard/UserTypes";
import Cat from "@/app/dashboard/Cat";
import Footer from "@/app/dashboard/Footer";
import Testimonial from "@/app/dashboard/Testimonial";
import ChatUI from "@/components/chat/Chat";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#1a093b] text-white">
      <Header />

      <Hero />

      <Features />

      <UserTypes />

      <Testimonial />

      <Cat />

      <Footer />

      {/* Assistant for visitors — learn about SafeNet and how to use it */}
      <ChatUI />
    </div>
  );
}
