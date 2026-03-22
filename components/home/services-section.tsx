"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { services } from "@/lib/services-data";
import { useAuth } from "@/hooks/use-auth";

const cardAccents = [
  { border: "hover:border-blue-500/30", iconBg: "bg-blue-500/10", iconBorder: "border-blue-500/20", text: "text-blue-400", glow: "hover:shadow-blue-500/5" },
  { border: "hover:border-teal-500/30", iconBg: "bg-teal-500/10", iconBorder: "border-teal-500/20", text: "text-teal-400", glow: "hover:shadow-teal-500/5" },
  { border: "hover:border-amber-500/30", iconBg: "bg-amber-500/10", iconBorder: "border-amber-500/20", text: "text-amber-400", glow: "hover:shadow-amber-500/5" },
  { border: "hover:border-emerald-500/30", iconBg: "bg-emerald-500/10", iconBorder: "border-emerald-500/20", text: "text-emerald-400", glow: "hover:shadow-emerald-500/5" },
  { border: "hover:border-rose-500/30", iconBg: "bg-rose-500/10", iconBorder: "border-rose-500/20", text: "text-rose-400", glow: "hover:shadow-rose-500/5" },
  { border: "hover:border-indigo-500/30", iconBg: "bg-indigo-500/10", iconBorder: "border-indigo-500/20", text: "text-indigo-400", glow: "hover:shadow-indigo-500/5" },
];

export function ServicesSection() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const featuredServices = services.slice(0, 6);

  return (
    <section className="relative w-full py-24 lg:py-32 overflow-hidden section-services">
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center mb-14">
          <Badge className="mb-3.5 border-secondary/20 bg-secondary/10 text-secondary hover:bg-secondary/10 font-semibold text-xs">
            Our Services
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-extrabold text-white leading-tight">
            Everything Your Home Needs
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400 leading-relaxed">
            Browse our complete range of household services delivered by verified, trained professionals.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service, index) => {
            const Icon = service.icon;
            const accent = cardAccents[index % 6];
            return (
              <Link
                key={service.id}
                href={`/services/${service.id}`}
                className={`group relative rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:bg-white/[0.06] ${accent.border} ${accent.glow}`}
              >
                <div className="relative">
                  {service.popular && (
                    <div className="absolute -right-1 -top-1">
                      <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/10 font-semibold text-[11px] rounded-full">
                        Popular
                      </Badge>
                    </div>
                  )}
                  <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${accent.iconBg} border ${accent.iconBorder} ${accent.text} transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">
                    {service.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-gray-500">
                    {service.shortDescription}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-sm font-bold text-primary">
                      {service.priceRange}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-medium text-amber-400">
                      ⭐ {service.rating} ({service.reviewCount})
                    </span>
                  </div>
                  {!isAdmin && (
                    <div className="mt-5 flex items-center text-sm font-semibold text-primary opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:gap-2">
                      Learn more
                      <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Button size="lg" className="bg-primary text-white font-semibold text-base px-7 py-6 rounded-xl hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5" asChild>
            <Link href="/services" className="flex items-center gap-2">
              View All Services
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
