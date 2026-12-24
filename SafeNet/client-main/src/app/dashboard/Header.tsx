import { Shield, Menu } from "lucide-react";
import Link from "next/link";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const NAV_LINKS = ["Features", "How It Works"];
const NAV_ROUTE_LINKS = [{ label: "URL Checker", href: "/url-checker" }];

export default async function Header() {
  const jar = await cookies();
  const effectiveRole = jar.get("effectiveRole")?.value;
  const token = jar.get("token")?.value;
  const signedIn = Boolean(token || effectiveRole);
  const dashboardLink =
    effectiveRole === "organization"
      ? "/dashboard/organization"
      : "/dashboard/student";

  return (
    <header className="sticky top-0 z-50 border-b border-white/6 bg-[#0d0523]/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-3.5 flex items-center justify-between gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-900/60">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <span className="text-[17px] font-bold tracking-tight bg-linear-to-r from-violet-300 to-fuchsia-300 text-transparent bg-clip-text">
            SafeNet
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="px-4 py-2 text-[13px] font-medium text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-150"
            >
              {link}
            </a>
          ))}
          {NAV_ROUTE_LINKS.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="px-4 py-2 text-[13px] font-medium text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-150"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {signedIn ? (
            <Link href={dashboardLink}>
              <Button
                variant="ghost"
                className="text-[13px] font-medium text-white/60 hover:text-white hover:bg-white/10 h-9 px-4"
              >
                Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-[13px] font-medium text-white/60 hover:text-white hover:bg-white/10 h-9 px-4"
              >
                Sign In
              </Button>
            </Link>
          )}
          <Button className="text-[13px] font-semibold h-9 px-4 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 border-0 shadow-lg shadow-violet-900/50 transition-all duration-200">
            Get Started
          </Button>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white/60 hover:text-white hover:bg-white/10 h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-[#0d0523]/98 backdrop-blur-xl border-l border-white/6 p-6 w-72"
            >
              <SheetTitle className="hidden" />
              <SheetDescription className="hidden" />

              <div className="flex items-center gap-2.5 mb-8">
                <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <span className="text-[17px] font-bold bg-linear-to-r from-violet-300 to-fuchsia-300 text-transparent bg-clip-text">
                  SafeNet
                </span>
              </div>

              <nav className="flex flex-col gap-1 mb-8">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="px-3 py-2.5 text-[14px] font-medium text-white/50 hover:text-white rounded-xl hover:bg-white/5 transition-all"
                  >
                    {link}
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-2 border-t border-white/6 pt-6">
                {signedIn ? (
                  <Link href={dashboardLink}>
                    <Button variant="ghost" className="w-full justify-center text-white/60 hover:text-white hover:bg-white/10 font-medium">
                      Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Link href="/login">
                    <Button variant="ghost" className="w-full justify-center text-white/60 hover:text-white hover:bg-white/10 font-medium">
                      Sign In
                    </Button>
                  </Link>
                )}
                <Button className="w-full bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 font-semibold shadow-lg shadow-violet-900/50">
                  Get Started
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
