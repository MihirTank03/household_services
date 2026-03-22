"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Clock, Star, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function HeroSection() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [stats, setStats] = useState({
    happy_customers: "50K+",
    services_done: "120K+",
    verified_pros: "3,000+",
    cities_covered: "25+"
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/stats", {
          credentials: "include"
        });
        if (response.ok) {
          const data = await response.json();
          setStats({
            happy_customers: data.happy_customers > 1000 ? `${(data.happy_customers / 1000).toFixed(1)}K+` : `${data.happy_customers}+`,
            services_done: data.services_done > 1000 ? `${(data.services_done / 1000).toFixed(1)}K+` : `${data.services_done}+`,
            verified_pros: data.verified_pros > 1000 ? `${(data.verified_pros / 1000).toFixed(1)}K+` : `${data.verified_pros}+`,
            cities_covered: `${data.cities_covered}+`
          });
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <section className="relative min-h-[90vh] w-full overflow-hidden flex items-center section-hero">
      {/* Glowing decorative orbs */}
      <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-primary/10 blur-[100px] animate-gentle-pulse" />
      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px] animate-gentle-pulse" style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-1/3 right-1/4 h-56 w-56 rounded-full bg-secondary/8 blur-[80px] animate-gentle-pulse" style={{ animationDelay: '3s' }} />

      {/* Subtle dot pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, rgba(96, 165, 250, 0.8) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      <div className="relative mx-auto max-w-7xl w-full px-4 py-24 lg:px-8 lg:py-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm px-5 py-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-gray-300">
                Trusted by <span className="text-primary">{stats.happy_customers}</span> homeowners
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight text-white">
              <span className="text-balance">
                Home Services,{" "}
                <span className="relative">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300">Simplified</span>
                  <svg className="absolute -bottom-1 left-0 w-full h-3 text-primary/30" viewBox="0 0 200 8" fill="none">
                    <path d="M2 6C50 2 150 2 198 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
              </span>
            </h1>
            <p className="text-lg leading-relaxed text-gray-400 max-w-lg">
              From plumbing to painting, electricians to cleaners — book trusted professionals instantly. Premium quality at your fingertips.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              {!isAdmin && (
                <Button size="lg" className="bg-primary text-white font-semibold text-base px-7 py-6 rounded-xl hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5" asChild>
                  <Link href="/services" className="flex items-center gap-2">
                    Book Now
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              )}
              <Button size="lg" variant="outline" className="border-2 border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20 font-semibold text-base px-7 py-6 rounded-xl transition-all duration-300" asChild>
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-7 pt-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <p className="font-bold text-sm text-white">4.8/5</p>
                  <p className="text-[11px] text-gray-500">Avg Rating</p>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/10 border border-secondary/20">
                  <Clock className="h-4.5 w-4.5 text-secondary" />
                </div>
                <div>
                  <p className="font-bold text-sm text-white">Same-Day</p>
                  <p className="text-[11px] text-gray-500">Service Available</p>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                  <Shield className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-sm text-white">100%</p>
                  <p className="text-[11px] text-gray-500">Guaranteed</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:flex items-center justify-center">
            <div className="absolute -inset-4 rounded-3xl bg-primary/5 blur-2xl" />
            <div className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-7 shadow-2xl shadow-black/20">
              <div className="grid grid-cols-2 gap-5">
                {[
                  { id: "customers", label: "Happy Customers", value: stats.happy_customers, icon: "😊", borderColor: "border-primary/20", glow: "hover:shadow-primary/10" },
                  { id: "services", label: "Services Done", value: stats.services_done, icon: "⚡", borderColor: "border-secondary/20", glow: "hover:shadow-secondary/10" },
                  { id: "pros", label: "Verified Pros", value: stats.verified_pros, icon: "✓", borderColor: "border-amber-500/20", glow: "hover:shadow-amber-500/10" },
                  { id: "cities", label: "Cities Covered", value: stats.cities_covered, icon: "📍", borderColor: "border-rose-500/20", glow: "hover:shadow-rose-500/10" },
                ].map((stat) => (
                  <div
                    key={stat.id}
                    className={`group rounded-xl border ${stat.borderColor} bg-white/5 backdrop-blur-sm p-5 text-center transition-all duration-300 hover:bg-white/8 hover:shadow-lg ${stat.glow}`}
                  >
                    <p className="text-2xl mb-1.5">{stat.icon}</p>
                    <p className="font-display text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-primary to-blue-300">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-gray-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
