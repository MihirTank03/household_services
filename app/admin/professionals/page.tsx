"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, ArrowLeft, Loader2, FileText, User as UserIcon, Award } from "lucide-react";

interface PendingProfessional {
  id: number;
  user_id: number;
  username: string;
  email: string;
  phone: string;
  service_category: string;
  experience_years: number;
  documents: string;
  status: string;
}

export default function AdminVerifyProfilesPage() {
  const [professionals, setProfessionals] = useState<PendingProfessional[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchPending = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/professionals/pending", {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setProfessionals(data);
      }
    } catch (error) {
      console.error("Failed to fetch pending professionals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (profId: number, action: 'approve' | 'reject') => {
    setActionLoading(profId);
    try {
      const response = await fetch(`http://localhost:5000/api/admin/professionals/${profId}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ action })
      });
      if (response.ok) {
        // Remove from list or refresh
        setProfessionals(prev => prev.filter(p => p.id !== profId));
      }
    } catch (error) {
      console.error(`Failed to ${action} professional:`, error);
    } finally {
      setActionLoading(null);
    }
  };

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
            <h1 className="font-display text-4xl font-black mb-2 glass-text">
              Verify Professionals
            </h1>
            <p className="text-lg text-gray-400">
              Review and approve professional account requests
            </p>
          </div>

          <div className="grid gap-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="h-12 w-12 animate-spin mb-4 text-primary" />
                <p>Loading pending verification requests...</p>
              </div>
            ) : professionals.length === 0 ? (
              <Card className="glass-card border-white/5 bg-white/5 py-12 text-center">
                <div className="flex flex-col items-center">
                  <CheckCircle className="h-16 w-16 text-emerald-500/20 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">All Caught Up!</h3>
                  <p className="text-gray-400">There are no pending professional verifications at this time.</p>
                </div>
              </Card>
            ) : (
              professionals.map((prof) => (
                <Card key={prof.id} className="glass-card border-amber-500/20 hover:border-amber-500/40 transition-all duration-300">
                  <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                      <CardTitle className="text-white flex items-center gap-2 capitalize">
                        <UserIcon className="h-5 w-5 text-secondary" />
                        {prof.username} - {prof.service_category}
                      </CardTitle>
                      <p className="text-sm text-gray-400 mt-2">
                        📧 {prof.email} {prof.phone && `• 📱 ${prof.phone}`}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold border border-amber-500/20">
                      Pending
                    </span>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-400 mb-4 flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" />
                      {prof.experience_years} years experience
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => handleAction(prof.id, 'approve')}
                        disabled={actionLoading === prof.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 h-10 px-6"
                      >
                        {actionLoading === prof.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleAction(prof.id, 'reject')}
                        disabled={actionLoading === prof.id}
                        className="bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20 h-10 px-6"
                      >
                        {actionLoading === prof.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                        Reject
                      </Button>
                      {prof.documents && (
                        <Button variant="outline" asChild className="border-white/10 hover:bg-white/5 text-white h-10 px-4">
                          <a href={`http://localhost:5000/${prof.documents}`} target="_blank" rel="noopener noreferrer">
                            <FileText className="h-4 w-4 mr-2" />
                            View Resume
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

