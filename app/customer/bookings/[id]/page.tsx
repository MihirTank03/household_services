"use client";

import Link from "next/link";
import { use } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, MapPin, Clock, User, DollarSign } from "lucide-react";

export default function BookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  // In a real app, fetch booking details from API
  const booking = {
    id: unwrappedParams.id,
    service: "Electrical Work",
    professional: "John Smith",
    rating: 4.9,
    date: "March 25, 2026",
    time: "2:00 PM",
    address: "123 Main Street, Springfield",
    price: "₹1,500",
    status: "Scheduled",
    notes: "Please bring your own equipment",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-2xl px-4 lg:px-8">
          <Button variant="ghost" asChild className="mb-6 hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <Link href="/customer/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <Card className="glass-card border-white/5 mb-6 overflow-hidden">
            <div className="bg-primary/20 h-2 shadow-[0_0_15px_rgba(59,130,246,0.3)]" />
            <CardHeader>
              <CardTitle className="font-display text-3xl text-white">{booking.service}</CardTitle>
              <p className="text-gray-400 mt-2">Booking ID: #{booking.id}</p>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Professional Info */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all hover:bg-white/[0.08]">
                <p className="text-sm font-medium text-gray-400 flex items-center gap-2 uppercase tracking-wider">
                  <User className="h-4 w-4 text-primary" />
                  Professional Assigned
                </p>
                <div className="flex items-end justify-between mt-3">
                  <div>
                    <p className="text-xl font-bold text-white">{booking.professional}</p>
                    <p className="text-sm text-gray-400 mt-1">Rating: {booking.rating}/5 ⭐</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Date & Time / Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card border-white/5 p-4 rounded-xl">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-secondary" />
                    Date & Time
                  </p>
                  <p className="text-white font-bold mt-2">{booking.date}</p>
                  <p className="text-gray-400 text-sm">{booking.time}</p>
                </div>
                <div className="glass-card border-white/5 p-4 rounded-xl">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <DollarSign className="h-3.5 w-3.5 text-accent" />
                    Estimated Price
                  </p>
                  <p className="text-white font-bold mt-2">{booking.price}</p>
                  <p className="text-gray-400 text-sm">Secure Payment</p>
                </div>
              </div>

              {/* Address */}
              <div className="glass-card border-white/5 p-4 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-rose-500" />
                  Service Address
                </p>
                <p className="text-white font-bold mt-2">{booking.address}</p>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between py-4 border-y border-white/5">
                <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Current Status</span>
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-black uppercase border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]">
                  {booking.status}
                </span>
              </div>

              {/* Notes */}
              {booking.notes && (
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 italic">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2 not-italic">Additional Notes</p>
                  <p className="text-gray-300 text-sm leading-relaxed">"{booking.notes}"</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <Button variant="outline" asChild className="flex-1 border-white/10 hover:bg-white/5 text-white transition-all">
                  <Link href={`/customer/bookings/${booking.id}/edit`}>Edit Details</Link>
                </Button>
                <Button variant="outline" asChild className="flex-1 border-white/10 hover:bg-white/5 text-white transition-all">
                  <Link href={`/customer/bookings/${booking.id}/reschedule`}>Reschedule</Link>
                </Button>
                <Button variant="destructive" asChild className="flex-1 bg-rose-600/10 border border-rose-600/20 text-rose-500 hover:bg-rose-600 hover:text-white transition-all duration-300">
                  <Link href={`/customer/bookings/${booking.id}/cancel`}>Cancel Booking</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
