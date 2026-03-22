import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Users - HomeServe Admin",
  description: "View and manage all platform users.",
};

export default function AdminUsersPage() {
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
              <Users className="h-10 w-10 text-primary" />
              Manage Users
            </h1>
            <p className="text-lg text-gray-400">
              View, search, and manage all registered users on the platform
            </p>
          </div>

          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white">All Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-primary transition-colors">John Doe</p>
                    <p className="text-sm text-gray-400">john.doe@example.com • Customer</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 text-white">Edit</Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-primary transition-colors">Jane Smith</p>
                    <p className="text-sm text-gray-400">jane.smith@example.com • Professional</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 text-white">Edit</Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-white/5 rounded-xl hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="font-semibold text-white group-hover:text-primary transition-colors">Mike Johnson</p>
                    <p className="text-sm text-gray-400">mike.j@example.com • Professional</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 text-white">Edit</Button>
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
