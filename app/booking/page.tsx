"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/use-auth";
import { Suspense } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BookingForm } from "@/components/booking/booking-form";

export default function BookingPage() {
  const { isAuthenticated, user } = useRequireAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "customer") {
      // Professionals and admins cannot book services
      if (user.role === "professional") {
        router.replace("/professional/dashboard");
      } else {
        router.replace("/");
      }
    }
  }, [user, router]);

  if (isAuthenticated === null || (user && user.role !== "customer")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0e1a]">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">
            {user && user.role === "professional"
              ? "Professionals cannot book services. Redirecting…"
              : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="relative flex-1 py-12 lg:py-20 section-hero">
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Book a{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300">
                Service
              </span>
            </h1>
            <p className="mt-3 text-gray-400">
              Complete the steps below to schedule your home service.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="text-center text-gray-400">
                Loading...
              </div>
            }
          >
            <BookingForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
