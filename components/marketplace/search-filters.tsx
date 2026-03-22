"use client";

import React, { useState } from "react";
import { Search, MapPin, Calendar, ChevronDown, FilterIcon, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SearchFiltersProps {
  onSearch: (query: string, filters: any) => void;
}

/**
 * SEARCH & FILTERS
 * Modern search with inline filters for services and location
 */
export function SearchFilters({ onSearch }: SearchFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    "Cleaning", "Plumbing", "Electrical", "Carpentry",
    "Painting", "AC Repair", "Pest Control", "Beauty"
  ];

  const priceRanges = [
    { label: "₹0 - ₹500", value: [0, 500] },
    { label: "₹500 - ₹1000", value: [500, 1000] },
    { label: "₹1000+", value: [1000, 5000] },
  ];

  const handleToggleFilter = (filter: string) => {
    setSelectedFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const handleSearch = () => {
    onSearch(searchQuery, {
      location,
      filters: selectedFilters,
    });
  };

  return (
    <div className="space-y-4">
      {/* Main Search Bar */}
      <div className="rounded-2xl bg-white p-4 shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              placeholder="What service do you need?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 py-3 pl-12 pr-4 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/10"
            />
          </div>

          {/* Location Input */}
          <div className="relative flex-1">
            <MapPin className="absolute left-4 top-3 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Your location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 py-3 pl-12 pr-4 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/10"
            />
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            className="rounded-lg bg-primary-500 px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-primary-600 active:scale-95 sm:self-start"
          >
            Search
          </button>

          {/* Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="rounded-lg border border-neutral-200 p-3 transition-colors hover:bg-neutral-50"
          >
            <FilterIcon className="h-5 w-5 text-neutral-600" />
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 space-y-4 border-t border-neutral-200 pt-4">
            {/* Category Filters */}
            <div>
              <p className="mb-3 font-semibold text-neutral-900">Categories</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleToggleFilter(cat)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                      selectedFilters.includes(cat)
                        ? "bg-primary-500 text-white"
                        : "border border-neutral-200 text-neutral-600 hover:border-primary-500"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <p className="mb-3 font-semibold text-neutral-900">Price Range</p>
              <div className="flex flex-wrap gap-2">
                {priceRanges.map((range) => (
                  <button
                    key={range.label}
                    className="rounded-lg border border-neutral-200 px-3 py-2 text-sm transition-all duration-200 hover:border-primary-500 hover:bg-primary-50"
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <p className="mb-3 font-semibold text-neutral-900">Minimum Rating</p>
              <div className="flex gap-2">
                {[4.5, 4.0, 3.5].map((rating) => (
                  <button
                    key={rating}
                    className="rounded-lg border border-neutral-200 px-4 py-2 text-sm transition-all duration-200 hover:border-accent-500"
                  >
                    ⭐ {rating}+
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Filters Display */}
      {selectedFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedFilters.map((filter) => (
            <Badge
              key={filter}
              variant="secondary"
              className="gap-2"
            >
              {filter}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleToggleFilter(filter)}
              />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * CATEGORY GRID
 * Browse services by category
 */
export function CategoryGrid({
  onSelectCategory,
}: {
  onSelectCategory: (category: string) => void;
}) {
  const categories = [
    { id: 1, name: "Cleaning", icon: "🧹", count: 2543 },
    { id: 2, name: "Plumbing", icon: "🔧", count: 1876 },
    { id: 3, name: "Electrical", icon: "⚡", count: 2104 },
    { id: 4, name: "Carpentry", icon: "🪵", count: 1425 },
    { id: 5, name: "Painting", icon: "🎨", count: 982 },
    { id: 6, name: "AC Repair", icon: "❄️", count: 1654 },
    { id: 7, name: "Beauty", icon: "💄", count: 2876 },
    { id: 8, name: "Pest Control", icon: "🐛", count: 756 },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelectCategory(category.name)}
          className="group rounded-2xl border border-neutral-200 bg-white p-4 text-center transition-all duration-300 hover:border-primary-500 hover:shadow-md active:scale-95"
        >
          <div className="text-4xl transition-transform group-hover:scale-110">
            {category.icon}
          </div>
          <p className="mt-2 font-semibold text-neutral-900">{category.name}</p>
          <p className="text-xs text-neutral-500">{category.count} services</p>
        </button>
      ))}
    </div>
  );
}

/**
 * SERVICE DETAILS SIDEBAR
 * Quick booking widget for service details page
 */
export function BookingWidget({
  serviceName,
  basePrice,
  onDateSelect,
  onBook,
}: {
  serviceName: string;
  basePrice: number;
  onDateSelect: (date: string) => void;
  onBook: () => void;
}) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const timeSlots = [
    "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
    "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"
  ];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 sticky top-20">
      {/* Price */}
      <div className="mb-6 p-4 bg-primary-50 rounded-lg">
        <p className="text-sm text-neutral-600">Starting from</p>
        <p className="text-3xl font-bold text-primary-600">₹{basePrice}</p>
        <p className="text-xs text-neutral-500 mt-1">/hr</p>
      </div>

      {/* Date Selection */}
      <div className="mb-4">
        <label className="mb-2 block text-sm font-semibold text-neutral-900">
          Select Date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            onDateSelect(e.target.value);
          }}
          className="w-full rounded-lg border border-neutral-200 px-4 py-3 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/10"
        />
      </div>

      {/* Time Selection */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-semibold text-neutral-900">
          Select Time
        </label>
        <div className="grid grid-cols-3 gap-2">
          {timeSlots.map((time) => (
            <button
              key={time}
              onClick={() => setSelectedTime(time)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
                selectedTime === time
                  ? "bg-primary-500 text-white"
                  : "border border-neutral-200 text-neutral-600 hover:border-primary-500"
              }`}
            >
              {time}
            </button>
          ))}
        </div>
      </div>

      {/* Booking Summary */}
      <div className="mb-6 space-y-2 border-t border-neutral-200 pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Service</span>
          <span className="font-medium text-neutral-900">{serviceName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Duration</span>
          <span className="font-medium text-neutral-900">1 Hour</span>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-primary-600">₹{basePrice}</span>
        </div>
      </div>

      {/* Book Button */}
      <button
        onClick={onBook}
        disabled={!selectedDate || !selectedTime}
        className="w-full rounded-lg bg-primary-500 py-3 font-semibold text-white transition-all duration-200 hover:bg-primary-600 active:scale-95 disabled:bg-neutral-300 disabled:cursor-not-allowed"
      >
        Book Now
      </button>

      {/* Legal Text */}
      <p className="mt-4 text-center text-xs text-neutral-500">
        You won't be charged until you confirm the booking
      </p>
    </div>
  );
}
