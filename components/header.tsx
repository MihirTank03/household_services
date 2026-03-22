"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, Home, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useRouter } from "next/navigation";
import { clearAuthCache } from "@/hooks/use-auth";

const publicNavLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

const customerNavLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/profile", label: "Profile" },
  { href: "/customer/dashboard", label: "My Bookings" },
  { href: "/contact", label: "Contact" },
];

const professionalNavLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/profile", label: "Profile" },
  { href: "/professional/dashboard", label: "My Jobs" },
  { href: "/contact", label: "Contact" },
];

const adminNavLinks = [
  { href: "/ ", label: "Home" },
  { href: "/profile", label: "Profile" },
  { href: "/admin/dashboard", label: "Administration" },
  { href: "/contact", label: "Contact" },
];

interface AuthState {
  isAuthenticated: boolean | null;
  user: any;
}

export function Header() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: null, user: null });
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const response = await fetch(`${flaskUrl}/api/auth/check`, {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setAuth({ isAuthenticated: true, user: data.user });
        } else {
          setAuth({ isAuthenticated: false, user: null });
        }
      } catch (error) {
        setAuth({ isAuthenticated: false, user: null });
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      await fetch(`${flaskUrl}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      // Clear any stored tokens
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
      }
      clearAuthCache();
      setAuth({ isAuthenticated: false, user: null });
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getNavLinks = () => {
    if (auth.isAuthenticated !== true) {
      return publicNavLinks;
    }
    switch (auth.user?.role) {
      case "customer":
        return customerNavLinks;
      case "professional":
        return professionalNavLinks;
      case "admin":
        return adminNavLinks;
      default:
        return publicNavLinks;
    }
  };

  const navLinks = getNavLinks();

  return (
    <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0a0e1a]/90 backdrop-blur-2xl shadow-lg shadow-black/20 border-b border-white/5' : 'bg-[#0a0e1a]/60 backdrop-blur-md'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/30 transition-all duration-300 group-hover:shadow-primary/50 group-hover:scale-105">
            <Home className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-white">
            Home<span className="text-primary">Serve</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative rounded-lg px-4 py-2 text-sm font-medium text-gray-400 transition-all duration-200 hover:text-white after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:bg-primary after:shadow-sm after:shadow-primary/50 after:transition-all after:duration-300 after:-translate-x-1/2 hover:after:w-3/5"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {auth.isAuthenticated === null ? (
            <div className="h-9 w-20 animate-pulse rounded-lg bg-white/5"></div>
          ) : auth.isAuthenticated === false ? (
            <>
              <Button variant="ghost" size="sm" className="text-gray-300 font-medium hover:text-white hover:bg-white/5 rounded-lg" asChild>
                <Link href="/login">Log In</Link>
              </Button>
              <Button size="sm" className="bg-primary text-white font-semibold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 rounded-lg px-5" asChild>
                <Link href="/register">Sign Up</Link>
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" className="bg-primary text-white font-semibold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 rounded-lg px-5" asChild>
                <Link href={`/${auth.user?.role}/dashboard`}>Dashboard</Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 font-medium hover:bg-red-500/10 hover:text-red-400 rounded-lg flex items-center gap-2"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="h-4 w-4" />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </Button>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="text-gray-300 hover:text-white hover:bg-white/5">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 border-white/5 bg-[#0c1220]/95 backdrop-blur-2xl">
            <div className="flex items-center justify-between pb-6 pt-2">
              <Link
                href="/"
                className="flex items-center gap-2"
                onClick={() => setOpen(false)}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/30">
                  <Home className="h-4 w-4 text-white" />
                </div>
                <span className="font-display text-lg font-bold text-white">
                  Home<span className="text-primary">Serve</span>
                </span>
              </Link>
            </div>
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-4">
              {auth.isAuthenticated === null ? (
                <div className="h-20 w-full animate-pulse rounded-lg bg-white/5"></div>
              ) : auth.isAuthenticated === false ? (
                <>
                  <Button variant="outline" className="border-white/10 bg-transparent text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Log In
                    </Link>
                  </Button>
                  <Button className="bg-primary text-white font-semibold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30" asChild>
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Sign Up
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button className="bg-primary text-white font-semibold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30" asChild>
                    <Link href={`/${auth.user?.role}/dashboard`} onClick={() => setOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    className="font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2"
                    onClick={() => {
                      setOpen(false);
                      handleLogout();
                    }}
                    disabled={isLoggingOut}
                  >
                    <LogOut className="h-4 w-4" />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
