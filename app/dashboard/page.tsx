import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export const metadata: Metadata = {
  title: "Dashboard - HomeServe",
  description: "View and manage your upcoming and past bookings.",
};

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <DashboardContent />
        </div>
      </main>
      <Footer />
    </div>
  );
}
