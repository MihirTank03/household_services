"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Calendar } from "lucide-react";

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
];

export default function RescheduleBookingPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params.id;

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: "2026-03-25",
    time: "14:00",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${flaskUrl}/api/bookings/${bookingId}/reschedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push("/customer/dashboard");
      }
    } catch (error) {
      console.error("Error rescheduling booking:", error);
    } finally {
      setIsLoading(false);
    }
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

          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="font-display text-3xl flex items-center gap-2 text-white">
                <Calendar className="h-8 w-8 text-secondary" />
                Reschedule Booking
              </CardTitle>
              <p className="text-gray-400 mt-2">Choose a new date and time for your service</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-4">
                  <p className="text-sm font-medium text-gray-200">Current Booking</p>
                  <p className="text-sm text-gray-400 mt-1">Electrical Work • March 25, 2026 at 2:00 PM</p>
                  <p className="text-sm text-gray-400">Professional: John Smith</p>
                </div>

                <div>
                  <Label htmlFor="date" className="font-semibold text-gray-300">New Date</Label>
                  <Input
                    id="date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="mt-1 bg-white/5 border-white/10 text-white focus:border-primary/50 transition-colors"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Only future dates are available. Minimum 24 hours notice required.
                  </p>
                </div>

                <div>
                  <Label htmlFor="time" className="font-semibold text-gray-300">New Time</Label>
                  <select
                    id="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    required
                  >
                    <option value="" className="bg-gray-900">Select a time slot</option>
                    {timeSlots.map(slot => (
                      <option key={slot} value={slot} className="bg-gray-900">{slot}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <p className="text-sm font-medium text-emerald-500">Reschedule Policy</p>
                  <ul className="text-sm text-gray-400 mt-2 space-y-1 list-disc list-inside">
                    <li>You can reschedule up to 2 times per booking</li>
                    <li>Changes must be made at least 24 hours before the appointment</li>
                    <li>No additional charges for rescheduling</li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-6 border-t border-white/5">
                  <Button variant="outline" asChild className="flex-1 border-white/10 hover:bg-white/5 text-white">
                    <Link href="/customer/dashboard">Cancel</Link>
                  </Button>
                  <Button type="submit" disabled={isLoading} className="flex-1 bg-secondary hover:opacity-90 shadow-lg shadow-secondary/20">
                    {isLoading ? (
                      <>Rescheduling...</>
                    ) : (
                      <>
                        <Calendar className="h-4 w-4 mr-2" />
                        Confirm Reschedule
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
