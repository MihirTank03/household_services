"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3, Users, Calendar, TrendingUp,
  CheckCircle, DollarSign, Star, ShieldCheck,
  Loader2, Briefcase
} from "lucide-react";

interface CompletedBooking {
  id: number;
  service_name: string;
  customer_name: string;
  professional_name: string;
  date: string;
  completed_at: string;
  total_price: number;
  professional_earnings: number;
  admin_commission: number;
}

interface ProfessionalInfo {
  id: number;
  username: string;
  email: string;
  phone: string;
  service_category: string;
  experience_years: number;
  rating: number;
  total_jobs: number;
  verified: boolean;
  total_earnings: number;
  is_active: boolean;
  joined: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    total_users: "...",
    active_bookings: "...",
    revenue: "...",
    completion_rate: "..."
  });
  const [completedBookings, setCompletedBookings] = useState<CompletedBooking[]>([]);
  const [professionals, setProfessionals] = useState<ProfessionalInfo[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingProfessionals, setLoadingProfessionals] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const safeJson = async (res: Response) => {
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) return null;
        return res.json();
      };

      try {
        const [statsRes, bookingsRes, profRes] = await Promise.all([
          fetch("http://localhost:5000/api/admin/stats", { credentials: "include" }),
          fetch("http://localhost:5000/api/admin/completed-bookings", { credentials: "include" }),
          fetch("http://localhost:5000/api/admin/professionals", { credentials: "include" }),
        ]);

        if (statsRes.ok) {
          const data = await safeJson(statsRes);
          if (data) {
            setStats({
              total_users: data.total_users.toLocaleString(),
              active_bookings: data.active_bookings.toLocaleString(),
              revenue: `₹${data.revenue.toLocaleString()}`,
              completion_rate: `${data.completion_rate}%`
            });
          }
        }

        if (bookingsRes.ok) {
          const data = await safeJson(bookingsRes);
          if (data) setCompletedBookings(data);
        }

        if (profRes.ok) {
          const data = await safeJson(profRes);
          if (data) setProfessionals(data);
        }
      } catch (error) {
        console.error("Failed to fetch admin data:", error);
      } finally {
        setLoadingBookings(false);
        setLoadingProfessionals(false);
      }
    };
    fetchAll();

    // Set up real-time polling every 30 seconds
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          {/* Header */}
          <div className="mb-12">
            <h1 className="font-display text-4xl font-black text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-lg text-gray-400">
              Manage users, bookings, platform analytics, and revenue
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Total Users</CardTitle>
                <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                  <Users className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.total_users}</div>
                <p className="text-xs text-secondary mt-1">All registered users</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-secondary/20 hover:shadow-lg hover:shadow-secondary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Active Bookings</CardTitle>
                <div className="p-1.5 rounded-lg bg-secondary/10 border border-secondary/20">
                  <Calendar className="h-4 w-4 text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.active_bookings}</div>
                <p className="text-xs text-secondary mt-1">Pending & accepted</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-amber-500/20 hover:shadow-lg hover:shadow-amber-500/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Commission (20%)</CardTitle>
                <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <TrendingUp className="h-4 w-4 text-amber-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.revenue}</div>
                <p className="text-xs text-secondary mt-1">From completed services</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Completion Rate</CardTitle>
                <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <BarChart3 className="h-4 w-4 text-emerald-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.completion_rate}</div>
                <p className="text-xs text-secondary mt-1">Overall performance</p>
              </CardContent>
            </Card>
          </div>

          {/* Completed Services Log */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-white/[0.01]">
              <CardTitle className="font-display text-2xl text-white flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-emerald-400" />
                Completed Services Log
                {completedBookings.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-400 text-sm font-bold border border-emerald-400/30">
                    {completedBookings.length}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loadingBookings ? (
                <div className="py-10 text-center text-gray-500">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  Loading completed services...
                </div>
              ) : completedBookings.length === 0 ? (
                <div className="py-12 text-center text-gray-500">No completed services yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-white/[0.02] border-b border-white/5">
                      <tr className="text-gray-400 text-xs uppercase tracking-wider">
                        <th className="text-left p-4 font-semibold">#</th>
                        <th className="text-left p-4 font-semibold">Service</th>
                        <th className="text-left p-4 font-semibold">Customer</th>
                        <th className="text-left p-4 font-semibold">Professional</th>
                        <th className="text-left p-4 font-semibold">Date</th>
                        <th className="text-right p-4 font-semibold">Total</th>
                        <th className="text-right p-4 font-semibold">Pro (80%)</th>
                        <th className="text-right p-4 font-semibold">Commission (20%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {completedBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-4 font-mono text-gray-500">#{b.id}</td>
                          <td className="p-4 text-white font-medium">{b.service_name}</td>
                          <td className="p-4 text-gray-300">{b.customer_name}</td>
                          <td className="p-4 text-gray-300">{b.professional_name}</td>
                          <td className="p-4 text-gray-400">{b.completed_at}</td>
                          <td className="p-4 text-right text-white font-bold">₹{b.total_price}</td>
                          <td className="p-4 text-right text-blue-400">₹{b.professional_earnings}</td>
                          <td className="p-4 text-right text-emerald-400 font-bold">₹{b.admin_commission}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-white/[0.02] border-t border-white/10">
                      <tr className="font-bold">
                        <td colSpan={5} className="p-4 text-gray-400 uppercase text-xs tracking-wider">Totals</td>
                        <td className="p-4 text-right text-white">₹{completedBookings.reduce((s, b) => s + b.total_price, 0).toFixed(2)}</td>
                        <td className="p-4 text-right text-blue-400">₹{completedBookings.reduce((s, b) => s + b.professional_earnings, 0).toFixed(2)}</td>
                        <td className="p-4 text-right text-emerald-400">₹{completedBookings.reduce((s, b) => s + b.admin_commission, 0).toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Professionals List */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-white/[0.01]">
              <CardTitle className="font-display text-2xl text-white flex items-center gap-3">
                <Briefcase className="h-6 w-6 text-primary" />
                All Professionals
                {professionals.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-sm font-bold border border-primary/30">
                    {professionals.length}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loadingProfessionals ? (
                <div className="py-10 text-center text-gray-500">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  Loading professionals...
                </div>
              ) : professionals.length === 0 ? (
                <div className="py-12 text-center text-gray-500">No professionals registered yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-white/[0.02] border-b border-white/5">
                      <tr className="text-gray-400 text-xs uppercase tracking-wider">
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Category</th>
                        <th className="text-center p-4 font-semibold">Rating</th>
                        <th className="text-center p-4 font-semibold">Jobs</th>
                        <th className="text-center p-4 font-semibold">Status</th>
                        <th className="text-right p-4 font-semibold">Earnings (80%)</th>
                        <th className="text-left p-4 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {professionals.map((p) => (
                        <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-4">
                            <div>
                              <span className="text-white font-medium">{p.username}</span>
                              <p className="text-xs text-gray-500">{p.email}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 capitalize">
                              {p.service_category}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Star className="h-3.5 w-3.5 text-amber-400" />
                              <span className="text-white font-bold">{p.rating || 0}</span>
                            </div>
                          </td>
                          <td className="p-4 text-center text-white font-bold">{p.total_jobs || 0}</td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${p.verified
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              }`}>
                              {p.verified && <ShieldCheck className="h-3 w-3" />}
                              {p.verified ? "Verified" : "Pending"}
                            </span>
                          </td>
                          <td className="p-4 text-right text-emerald-400 font-bold">₹{p.total_earnings.toFixed(2)}</td>
                          <td className="p-4 text-gray-400">{p.joined}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
                  <Link href="/admin/users">View All Users</Link>
                </Button>
                <Button className="bg-gradient-to-r from-secondary to-teal-400 text-white font-bold hover:shadow-lg hover:shadow-secondary/20 transition-all" asChild>
                  <Link href="/admin/bookings">Manage Bookings</Link>
                </Button>
                <Button className="bg-gradient-to-r from-amber-500 to-orange-400 text-white font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all" asChild>
                  <Link href="/admin/analytics">Analytics Report</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/admin/professionals">Verify Professionals</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/admin/settings">System Settings</Link>
                </Button>
                <Button variant="outline" className="font-semibold border-white/10 text-gray-300 hover:bg-white/5 hover:text-white" asChild>
                  <Link href="/profile">My Profile</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Back */}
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
