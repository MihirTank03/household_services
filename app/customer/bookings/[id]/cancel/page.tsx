"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useRequireAuth } from "@/hooks/use-auth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, AlertTriangle, CheckCircle, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const cancellationReasons = [
  "Emergency came up",
  "Issue with professional",
  "Found a better alternative",
  "Scheduling conflict",
  "Other"
];

export default function CancelBookingPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params.id as string;
  const { isAuthenticated, user } = useRequireAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<any>(null);

  // Loading state while checking auth
  if (isAuthenticated === false) {
    useEffect(() => {
      router.replace('/login');
    }, [router]);
    return null;
  }

  if (isAuthenticated === null || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 section-hero py-12 lg:py-20">
          <div className="mx-auto max-w-2xl px-4 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-gray-400">Checking authentication...</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${flaskUrl}/api/bookings/${bookingId}/cancel`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          reason,
          notes: additionalNotes
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // Handle specific backend errors
        if (response.status === 403) {
          if (data.error?.includes('Customer role')) {
            throw new Error('Only customers can cancel bookings. Please log in with a customer account.');
          } else if (data.error?.includes('Not the booking owner')) {
            throw new Error('This is not your booking. You can only cancel your own bookings.');
          }
        }
        throw new Error(data.error || `HTTP ${response.status}: ${data.message || 'Cancel failed'}`);
      }

      toast.success('Booking cancelled successfully!');
      setIsCompleted(true);

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push("/customer/dashboard?cancelled=true");
      }, 2000);
    } catch (err: any) {
      console.error("Error canceling booking:", err);
      const errorMsg = err.message || "An error occurred while canceling the booking.";
      setError(errorMsg);
      toast.error(errorMsg);
      setIsLoading(false);
    }
  };

  if (isCompleted) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 section-hero py-12 lg:py-20">
          <div className="mx-auto max-w-2xl px-4 lg:px-8">
            <Card className="glass-card border-emerald-500/20 bg-emerald-500/5 backdrop-blur-xl">
              <CardContent className="text-center py-16">
                <div className="flex justify-center mb-6">
                  <div className="h-20 w-20 rounded-full bg-emerald-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                    <CheckCircle className="h-10 w-10 text-emerald-500" />
                  </div>
                </div>
                <h2 className="font-display text-4xl font-black text-white mb-4 glass-text">
                  Booking Cancelled
                </h2>
                <p className="text-lg text-gray-400 mb-8 max-w-md mx-auto">
                  Your request has been processed successfully. The professional has been notified.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Redirecting to dashboard...
                </div>
                <div className="mt-10">
                  <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 shadow-lg shadow-emerald-600/20">
                    <Link href="/customer/dashboard">Back to Dashboard</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  if (showConfirmation) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 section-hero py-12 lg:py-20">
          <div className="mx-auto max-w-2xl px-4 lg:px-8">
            <Card className="glass-card border-rose-500/20">
              <CardHeader>
                <CardTitle className="font-display text-3xl flex items-center gap-3 text-white">
                  <AlertTriangle className="h-8 w-8 text-rose-500" />
                  Final Confirmation
                </CardTitle>
                <p className="text-gray-400 mt-2">Are you sure you want to cancel this booking?</p>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="glass-card border-white/5 bg-white/5 rounded-xl p-6">
                  <p className="font-semibold text-gray-300 uppercase tracking-wider text-xs mb-4">Summary</p>
                  <div className="space-y-3">
                    <p className="text-white">
                      <span className="text-gray-500 mr-2">Service:</span> {bookingDetails?.service?.name || 'Electrical Work'}
                    </p>
                    <p className="text-white">
                      <span className="text-gray-500 mr-2">Scheduled:</span> {bookingDetails?.booking_date || 'March 25, 2026 at 2:00 PM'}
                    </p>
                    <p className="text-white">
                      <span className="text-gray-500 mr-2">Professional:</span> {bookingDetails?.professional?.username || 'John Smith'}
                    </p>
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6">
                  <p className="font-bold text-amber-500 text-sm uppercase tracking-widest mb-3">Important Policy</p>
                  <ul className="text-sm text-gray-400 space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="mt-1.5 h-1 w-1 rounded-full bg-amber-500" />
                      More than 24 hours before: Full refund to your original method.
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1.5 h-1 w-1 rounded-full bg-amber-500" />
                      Less than 24 hours before: 50% cancellation fee applies.
                    </li>
                  </ul>
                </div>

                <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-6">
                  <p className="text-sm font-semibold text-rose-500 uppercase tracking-widest mb-2">Selected Reason</p>
                  <p className="text-white font-medium">{reason}</p>
                  {additionalNotes && (
                    <p className="text-sm text-gray-400 mt-3 italic">"{additionalNotes}"</p>
                  )}
                </div>

                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-rose-500" />
                    <p className="text-sm font-medium text-rose-500">{error}</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5">
                  <Button
                    variant="outline"
                    className="flex-1 border-white/10 hover:bg-white/5 text-white"
                    onClick={() => setShowConfirmation(false)}
                    disabled={isLoading}
                  >
                    Go Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading || !reason}
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Confirm & Cancel"
                    )}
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

          <Card className="glass-card border-rose-500/20">
            <CardHeader>
              <CardTitle className="font-display text-4xl font-black flex items-center gap-3 text-white">
                <Trash2 className="h-8 w-8 text-rose-500" />
                Cancel Booking
              </CardTitle>
              <p className="text-gray-400 mt-2">Please tell us why you need to cancel this service. <strong className="text-primary">Logged in as: {user?.username} ({user?.role})</strong></p>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => { e.preventDefault(); setShowConfirmation(true); }} className="space-y-8">
                <div className="glass-card border-white/5 bg-white/5 rounded-xl p-6">
                  <p className="font-semibold text-gray-300 uppercase tracking-wider text-xs mb-4">Booking Details</p>
                  <div className="space-y-2">
                    <p className="text-xl font-bold text-white">Booking #{bookingId}</p>
                    <p className="text-primary font-medium">Loading details...</p>
                  </div>
                </div>

                <div>
                  <Label className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-4 block">Reason for Cancellation *</Label>
                  <div className="mt-4 grid gap-3">
                    {cancellationReasons.map(r => (
                      <label key={r} className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all duration-300 group ${reason === r ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'border-white/5 hover:border-white/20 hover:bg-white/5'}`}>
                        <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${reason === r ? 'border-primary bg-primary' : 'border-gray-600 group-hover:border-gray-400'}`}>
                          {reason === r && <div className="h-2.5 w-2.5 rounded-full bg-white" />}
                        </div>
                        <input
                          type="radio"
                          name="reason"
                          value={r}
                          checked={reason === r}
                          onChange={(e) => setReason(e.target.value)}
                          className="hidden"
                          required
                        />
                        <span className={`text-sm font-medium transition-colors ${reason === r ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>{r}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes" className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-2 block">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    rows={4}
                    className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300 resize-vertical"
                    placeholder="Tell us more about your cancellation reason (max 500 chars)..."
                  />
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
                  <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">Cancellation Policy</p>
                  <ul className="text-sm text-gray-400 space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="mt-1.5 h-1 w-1 rounded-full bg-primary" />
                      More than 24 hours before: Full refund
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1.5 h-1 w-1 rounded-full bg-primary" />
                      Less than 24 hours before: 50% refund
                    </li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-8 border-t border-white/5">
                  <Button variant="outline" asChild className="flex-1 border-white/10 hover:bg-white/5 text-white transition-all">
                    <Link href="/customer/dashboard">Nevermind, Keep It</Link>
                  </Button>
                  <Button
                    type="submit"
                    disabled={!reason || isLoading}
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-lg shadow-rose-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    Continue to Confirm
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
