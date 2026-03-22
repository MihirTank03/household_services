'use client'

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Star, Search, X } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/services-data";

const iconAccents = [
  { iconBg: "bg-blue-500/10", iconBorder: "border-blue-500/20", text: "text-blue-400", hoverBorder: "hover:border-blue-500/30", glow: "hover:shadow-blue-500/5" },
  { iconBg: "bg-teal-500/10", iconBorder: "border-teal-500/20", text: "text-teal-400", hoverBorder: "hover:border-teal-500/30", glow: "hover:shadow-teal-500/5" },
  { iconBg: "bg-amber-500/10", iconBorder: "border-amber-500/20", text: "text-amber-400", hoverBorder: "hover:border-amber-500/30", glow: "hover:shadow-amber-500/5" },
  { iconBg: "bg-emerald-500/10", iconBorder: "border-emerald-500/20", text: "text-emerald-400", hoverBorder: "hover:border-emerald-500/30", glow: "hover:shadow-emerald-500/5" },
  { iconBg: "bg-rose-500/10", iconBorder: "border-rose-500/20", text: "text-rose-400", hoverBorder: "hover:border-rose-500/30", glow: "hover:shadow-rose-500/5" },
  { iconBg: "bg-indigo-500/10", iconBorder: "border-indigo-500/20", text: "text-indigo-400", hoverBorder: "hover:border-indigo-500/30", glow: "hover:shadow-indigo-500/5" },
  { iconBg: "bg-purple-500/10", iconBorder: "border-purple-500/20", text: "text-purple-400", hoverBorder: "hover:border-purple-500/30", glow: "hover:shadow-purple-500/5" },
  { iconBg: "bg-sky-500/10", iconBorder: "border-sky-500/20", text: "text-sky-400", hoverBorder: "hover:border-sky-500/30", glow: "hover:shadow-sky-500/5" },
];

const categories = ["All", "Popular", "Electrician", "Plumber", "Cleaning", "Carpenter", "AC Repair", "Pest Control", "Painting", "Appliance Repair"];

export default function ServicesPage() {

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="relative py-14 lg:py-20 section-hero">
          <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
            <div className="text-center">
              <Badge className="mb-3.5 border-primary/20 bg-primary/10 text-primary hover:bg-primary/10 font-semibold text-xs">
                All Services
              </Badge>
              <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                <span className="text-balance">
                  Professional Services for{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300">
                    Every Need
                  </span>
                </span>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400">
                Choose from our wide range of home services, all delivered by
                verified and trusted professionals.
              </p>
            </div>
          </div>
        </section>

        <section className="pb-20 pt-4">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {services.map((service, index) => {
                const Icon = service.icon;
                const accent = iconAccents[index % iconAccents.length];
                return (
                  <Link
                    key={service.id}
                    href={`/services/${service.id}`}
                    className={`group flex flex-col rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-6 transition-all duration-300 ${accent.hoverBorder} hover:shadow-xl hover:-translate-y-0.5 hover:bg-white/[0.06] ${accent.glow}`}
                  >
                    {service.popular && (
                      <Badge className="mb-3 w-fit border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/10 text-[11px]">
                        Popular
                      </Badge>
                    )}
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent.iconBg} border ${accent.iconBorder} ${accent.text} transition-transform duration-300 group-hover:scale-110`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-lg font-bold text-white">
                      {service.name}
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-500">
                      {service.shortDescription}
                    </p>
                    <div className="mt-4 flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-medium text-white">
                        {service.rating}
                      </span>
                      <span className="text-sm text-gray-500">
                        ({service.reviewCount} reviews)
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className={`text-sm font-semibold ${accent.text}`}>
                        {service.priceRange}
                      </span>
                      <span className="flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                        Details
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden py-14 section-cta">
          <div className="relative mx-auto max-w-7xl px-4 text-center lg:px-8">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              <span className="text-balance">
                {"Can't"} find what you need?
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-white/50">
              Contact our support team and we will help you find the right
              service for your home.
            </p>
            <Button
              size="lg"
              className="mt-6 bg-white text-[#0a0e1a] font-semibold hover:bg-white/90 hover:shadow-lg hover:shadow-white/10 transition-all"
              asChild
            >
              <Link href="/contact">Get in Touch</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
