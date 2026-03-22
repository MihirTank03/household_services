"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Calendar, DollarSign, Award, CheckCircle2, Bell, MapPin, Clock, XCircle } from "lucide-react";

export default function ProfessionalDashboardPage() {
  const [stats, setStats] = useState({
    upcoming_jobs: "...",
    avg_rating: "...",
    monthly_earnings: "...",
    completion_rate: "...",
    service_category: "...",
    is_verified: false,
  });
  const [bookings, setBookings] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const fetchData = async () => {
    /** Parse JSON only if the response actually contains JSON — prevents
     * "Unexpected token '<'" errors when Flask returns an HTML redirect. */
    const safeJson = async (res: Response) => {
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) return null;
      return res.json();
    };

    try {
      const [statsRes, bookingsRes, pendingRes] = await Promise.all([
        // Use session-based endpoint so it reads current_user from the Flask session
        fetch("http://localhost:5000/api/stats/professional", { credentials: "include" }),
        fetch("http://localhost:5000/api/professional/bookings", { credentials: "include" }),
        fetch("http://localhost:5000/api/professional/pending-requests", { credentials: "include" }),
      ]);

      if (statsRes.ok) {
        const statsData = await safeJson(statsRes);
        if (statsData) {
          setStats({
            upcoming_jobs: statsData.upcoming_jobs.toString(),
            avg_rating: `${statsData.avg_rating}/5`,
            monthly_earnings: `$${(statsData.monthly_earnings ?? 0).toLocaleString()}`,
            completion_rate: `${statsData.completion_rate}%`,
            service_category: statsData.service_category || "General",
            is_verified: statsData.is_verified,
          });
        }
      }

      if (bookingsRes.ok) {
        const bookingsData = await safeJson(bookingsRes);
        if (bookingsData) setBookings(bookingsData);
      }

      if (pendingRes.ok) {
        const pendingData = await safeJson(pendingRes);
        if (pendingData) setPendingRequests(pendingData);
      }
    } catch (error) {
      console.error("Failed to fetch professional data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleComplete = async (bookingId: number) => {
    try {
      const response = await fetch(`http://localhost:5000/professional/booking/${bookingId}/complete`, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to complete booking:", error);
    }
  };

  const handleAccept = async (bookingId: number) => {
    setAcceptingId(bookingId);
    try {
      const response = await fetch(`http://localhost:5000/api/professional/booking/${bookingId}/accept`, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        // Refresh everything — accepted booking moves from pending to active
        await fetchData();
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.error || "Could not accept booking. Please try again.");
      }
    } catch (error) {
      console.error("Failed to accept booking:", error);
    } finally {
      setAcceptingId(null);
    }
  };

  const handleCancelJob = async (bookingId: number) => {
    if (!confirm("Are you sure you want to cancel this job? The booking will go back to the pool for other professionals.")) return;
    setCancellingId(bookingId);
    try {
      const response = await fetch(`http://localhost:5000/api/professional/booking/${bookingId}/cancel`, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        await fetchData();
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.error || "Could not cancel booking.");
      }
    } catch (error) {
      console.error("Failed to cancel booking:", error);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          {/* Header */}
          <div className="mb-12">
            <h1 className="font-display text-4xl font-black text-white mb-2">
              Professional Dashboard
            </h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-bold border border-secondary/20">
                Type: {stats.service_category}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-bold border ${stats.is_verified
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  }`}
              >
                {stats.is_verified ? "✓ Verified" : "⏳ Pending Verification"}
              </span>
            </div>
            {!stats.is_verified && stats.is_verified !== undefined && (
              <p className="mt-3 text-sm text-amber-400/80 bg-amber-500/5 border border-amber-500/10 rounded-lg px-4 py-2 inline-block">
                Your account is awaiting admin approval. You can browse open requests but cannot accept jobs yet.
              </p>
            )}
            <p className="text-lg text-gray-400 mt-4">
              Manage your services, bookings, and earnings
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-secondary/20 hover:shadow-lg hover:shadow-secondary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Upcoming Jobs</CardTitle>
                <div className="p-1.5 rounded-lg bg-secondary/10 border border-secondary/20">
                  <Calendar className="h-4 w-4 text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.upcoming_jobs}</div>
                <p className="text-xs text-gray-500 mt-1">Next 7 days</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-amber-500/20 hover:shadow-lg hover:shadow-amber-500/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Rating</CardTitle>
                <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Star className="h-4 w-4 text-amber-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.avg_rating}</div>
                <p className="text-xs text-gray-500 mt-1">From live reviews</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Earnings (80%)</CardTitle>
                <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.monthly_earnings}</div>
                <p className="text-xs text-gray-500 mt-1">Completed jobs</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Completion Rate</CardTitle>
                <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <Award className="h-4 w-4 text-emerald-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.completion_rate}</div>
                <p className="text-xs text-gray-500 mt-1">All processed jobs</p>
              </CardContent>
            </Card>
          </div>

          {/* Pending Requests Section */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-white/[0.01]">
              <CardTitle className="font-display text-2xl text-white flex items-center gap-3">
                <Bell className="h-6 w-6 text-amber-400" />
                New Requests
                {pendingRequests.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400 text-sm font-bold border border-amber-400/30">
                    {pendingRequests.length}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="py-10 text-center text-gray-500">Loading requests…</div>
              ) : pendingRequests.length === 0 ? (
                <div className="py-12 text-center text-gray-500">No new requests at the moment.</div>
              ) : (
                <div className="divide-y divide-white/5">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-lg text-white">{req.service_name}</h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400">
                          <span>Customer: <span className="text-gray-300">{req.customer_name}</span></span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span className="text-gray-300">{req.date}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            <span className="text-gray-300">{req.time}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="text-gray-300">{req.address}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-emerald-400 font-bold text-lg">₹{req.price}</span>
                        {stats.is_verified ? (
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-primary to-blue-400 text-white font-bold h-9 px-5 hover:opacity-90 transition-all"
                            onClick={() => handleAccept(req.id)}
                            disabled={acceptingId === req.id}
                          >
                            {acceptingId === req.id ? "Accepting…" : "Accept Job"}
                          </Button>
                        ) : (
                          <span className="text-xs text-amber-400/70 italic">Verification required</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Jobs Section */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-white/[0.01]">
              <CardTitle className="font-display text-2xl text-white flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                Active Jobs
                {bookings.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-sm font-bold border border-primary/30">
                    {bookings.length}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {bookings.length === 0 ? (
                <div className="py-12 text-center text-gray-500">
                  No active jobs at the moment.
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-lg text-white">{booking.service_name}</h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400">
                          <span>Customer: <span className="text-gray-300">{booking.customer_name}</span></span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span className="text-gray-300">{booking.date}</span>
                          </span>
                          {booking.time && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              <span className="text-gray-300">{booking.time}</span>
                            </span>
                          )}
                          {booking.address && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              <span className="text-gray-300">{booking.address}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-emerald-400 font-bold text-lg">₹{booking.price}</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${booking.status === "accepted"
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            }`}
                        >
                          {booking.status.toUpperCase()}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 font-bold h-9"
                          onClick={() => handleCancelJob(booking.id)}
                          disabled={cancellingId === booking.id}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          {cancellingId === booking.id ? "Cancelling…" : "Cancel Job"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Button className="bg-gradient-to-r from-primary to-blue-400 text-white font-bold hover:shadow-lg hover:shadow-primary/20 transition-all" asChild>
                  <Link href="/professional/dashboard">View Upcoming Jobs</Link>
                </Button>
                <Button className="bg-gradient-to-r from-secondary to-teal-400 text-white font-bold hover:shadow-lg hover:shadow-secondary/20 transition-all" asChild>
                  <Link href="/">Earnings Report</Link>
                </Button>
                <Button className="bg-gradient-to-r from-amber-500 to-orange-400 text-white font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all" asChild>
                  <Link href="/">My Reviews</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/profile">Edit Profile</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/">Service Details</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/contact">Support</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="text-center">
            <Button variant="ghost" asChild className="text-gray-400 hover:text-white hover:bg-white/5">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
