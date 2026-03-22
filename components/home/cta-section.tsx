"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Phone } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function CtaSection() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  return (
    <section className="relative overflow-hidden py-24 lg:py-32 section-cta">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute -top-32 -left-32 h-64 w-64 rounded-full bg-primary/10 blur-[80px]" />
      <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-purple-500/10 blur-[80px]" />

      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

      <div className="relative mx-auto max-w-4xl px-4 text-center lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
          <span className="text-balance">
            Ready to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">Transform</span>{" "}
            Your Home?
          </span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-white/50 leading-relaxed">
          Join thousands of happy homeowners who trust HomeServe for their household needs. Book your first service today and experience the difference.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          {!isAdmin ? (
            <>
              <Button
                size="lg"
                className="bg-white text-[#0a0e1a] font-semibold text-base px-7 py-6 rounded-xl hover:bg-white/90 hover:shadow-xl hover:shadow-white/10 transition-all duration-300 hover:-translate-y-0.5"
                asChild
              >
                <Link href="/booking" className="flex items-center gap-2">
                  Book a Service
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                className="border-2 border-white/20 bg-transparent text-white hover:bg-white/10 hover:border-white/40 font-semibold text-base px-7 py-6 rounded-xl transition-all duration-300"
                asChild
              >
                <Link href="/contact" className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact Us
                </Link>
              </Button>
            </>
          ) : (
            <p className="text-amber-400 font-medium">As an administrator, you manage bookings through your dashboard.</p>
          )}
        </div>
      </div>
    </section>
  );
}
