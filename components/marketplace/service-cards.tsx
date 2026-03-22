"use client";

import React from "react";
import Image from "next/image";
import { Star, MapPin, Verified, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ServiceCardProps {
  id: string | number;
  name: string;
  category: string;
  image: string;
  basePrice: number;
  rating: number;
  reviewCount: number;
  isRecommended?: boolean;
  isTrending?: boolean;
  discount?: number;
  onBook?: (id: string | number) => void;
  bookLabel?: string;
  bookDisabled?: boolean;
}

/**
 * SERVICE CARD
 * Modern card for displaying household services
 * Features: Rating, price, trending badge, quick booking
 */
export function ServiceCard({
  id,
  name,
  category,
  image,
  basePrice,
  rating,
  reviewCount,
  isRecommended = false,
  isTrending = false,
  discount = 0,
  onBook,
  bookLabel = "Book Now",
  bookDisabled = false,
}: ServiceCardProps) {
  const discountedPrice = discount > 0 ? basePrice * (1 - discount / 100) : basePrice;

  return (
    <div className="group relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all duration-300 glass-card glass-card-hover hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative h-40 w-full overflow-hidden bg-white/5">
        <Image
          src={image}
          alt={name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-110"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {isRecommended && (
            <Badge className="bg-primary/20 text-primary border-primary/20 hover:bg-primary/30">For You</Badge>
          )}
          {isTrending && (
            <Badge className="bg-secondary/20 text-secondary border-secondary/20 hover:bg-secondary/30">Trending</Badge>
          )}
          {discount > 0 && (
            <Badge className="bg-destructive/20 text-destructive border-destructive/20 hover:bg-destructive/30">{discount}% OFF</Badge>
          )}
        </div>

        {/* Rating Badge */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur-md border border-white/10">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="text-sm font-bold text-white">{rating}</span>
          <span className="text-[10px] font-medium text-gray-400">({reviewCount})</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3 p-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">{category}</p>
          <h3 className="text-lg font-bold text-white mt-1 group-hover:text-primary transition-colors">{name}</h3>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-primary">
            ₹{discountedPrice.toFixed(0)}
          </span>
          {discount > 0 && (
            <span className="text-sm text-gray-500 line-through">
              ₹{basePrice}
            </span>
          )}
          <span className="text-xs font-bold text-gray-500">/hr</span>
        </div>

        {/* CTA Button */}
        <button
          onClick={bookDisabled ? undefined : () => onBook?.(id)}
          disabled={bookDisabled}
          className={`w-full rounded-xl py-3 text-sm font-black text-white transition-all duration-300 active:scale-95 ${bookDisabled
              ? "bg-white/10 text-gray-500 cursor-not-allowed"
              : "bg-primary hover:opacity-90 shadow-lg shadow-primary/20"
            }`}
        >
          {bookLabel}
        </button>
      </div>
    </div>
  );
}

interface ProviderCardProps {
  id: string | number;
  name: string;
  category: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  hourlyRate: number;
  isVerified: boolean;
  experienceYears: number;
  onViewProfile?: (id: string | number) => void;
  onBook?: (id: string | number) => void;
}

/**
 * PROVIDER CARD
 * Professional service provider profile card
 * Features: Verification badge, rating, experience level
 */
export function ProviderCard({
  id,
  name,
  category,
  avatar,
  rating,
  reviewCount,
  completedJobs,
  hourlyRate,
  isVerified,
  experienceYears,
  onViewProfile,
  onBook,
}: ProviderCardProps) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 transition-all duration-300 glass-card glass-card-hover">
      {/* Header with Avatar */}
      <div className="flex items-start gap-3">
        <div className="relative h-14 w-14 flex-shrink-0">
          <Image
            src={avatar}
            alt={name}
            fill
            className="rounded-full object-cover"
          />
          {isVerified && (
            <div className="absolute -bottom-1 -right-1 rounded-full bg-success p-1">
              <Verified className="h-3 w-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-white">{name}</h4>
            {isVerified && (
              <Verified className="h-4 w-4 text-secondary" />
            )}
          </div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">{category}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white/5 p-4 border border-white/5">
        <div className="text-center">
          <p className="text-xl font-black text-white">{rating}</p>
          <p className="text-[10px] font-bold text-gray-500 uppercase">Rating</p>
        </div>
        <div className="text-center border-x border-white/10">
          <p className="text-xl font-black text-white">{completedJobs}</p>
          <p className="text-[10px] font-bold text-gray-500 uppercase">Jobs</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-black text-white">{experienceYears}y</p>
          <p className="text-[10px] font-bold text-gray-500 uppercase">Exp</p>
        </div>
      </div>

      {/* Reviews Summary */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-3.5 w-3.5 ${i < Math.floor(rating)
                ? "fill-amber-400 text-amber-400"
                : "text-white/10"
                }`}
            />
          ))}
        </div>
        <span className="text-xs font-bold text-gray-500">({reviewCount} reviews)</span>
      </div>

      {/* Price and CTA */}
      <div className="mt-6 flex items-center justify-between">
        <div>
          <span className="text-2xl font-black text-primary">₹{hourlyRate}</span>
          <span className="text-xs font-bold text-gray-500 ml-1">/hr</span>
        </div>
        <button
          onClick={() => onBook?.(id)}
          className="rounded-xl bg-primary hover:opacity-90 px-6 py-2.5 text-sm font-black text-white transition-all duration-300 shadow-lg shadow-primary/20"
        >
          Book
        </button>
      </div>
    </div>
  );
}

/**
 * RECOMMENDATION CAROUSEL
 * AI-powered service recommendations carousel
 */
export function RecommendationCarousel({
  title = "Recommended For You",
  subtitle = "Based on your browsing history",
  services,
}: {
  title?: string;
  subtitle?: string;
  services: ServiceCardProps[];
}) {
  const [scrollPos, setScrollPos] = React.useState(0);

  const scroll = (direction: "left" | "right") => {
    const container = document.getElementById("rec-carousel");
    if (!container) return;
    const scrollAmount = 320;
    const newPos = scrollPos + (direction === "left" ? -scrollAmount : scrollAmount);
    container.scrollTo({ left: newPos, behavior: "smooth" });
    setScrollPos(newPos);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-2xl font-black text-white tracking-tight">{title}</h3>
          <p className="text-sm font-medium text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white"
          >
            <ChevronRight className="h-5 w-5 rotate-180" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        id="rec-carousel"
        className="flex gap-4 overflow-x-auto scroll-smooth pb-2"
        style={{ scrollBehavior: "smooth" }}
      >
        {services.map((service) => (
          <div key={service.id} className="flex-shrink-0 w-64">
            <ServiceCard {...service} isRecommended />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * RATING DISPLAY
 * Shows rating with stars and review count
 */
export function RatingDisplay({
  rating,
  reviews,
  size = "md",
}: {
  rating: number;
  reviews: number;
  size?: "sm" | "md" | "lg";
}) {
  const sizeMap = {
    sm: { star: "h-3 w-3", text: "text-xs" },
    md: { star: "h-4 w-4", text: "text-sm" },
    lg: { star: "h-5 w-5", text: "text-base" },
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`${sizeMap[size].star} ${i < Math.floor(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-white/10"
              }`}
          />
        ))}
      </div>
      <span className={`font-black text-white ${sizeMap[size].text}`}>
        {rating}
      </span>
      <span className={`font-medium text-gray-500 ${sizeMap[size].text}`}>
        ({reviews.toLocaleString()} reviews)
      </span>
    </div>
  );
}
