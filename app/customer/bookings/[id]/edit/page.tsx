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
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save } from "lucide-react";

export default function EditBookingPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params.id;

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    service: "Electrical Work",
    date: "2026-03-25",
    time: "14:00",
    address: "123 Main Street, Springfield",
    city: "Springfield",
    notes: "Please bring your own equipment",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${flaskUrl}/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push("/customer/dashboard");
      }
    } catch (error) {
      console.error("Error updating booking:", error);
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
              <CardTitle className="font-display text-3xl text-white">Edit Booking</CardTitle>
              <p className="text-gray-400 mt-2">Modify your service booking details</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label className="font-semibold text-gray-300">Service</Label>
                  <Input
                    type="text"
                    name="service"
                    value={formData.service}
                    disabled
                    className="mt-1 bg-white/5 border-white/10 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">Service type cannot be changed</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date" className="font-semibold text-gray-300">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      className="mt-1 bg-white/5 border-white/10 text-white focus:border-primary/50 transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="time" className="font-semibold text-gray-300">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      className="mt-1 bg-white/5 border-white/10 text-white focus:border-primary/50 transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address" className="font-semibold text-gray-300">Service Address</Label>
                  <Input
                    id="address"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="mt-1 bg-white/5 border-white/10 text-white focus:border-primary/50 transition-colors"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="city" className="font-semibold text-gray-300">City</Label>
                  <Input
                    id="city"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="mt-1 bg-white/5 border-white/10 text-white focus:border-primary/50 transition-colors"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="notes" className="font-semibold text-gray-300">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                    className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary/50 transition-colors"
                    placeholder="Any special instructions or notes for the professional"
                  />
                </div>

                <div className="flex gap-3 pt-6 border-t border-white/5">
                  <Button variant="outline" asChild className="flex-1 border-white/10 hover:bg-white/5 text-white">
                    <Link href="/customer/dashboard">Cancel</Link>
                  </Button>
                  <Button type="submit" disabled={isLoading} className="flex-1 bg-primary hover:opacity-90 shadow-lg shadow-primary/20">
                    {isLoading ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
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
