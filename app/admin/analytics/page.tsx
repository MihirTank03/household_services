import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Analytics - HomeServe Admin",
  description: "View platform analytics and reports.",
};

export default function AdminAnalyticsPage() {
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
              <BarChart3 className="h-10 w-10 text-accent" />
              Analytics Report
            </h1>
            <p className="text-lg text-gray-400">
              Platform metrics and performance analytics
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-8">
            <Card className="glass-card border-white/5 hover:border-white/10 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-gray-200">Monthly Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary neon-glow-text">+24%</p>
                <p className="text-sm text-gray-400 mt-2">Compared to last month</p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5 hover:border-white/10 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-gray-200">Customer Satisfaction</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-secondary neon-glow-text">4.8/5</p>
                <p className="text-sm text-gray-400 mt-2">Average rating from reviews</p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5 hover:border-white/10 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-gray-200">Booking Success Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-accent neon-glow-text">98.5%</p>
                <p className="text-sm text-gray-400 mt-2">Completed vs. Total bookings</p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5 hover:border-white/10 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-gray-200">Average Response Time</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary neon-glow-text">2.3 hrs</p>
                <p className="text-sm text-gray-400 mt-2">Professional average response</p>
              </CardContent>
            </Card>
          </div>

          <Card className="glass-card border-white/5 hover:border-white/10 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-200">Peak Times</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-300">Monday - Friday 9 AM - 5 PM</p>
                  <div className="w-32 bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className="bg-primary h-2 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: "85%" }}></div>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-300">Saturday 10 AM - 4 PM</p>
                  <div className="w-32 bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className="bg-secondary h-2 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: "60%" }}></div>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-300">Sunday 12 PM - 8 PM</p>
                  <div className="w-32 bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className="bg-accent h-2 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]" style={{ width: "45%" }}></div>
                  </div>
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
