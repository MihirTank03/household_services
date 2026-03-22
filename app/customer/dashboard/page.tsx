"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRequireAuth, clearAuthCache } from '@/hooks/use-auth';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle2, AlertCircle, Plus, Edit, Calendar, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const getAvailableActions = (status: string) => ({
  canEdit: ['pending', 'scheduled'].includes(status),
  canReschedule: ['pending', 'scheduled'].includes(status),
  canCancel: ['pending', 'scheduled', 'confirmed'].includes(status),
});

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useRequireAuth();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ upcoming: 0, completed: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated === false || !user) return;

    fetchBookings();
  }, [isAuthenticated, user]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const flaskUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${flaskUrl}/api/bookings`, {
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('authToken');
          clearAuthCache();
          router.push('/login');
          return;
        }
        const err = await response.json();
        throw new Error(err.error || 'Failed to load bookings');
      }

      const data = await response.json();
      setBookings(data.bookings || []);

      // Calculate stats
      const upcoming = data.bookings?.filter((b) =>
        ['scheduled', 'pending', 'confirmed'].includes(b.status)
      ).length || 0;
      const completed = data.bookings?.filter((b) => b.status === 'completed').length || 0;
      const totalSpent = data.bookings?.reduce((sum, b) => sum + (b.price || 0), 0) || 0;

      setStats({ upcoming, completed, totalSpent });
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError(err.message);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated === false) return null;
  if (isAuthenticated === null || loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 section-hero py-12 lg:py-20 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-xl text-gray-400">Loading dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-12">
            <h1 className="font-display text-4xl font-black text-white mb-2">
              My Bookings ({bookings.length})
            </h1>
            <p className="text-lg text-gray-400">
              Manage your home service bookings • <span className="font-semibold text-primary">Logged in as {user?.username}</span>
            </p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl">
              <p className="text-rose-400">Error: {error}</p>
              <Button variant="outline" onClick={fetchBookings} className="mt-2">
                Retry
              </Button>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-secondary/20 hover:shadow-lg hover:shadow-secondary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Upcoming</CardTitle>
                <div className="p-1.5 rounded-lg bg-secondary/10 border border-secondary/20">
                  <Clock className="h-4 w-4 text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.upcoming}</div>
                <p className="text-xs text-gray-500 mt-1">Scheduled services</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Completed</CardTitle>
                <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">{stats.completed}</div>
                <p className="text-xs text-gray-500 mt-1">Past services</p>
              </CardContent>
            </Card>

            <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.06] hover:border-amber-500/20 hover:shadow-lg hover:shadow-amber-500/5 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-300">Total Spent</CardTitle>
                <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-white">₹{stats.totalSpent.toLocaleString()}</div>
                <p className="text-xs text-gray-500 mt-1">Lifetime spending</p>
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-white">Book a Service</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="bg-gradient-to-r from-primary to-blue-400 text-white font-bold w-full hover:shadow-lg hover:shadow-primary/20 transition-all" asChild>
                <Link href="/services" className="flex items-center justify-center gap-2">
                  <Plus className="h-5 w-5" />
                  New Booking
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Bookings List */}
          <Card className="border-white/8 bg-white/[0.03] backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-white">Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {bookings.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-gray-400 text-lg mb-4">No bookings yet</p>
                  <Button asChild>
                    <Link href="/services">Browse Services</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => {
                    const actions = getAvailableActions(booking.status);
                    return (
                      <div key={booking.id} className="p-4 border border-white/8 rounded-xl hover:bg-white/[0.03] transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <p className="font-semibold text-white">{booking.service_name}</p>
                            <p className="text-sm text-gray-500 mt-1">
                              {booking.date} at {booking.time}
                            </p>
                            <p className="text-sm text-gray-500">
                              Pro: {booking.professional_name || 'Not assigned'} • ₹{booking.price}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ml-4 ${booking.status === 'scheduled' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            booking.status === 'confirmed' ? 'bg-primary/10 text-primary border-primary/20' :
                              booking.status === 'pending' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                                'bg-gray-500/10 text-gray-400 border-gray-500/20'
                            }`}>
                            {booking.status}
                          </span>
                        </div>
                        <div className="flex gap-2 pt-3 border-t border-white/5">
                          {actions.canEdit && (
                            <Button size="sm" variant="outline" asChild className="flex-1 text-xs">
                              <Link href={`/customer/bookings/${booking.id}/edit`}>
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Link>
                            </Button>
                          )}
                          {actions.canReschedule && (
                            <Button size="sm" variant="outline" asChild className="flex-1 text-xs">
                              <Link href={`/customer/bookings/${booking.id}/reschedule`}>
                                <Calendar className="h-3 w-3 mr-1" />
                                Reschedule
                              </Link>
                            </Button>
                          )}
                          {actions.canCancel && (
                            <Button size="sm" variant="outline" asChild className="flex-1 text-xs border-red-500/20 text-red-400 hover:bg-red-500/10">
                              <Link href={`/customer/bookings/${booking.id}/cancel`}>
                                <Trash2 className="h-3 w-3 mr-1" />
                                Cancel
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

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
