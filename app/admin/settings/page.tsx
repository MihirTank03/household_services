import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "System Settings - HomeServe Admin",
  description: "Configure platform settings.",
};

export default function AdminSettingsPage() {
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
              <Settings className="h-10 w-10 text-primary" />
              System Settings
            </h1>
            <p className="text-lg text-gray-400">
              Configure platform settings and preferences
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="text-white">Commission Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-gray-300">Platform Commission Rate (%)</Label>
                  <Input type="number" placeholder="15" className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary/50 transition-colors" />
                </div>
                <div className="space-y-2">
                  <Label className="font-semibold text-gray-300">Minimum Booking Amount ($)</Label>
                  <Input type="number" placeholder="25" className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary/50 transition-colors" />
                </div>
                <Button className="w-full bg-primary hover:opacity-90 shadow-lg shadow-primary/20">Save Changes</Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="text-white">Service Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="font-semibold text-gray-300">Active Categories</Label>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <input type="checkbox" defaultChecked id="cat1" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                      <label htmlFor="cat1" className="text-gray-300 text-sm cursor-pointer">Electrical</label>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <input type="checkbox" defaultChecked id="cat2" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                      <label htmlFor="cat2" className="text-gray-300 text-sm cursor-pointer">Plumbing</label>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <input type="checkbox" defaultChecked id="cat3" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                      <label htmlFor="cat3" className="text-gray-300 text-sm cursor-pointer">HVAC</label>
                    </div>
                  </div>
                </div>
                <Button className="w-full bg-secondary hover:opacity-90 shadow-lg shadow-secondary/20">Update Categories</Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="text-white">Email Notifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input type="checkbox" defaultChecked id="email1" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                    <label htmlFor="email1" className="text-gray-300 text-sm cursor-pointer">Send booking confirmations</label>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input type="checkbox" defaultChecked id="email2" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                    <label htmlFor="email2" className="text-gray-300 text-sm cursor-pointer">Send completion reminders</label>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input type="checkbox" defaultChecked id="email3" className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50" />
                    <label htmlFor="email3" className="text-gray-300 text-sm cursor-pointer">Daily admin reports</label>
                  </div>
                </div>
                <Button className="w-full bg-accent hover:opacity-90 shadow-lg shadow-accent/20">Update Preferences</Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="text-white">Platform Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <span className="text-sm font-medium text-emerald-500">Platform Status</span>
                  <span className="px-2 py-1 bg-emerald-500 text-white text-[10px] font-black uppercase rounded shadow-[0_0_10px_rgba(16,185,129,0.3)]">Active</span>
                </div>
                <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition-colors">Maintenance Mode</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
