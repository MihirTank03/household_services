"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LoginForm } from "@/components/auth/login-form";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Shield, Users, Wrench } from "lucide-react";

const roleInfo = [
  {
    id: "customer",
    label: "Customer",
    title: "I'm Looking for Services",
    description: "Book professional services for your home",
    icon: Users,
    selectedBorder: "border-primary/40",
    selectedBg: "bg-primary/5",
    badgeColor: "bg-primary/10 text-primary border-primary/20"
  },
  {
    id: "professional",
    label: "Service Professional",
    title: "I Provide Services",
    description: "Manage your service offerings and bookings",
    icon: Wrench,
    selectedBorder: "border-teal-500/40",
    selectedBg: "bg-teal-500/5",
    badgeColor: "bg-teal-500/10 text-teal-400 border-teal-500/20"
  },
  {
    id: "admin",
    label: "Admin",
    title: "Platform Management",
    description: "Manage the platform and handle operations",
    icon: Shield,
    selectedBorder: "border-amber-500/40",
    selectedBg: "bg-amber-500/5",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20"
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, user, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<"customer" | "professional" | "admin">("customer");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // If the user is already authenticated, redirect them to their dashboard
    if (!loading && isAuthenticated && user?.role) {
      router.push(`/${user.role}/dashboard`);
    }
  }, [isAuthenticated, user, loading, router]);

  if (!isClient) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 section-hero">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/30">
                      <Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Welcome to HomeServe</h1>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <p className="text-gray-400">Loading...</p>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 section-hero">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Left side - Role selection and info */}
            <div className="flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/30">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-white">Welcome to HomeServe</h1>
                </div>
                <p className="text-lg text-gray-400">
                  Connect with trusted service professionals
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-300">Select your account type:</p>
                <div className="space-y-2">
                  {roleInfo.map((role) => {
                    const RoleIcon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        onClick={() => setSelectedRole(role.id as any)}
                        className={`relative w-full rounded-xl border-2 p-4 text-left transition-all ${isSelected
                          ? `${role.selectedBorder} ${role.selectedBg} shadow-md`
                          : "border-white/8 hover:border-white/15 hover:bg-white/[0.03]"
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`rounded-lg p-2 ${isSelected ? role.badgeColor : "bg-white/5 text-gray-400 border border-white/10"}`}>
                            <RoleIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">{role.title}</div>
                            <div className="text-sm text-gray-500">{role.description}</div>
                          </div>
                          {isSelected && (
                            <Badge className="absolute right-4 top-4 bg-primary text-white border-0">Selected</Badge>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/8 p-4 space-y-3">
                <h3 className="font-semibold text-white">Benefits of HomeServe</h3>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li className="flex gap-2">
                    <span className="text-secondary font-bold">✓</span>
                    <span>Verified and trusted professionals</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-secondary font-bold">✓</span>
                    <span>24/7 customer support</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-secondary font-bold">✓</span>
                    <span>Secure payment and ratings</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-secondary font-bold">✓</span>
                    <span>Easy booking and scheduling</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right side - Login form */}
            <div className="flex items-center">
              <LoginForm selectedRole={selectedRole} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
