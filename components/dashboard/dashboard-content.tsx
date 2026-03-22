"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarDays, Clock, MapPin, MoreVertical,
  Plus, History, AlertCircle, Loader2, Bell, CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Booking {
  id: number;
  service_name: string;
  date: string;
  time: string;
  address: string;
  status: string;
  professional: string | null;
  price: number;
}

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  pending: { label: "Awaiting Professional", cls: "border-amber-400/20 bg-amber-400/10 text-amber-400" },
  accepted: { label: "Accepted", cls: "border-primary/20 bg-primary/10 text-primary" },
  confirmed: { label: "Confirmed", cls: "border-primary/20 bg-primary/10 text-primary" },
  completed: { label: "Completed", cls: "border-emerald-400/20 bg-emerald-400/10 text-emerald-400" },
  cancelled: { label: "Cancelled", cls: "border-destructive/20 bg-destructive/10 text-destructive" },
};

const ACTIVE_STATUSES = ["pending", "accepted", "confirmed"];

function BookingCard({ booking, onCancel, onComplete }: { booking: Booking; onCancel: (id: number) => void; onComplete: (id: number) => void }) {
  const st = STATUS_MAP[booking.status] ?? { label: booking.status, cls: "border-white/10 bg-white/5 text-gray-400" };
  const isActive = ACTIVE_STATUSES.includes(booking.status);

  return (
    <div className="rounded-xl border border-border/50 bg-card p-5 transition-all duration-200 hover:border-border">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-display font-semibold text-foreground text-lg">{booking.service_name}</h3>
          <p className="mt-0.5 font-mono text-sm text-muted-foreground">#{booking.id}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <Badge variant="outline" className={st.cls}>{st.label}</Badge>
          {isActive && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Booking options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="border-border/50 bg-card">
                {booking.status === "accepted" && (
                  <DropdownMenuItem onClick={() => onComplete(booking.id)}>
                    <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
                    Mark Complete & Pay
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onCancel(booking.id)}>
                  Cancel Booking
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-primary" />
          {booking.date}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-secondary" />
          {booking.time}
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-accent" />
          {booking.address}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 text-sm">
        {booking.professional ? (
          <span className="text-muted-foreground">
            Professional: <span className="font-medium text-foreground">{booking.professional}</span>
          </span>
        ) : booking.status === "pending" ? (
          <span className="flex items-center gap-1.5 text-amber-400/80 italic">
            <Bell className="h-3.5 w-3.5" />
            Waiting for a professional to accept…
          </span>
        ) : null}
        {booking.status === "accepted" && (
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
            onClick={() => onComplete(booking.id)}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark Complete & Pay
          </Button>
        )}
        {booking.price > 0 && (
          <span className="text-muted-foreground">
            Price: <span className="font-medium text-emerald-400">₹{booking.price}</span>
          </span>
        )}
      </div>
    </div>
  );
}

export function DashboardContent() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [completeId, setCompleteId] = useState<number | null>(null);
  const [completing, setCompleting] = useState(false);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch("http://localhost:5000/api/customer/bookings", {
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: "include"
      });
      const ct = res.headers.get("content-type") || "";
      if (res.ok && ct.includes("application/json")) {
        setBookings(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch bookings", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const upcoming = bookings.filter((b) => ACTIVE_STATUSES.includes(b.status));
  const past = bookings.filter((b) => b.status === "completed" || b.status === "cancelled");

  const handleCancel = (id: number) => setCancelId(id);
  const handleComplete = (id: number) => setCompleteId(id);

  const confirmComplete = async () => {
    if (!completeId) return;
    setCompleting(true);
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${completeId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Payment of $${data.total_price} processed! Professional earned $${data.professional_earnings}.`);
        setBookings((prev) => prev.map((b) => b.id === completeId ? { ...b, status: "completed" } : b));
      } else {
        toast.error(data.error || "Failed to complete booking");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setCompleting(false);
      setCompleteId(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelId) return;
    try {
      await fetch(`http://localhost:5000/api/bookings/${cancelId}/cancel`, {
        method: "POST", credentials: "include",
      });
    } catch { }
    // Optimistically update UI
    setBookings((prev) => prev.map((b) => b.id === cancelId ? { ...b, status: "cancelled" } : b));
    setCancelId(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">My Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Manage your bookings and service history.</p>
        </div>
        <Button className="bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90 glow-sm" asChild>
          <Link href="/services">
            <Plus className="mr-2 h-4 w-4" />
            New Booking
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{upcoming.length}</p>
              <p className="text-sm text-muted-foreground">Upcoming</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400">
              <History className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{bookings.filter((b) => b.status === "completed").length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{bookings.filter((b) => b.status === "cancelled").length}</p>
              <p className="text-sm text-muted-foreground">Cancelled</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Tabs */}
      <Tabs defaultValue="upcoming" className="mt-8">
        <TabsList className="bg-muted">
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="history">History ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-6">
          {upcoming.length > 0 ? (
            <div className="flex flex-col gap-4">
              {upcoming.map((b) => <BookingCard key={b.id} booking={b} onCancel={handleCancel} onComplete={handleComplete} />)}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border/50 bg-card p-12 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">No upcoming bookings</h3>
              <p className="mt-2 text-sm text-muted-foreground">Book a service to get started.</p>
              <Button className="mt-4 bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90" asChild>
                <Link href="/booking">Book a Service</Link>
              </Button>
            </div>
          )}
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          {past.length > 0 ? (
            <div className="flex flex-col gap-4">
              {past.map((b) => <BookingCard key={b.id} booking={b} onCancel={handleCancel} onComplete={handleComplete} />)}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border/50 bg-card p-12 text-center">
              <History className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">No booking history</h3>
              <p className="mt-2 text-sm text-muted-foreground">Your completed bookings will appear here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={cancelId !== null} onOpenChange={(open) => !open && setCancelId(null)}>
        <AlertDialogContent className="border-border/50 bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Cancel Booking?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border/50 bg-transparent text-foreground hover:bg-muted hover:text-foreground">Keep Booking</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCancel} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Complete & Pay Confirmation */}
      <AlertDialog open={completeId !== null} onOpenChange={(open) => !open && setCompleteId(null)}>
        <AlertDialogContent className="border-border/50 bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-500" />
              Mark Complete & Pay
            </AlertDialogTitle>
            <AlertDialogDescription>
              Confirm that the service has been completed. Payment of
              <span className="font-bold text-emerald-400"> ${bookings.find(b => b.id === completeId)?.price || 0}</span> will be processed.
              <br />
              <span className="text-xs text-muted-foreground mt-1 block">80% goes to the professional, 20% platform fee.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border/50 bg-transparent text-foreground hover:bg-muted hover:text-foreground" disabled={completing}>Go Back</AlertDialogCancel>
            <AlertDialogAction onClick={confirmComplete} disabled={completing} className="bg-emerald-600 text-white hover:bg-emerald-500">
              {completing ? "Processing..." : "Confirm & Pay"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
