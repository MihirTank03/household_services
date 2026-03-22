import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Bookings - HomeServe Admin",
  description: "View and manage all platform bookings.",
};

export default function AdminBookingsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Button variant="ghost" asChild className="mb-6 hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="mb-12">
            <h1 className="font-display text-4xl font-black mb-2 flex items-center gap-3 glass-text">
              <Calendar className="h-10 w-10 text-secondary" />
              Manage Bookings
            </h1>
            <p className="text-lg text-gray-400">
              View, edit, and manage all service bookings on the platform
            </p>
          </div>

          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white">All Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-primary transition-colors">Electrical Work</p>
                    <p className="text-sm text-gray-400">Customer: John Doe</p>
                    <p className="text-sm text-gray-400">Professional: Jane Smith</p>
                    <p className="text-sm text-gray-400">Date: March 25, 2026</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold border border-amber-500/20">
                    Scheduled
                  </span>
                </div>

                <div className="flex items-start justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-secondary transition-colors">Plumbing Repair</p>
                    <p className="text-sm text-gray-400">Customer: Sarah Wilson</p>
                    <p className="text-sm text-gray-400">Professional: Mike Johnson</p>
                    <p className="text-sm text-gray-400">Date: March 28, 2026</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-semibold border border-blue-500/20">
                    Confirmed
                  </span>
                </div>

                <div className="flex items-start justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-emerald-500 transition-colors">Home Cleaning</p>
                    <p className="text-sm text-gray-400">Customer: Emma Davis</p>
                    <p className="text-sm text-gray-400">Professional: Sarah Williams</p>
                    <p className="text-sm text-gray-400">Date: April 1, 2026</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-semibold border border-emerald-500/20">
                    Completed
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
