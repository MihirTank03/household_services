"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Zap, MapPin, Users, TrendingUp, Shield, Clock, CheckCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryGrid, SearchFilters } from "@/components/marketplace/search-filters";
import { ServiceCard, ProviderCard, RecommendationCarousel } from "@/components/marketplace/service-cards";
import { services as centralServices } from "@/lib/services-data";
import Link from "next/link";

/**
 * LANDING PAGE
 * Modern homepage with hero, categories, recommendations, and testimonials
 * Features: AI recommendations, trending services, smart suggestions
 */
export default function LandingPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Mapping central services for recommendations
  const recommendedServices = centralServices.slice(0, 3).map(s => ({
    id: s.id,
    name: s.name,
    category: s.id === "ac-repair" ? "AC Repair" : s.id.charAt(0).toUpperCase() + s.id.slice(1),
    image: `/services/${s.id}.jpg`,
    basePrice: s.startingPrice,
    rating: s.rating,
    reviewCount: s.reviewCount,
    isRecommended: true,
    onBook: (id: string | number) => router.push(`/booking?service=${id}`),
  }));

  const topProviders = [
    {
      id: 1,
      name: "Rajesh Kumar",
      category: "Electrician",
      avatar: "/avatars/provider1.jpg",
      rating: 4.9,
      reviewCount: 543,
      completedJobs: 1250,
      hourlyRate: 500,
      isVerified: true,
      experienceYears: 8,
    },
    {
      id: 2,
      name: "Priya Sharma",
      category: "Cleaning",
      avatar: "/avatars/provider2.jpg",
      rating: 4.8,
      reviewCount: 876,
      completedJobs: 2100,
      hourlyRate: 400,
      isVerified: true,
      experienceYears: 6,
    },
  ];

  const features = [
    {
      icon: Zap,
      title: "Lightning Fast Booking",
      description: "Book services in seconds with our smart booking system",
    },
    {
      icon: Users,
      title: "Verified Professionals",
      description: "Carefully vetted service providers with proven track records",
    },
    {
      icon: Shield,
      title: "Secure & Safe",
      description: "Your data is protected with industry-standard security",
    },
    {
      icon: Clock,
      title: "Real-time Tracking",
      description: "Know exactly when your service provider will arrive",
    },
  ];

  const testimonials = [
    {
      name: "Anjali Patel",
      role: "Homeowner",
      avatar: "/avatars/user1.jpg",
      content: "Best service platform! Found the perfect electrician in minutes.",
      rating: 5,
    },
    {
      name: "Vikram Singh",
      role: "Business Owner",
      avatar: "/avatars/user2.jpg",
      content: "Reliable professionals and transparent pricing. Highly recommended!",
      rating: 5,
    },
    {
      name: "Neha Gupta",
      role: "Professional",
      avatar: "/avatars/user3.jpg",
      content: "As a provider, this platform has transformed my business.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden section-hero py-20 sm:py-32">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-secondary/10 blur-[120px] animate-pulse"></div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-white mb-6 glass-text leading-tight">
              Your Home, <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">Your Way</span>
            </h1>
            <p className="text-xl sm:text-2xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Connect with trusted professionals for all your household needs.
              <span className="text-white"> AI-powered</span> recommendations, <span className="text-white">transparent</span> pricing, verified experts.
            </p>

            {/* CTA Button */}
            <div className="flex flex-col sm:flex-row gap-5 justify-center mt-12">
              <Link href="/services">
                <Button
                  size="lg"
                  className="bg-primary hover:opacity-90 font-bold px-10 h-14 text-lg shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                >
                  Browse Services
                  <ArrowRight className="ml-2 h-6 w-6" />
                </Button>
              </Link>
              <Link href="/register?role=professional">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 font-bold px-10 h-14 text-lg backdrop-blur-md"
                >
                  Become a Professional
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Search Bar Position - floating down */}
        <div className="relative mx-auto max-w-4xl px-4 -mb-20 sm:-mb-24 z-10 mt-16 animate-in slide-in-from-bottom-10 duration-700">
          <div className="rounded-2xl glass-card p-2 shadow-2xl overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 group-hover:bg-gradient-to-r group-hover:from-primary/10 group-hover:to-secondary/10 transition-colors" />
            <div className="relative p-3 sm:p-5">
              <SearchFilters
                onSearch={(query, filters) => {
                  setSearchQuery(query);
                  // Navigate to services with filters
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Extra spacing for floating search bar */}
      <div className="h-12 sm:h-16"></div>

      {/* CATEGORIES SECTION */}
      <section className="py-24 sm:py-32 relative">
        <div className="absolute top-1/2 left-0 h-64 w-64 bg-secondary/5 blur-[100px] -z-10"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-black text-white">
              Browse by <span className="text-secondary">Category</span>
            </h2>
            <p className="mt-4 text-gray-400 text-lg">
              Find the service you need in just a couple of clicks
            </p>
          </div>
          <CategoryGrid onSelectCategory={(cat) => console.log(cat)} />
        </div>
      </section>

      {/* AI RECOMMENDATIONS SECTION */}
      <section className="bg-white/[0.02] py-24 sm:py-32 border-y border-white/5 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RecommendationCarousel
            title="Recommended For You"
            subtitle="Based on your recent activity and preferences"
            services={recommendedServices}
          />
        </div>
      </section>

      {/* TRENDING SERVICES SECTION */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center border border-accent/20">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <h2 className="text-4xl font-display font-black text-white">
                  Trending Services
                </h2>
              </div>
              <p className="text-gray-400 text-lg">
                Most popular services this week based on community demand
              </p>
            </div>
            <Link href="/services" className="text-primary font-bold hover:underline flex items-center gap-2 group">
              View all services
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedServices.map((service) => (
              <ServiceCard
                key={service.id}
                {...service}
                isTrending={true}
                onBook={(id) => router.push(`/booking?service=${id}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* TOP PROFESSIONALS SECTION */}
      <section className="bg-white/[0.02] py-24 sm:py-32 border-y border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-black text-white">
              Top Rated <span className="text-primary">Professionals</span>
            </h2>
            <p className="mt-4 text-gray-400 text-lg">
              Highly skilled and verified experts ready to serve you with excellence
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                {...provider}
                onBook={(id) => router.push(`/booking?service=${provider.category.toLowerCase().replace(" ", "-")}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-24 sm:py-32 relative">
        <div className="absolute bottom-0 right-1/4 h-80 w-80 bg-primary/5 blur-[120px] -z-10"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-20 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-black text-white">
              Why Choose HomeServe?
            </h2>
            <div className="h-1.5 w-24 bg-gradient-to-r from-primary to-secondary mx-auto mt-6 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/5 bg-white/[0.03] p-8 text-center transition-all duration-500 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] hover:border-primary/30 hover:-translate-y-2 group"
                >
                  <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 group-hover:bg-primary/20 group-hover:border-primary/20 transition-all duration-500">
                    <Icon className="h-8 w-8 text-white group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-white uppercase tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white/[0.02] py-24 sm:py-32 border-y border-white/5 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-20 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-black text-white">
              How It <span className="text-secondary">Works</span>
            </h2>
            <p className="mt-4 text-gray-400 text-lg">
              4 simple steps to get your professional service done
            </p>
          </div>

          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                number: "01",
                title: "Search",
                description: "Browse and discover the service you need from our marketplace",
                color: "text-primary"
              },
              {
                number: "02",
                title: "Select",
                description: "Choose a professional that fits your budget and requirements",
                color: "text-secondary"
              },
              {
                number: "03",
                title: "Book",
                description: "Schedule an appointment at your absolute convenience",
                color: "text-accent"
              },
              {
                number: "04",
                title: "Enjoy",
                description: "Get quality service and experience true home comfort",
                color: "text-emerald-500"
              },
            ].map((step) => (
              <div key={step.number} className="relative group">
                <div className="mb-6 flex flex-col items-center">
                  <div className={`text-6xl font-black opacity-10 ${step.color} group-hover:opacity-30 transition-opacity duration-500 font-display flex justify-center mb-[-2rem]`}>
                    {step.number}
                  </div>
                  <div className={`mt-4 h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/10 bg-white/5 flex text-2xl font-black ${step.color} shadow-lg z-10 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500`}>
                    {step.number.slice(1)}
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-24 sm:py-32 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-20 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-black text-white">
              What Our <span className="text-primary">Users</span> Say
            </h2>
            <p className="mt-4 text-gray-400 text-lg">
              Join thousands of satisfied customers who trust HomeServe
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="rounded-2xl border border-white/5 bg-white/[0.03] p-8 hover:bg-white/[0.05] transition-all duration-300"
              >
                <div className="mb-6 flex gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mb-8 text-gray-300 text-lg leading-relaxed italic">"{testimonial.content}"</p>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 flex items-center justify-center font-bold text-white">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-white">{testimonial.name}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-widest">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-24 sm:py-32 relative overflow-hidden section-cta">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl sm:text-6xl font-display font-black text-white mb-6 glass-text">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-300 mb-12 leading-relaxed">
            Experience the future of household services. Download our mobile app or browse our verified professional network on the web.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <Button
              size="lg"
              className="bg-primary hover:opacity-90 font-bold px-10 h-14 text-lg shadow-[0_0_20px_rgba(59,130,246,0.2)]"
            >
              Download App
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 font-bold px-10 h-14 text-lg backdrop-blur-md"
            >
              Browse Services
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
