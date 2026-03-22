"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useRequireAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import {
    User as UserIcon,
    Mail,
    Phone,
    ShieldCheck,
    Calendar,
    Award,
    Star,
    MapPin,
    Briefcase,
    Clock,
    Loader2,
    ExternalLink,
    ChevronRight,
    Pencil,
    Save,
    X,
    Key
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export default function ProfilePage() {
    const { isAuthenticated, user: authUser } = useRequireAuth();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<any>({});

    // Password update state
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordForm.new_password !== passwordForm.confirm_password) {
            toast.error('New passwords do not match');
            return;
        }

        setIsUpdatingPassword(true);
        try {
            const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
            const res = await fetch(`${flaskUrl}/api/user/password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    current_password: passwordForm.current_password,
                    new_password: passwordForm.new_password
                })
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.error || 'Failed to update password');
            }

            toast.success(data.message || 'Password updated successfully');
            setIsPasswordDialogOpen(false);
            setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsUpdatingPassword(false);
        }
    };


    useEffect(() => {
        if (isAuthenticated === true) {
            fetchProfile();
        }
    }, [isAuthenticated]);

    const fetchProfile = async () => {
        try {
            const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
            const response = await fetch(`${flaskUrl}/api/profile`, {
                credentials: "include",
            });
            if (response.ok) {
                const data = await response.json();
                setProfile(data);
                setForm(data);
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

            const formData = new FormData();
            Object.keys(form).forEach(key => {
                if (form[key] !== null && form[key] !== undefined) {
                    formData.append(key, form[key]);
                }
            });

            const res = await fetch(`${flaskUrl}/api/profile`, {
                method: "PUT",
                credentials: "include",
                body: formData,
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setProfile(data.profile);
                setForm(data.profile);
                setEditing(false);
                toast.success("Profile updated successfully!");
            } else {
                toast.error(data.error || "Failed to update profile");
            }
        } catch {
            toast.error("Network error. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setForm(profile);
        setEditing(false);
    };

    if (isAuthenticated === null || loading) {
        return (
            <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-1 section-hero py-12 lg:py-20 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
                        <p className="text-xl text-gray-400 font-medium">Loading your profile...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 section-hero py-12 lg:py-20">
                <div className="mx-auto max-w-5xl px-4 lg:px-8">
                    {/* Hero Section */}
                    <div className="mb-12 relative">
                        <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl opacity-20 animate-pulse" />
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl opacity-20 animate-pulse" />

                        <div className="flex flex-col md:flex-row items-center gap-8 glass-card border-white/5 p-8 relative overflow-hidden">
                            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl shadow-primary/20 relative group">
                                <UserIcon className="h-12 w-12 text-white transition-transform group-hover:scale-110" />
                                <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 border-2 border-[#0a0e1a]">
                                    <ShieldCheck className="h-4 w-4 text-white" />
                                </div>
                            </div>

                            <div className="text-center md:text-left">
                                <h1 className="font-display text-4xl font-black text-white mb-2 tracking-tight">
                                    {profile?.username}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                    <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold border border-primary/20 capitalize shadow-sm">
                                        {profile?.role}
                                    </span>
                                    <span className="flex items-center gap-1.5 text-gray-400 text-sm font-medium">
                                        <Calendar className="h-4 w-4" />
                                        Joined {profile?.created_at.split(' ')[0]}
                                    </span>
                                </div>
                            </div>

                            <div className="md:ml-auto flex gap-3">
                                {!editing ? (
                                    <Button
                                        onClick={() => setEditing(true)}
                                        className="bg-gradient-to-r from-primary to-blue-400 text-white font-semibold px-6 transition-all active:scale-95"
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Edit Profile
                                    </Button>
                                ) : (
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6"
                                        >
                                            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                            Save
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={handleCancel}
                                            disabled={saving}
                                            className="border-white/10 text-gray-300 hover:text-white"
                                        >
                                            <X className="mr-2 h-4 w-4" />
                                            Cancel
                                        </Button>
                                    </div>
                                )}
                                <Button variant="outline" className="border-white/10 text-gray-300 hover:text-white hover:bg-white/5 font-semibold px-6 transition-all active:scale-95" asChild>
                                    <Link href={`/${profile?.role}/dashboard`}>
                                        Dashboard
                                        <ChevronRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column: Personal Info */}
                        <div className="lg:col-span-1 space-y-6">
                            <Card className="glass-card border-white/5 overflow-hidden group">
                                <CardHeader className="border-b border-white/5 bg-white/[0.01]">
                                    <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                                        <UserIcon className="h-5 w-5 text-primary" />
                                        Personal Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 space-y-5">
                                    {editing ? (
                                        <div className="space-y-4">
                                            <div>
                                                <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Username</Label>
                                                <Input
                                                    value={form.username || ""}
                                                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</Label>
                                                <Input
                                                    type="email"
                                                    value={form.email || ""}
                                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Phone</Label>
                                                <Input
                                                    value={form.phone || ""}
                                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                    className="mt-1 bg-white/5 border-white/10 text-white"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-1 group/item">
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Username</p>
                                                <div className="flex items-center gap-2.5 text-gray-300 group-hover/item:text-white transition-colors">
                                                    <UserIcon className="h-4 w-4 text-secondary/70" />
                                                    <span className="font-medium">{profile?.username}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1 group/item">
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email Address</p>
                                                <div className="flex items-center gap-2.5 text-gray-300 group-hover/item:text-white transition-colors">
                                                    <Mail className="h-4 w-4 text-secondary/70" />
                                                    <span className="font-medium">{profile?.email}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1 group/item">
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Phone Number</p>
                                                <div className="flex items-center gap-2.5 text-gray-300 group-hover/item:text-white transition-colors">
                                                    <Phone className="h-4 w-4 text-secondary/70" />
                                                    <span className="font-medium">{profile?.phone || "Not provided"}</span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {profile?.role === 'professional' && (
                                <Card className="glass-card border-emerald-500/20 bg-emerald-500/[0.02] overflow-hidden">
                                    <CardHeader className="border-b border-emerald-500/10 bg-emerald-500/[0.05]">
                                        <CardTitle className="text-lg font-bold text-white flex items-center gap-2 text-emerald-400">
                                            <ShieldCheck className="h-5 w-5" />
                                            Verification Status
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-6 flex flex-col items-center text-center">
                                        {profile?.is_verified ? (
                                            <div className="space-y-3">
                                                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                                                    <ShieldCheck className="h-10 w-10 text-emerald-500" />
                                                </div>
                                                <h4 className="font-black text-white text-xl">Verified Provider</h4>
                                                <p className="text-sm text-gray-400 font-medium">Your profile is fully verified and active for bookings.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className="h-16 w-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                                                    <Clock className="h-10 w-10 text-amber-500" />
                                                </div>
                                                <h4 className="font-black text-white text-xl">Pending Approval</h4>
                                                <p className="text-sm text-gray-400 font-medium">An admin is currently reviewing your application.</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Right Column: Professional Profile or Account Settings */}
                        <div className="lg:col-span-2 space-y-6">
                            {profile?.role === 'professional' ? (
                                <>
                                    <Card className="glass-card border-white/5 overflow-hidden">
                                        <CardHeader className="border-b border-white/5 bg-white/[0.01]">
                                            <CardTitle className="text-xl font-black text-white flex items-center gap-2 tracking-tight">
                                                <Briefcase className="h-5 w-5 text-primary" />
                                                Professional Profile
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-8 space-y-8">
                                            {editing ? (
                                                <div className="space-y-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Service Category</Label>
                                                            <p className="text-lg font-bold text-white capitalize mt-1">{profile?.service_category}</p>
                                                            <p className="text-[10px] text-gray-500 italic">Category cannot be changed</p>
                                                        </div>
                                                        <div>
                                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Hourly Rate ($)</Label>
                                                            <Input
                                                                type="number"
                                                                value={form.hourly_rate || ""}
                                                                onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                                                                className="mt-1 bg-white/5 border-white/10 text-white"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Professional Bio</Label>
                                                        <Textarea
                                                            value={form.bio || ""}
                                                            onChange={(e) => setForm({ ...form, bio: e.target.value })}
                                                            rows={4}
                                                            className="mt-1 bg-white/5 border-white/10 text-white resize-vertical"
                                                            placeholder="Tell customers about your experience..."
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Service Area / Address</Label>
                                                        <Input
                                                            value={form.address || ""}
                                                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                                                            className="mt-1 bg-white/5 border-white/10 text-white"
                                                            placeholder="Your service area"
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Experience (years)</Label>
                                                            <Input
                                                                type="number"
                                                                value={form.experience_years || ""}
                                                                onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                                                                className="mt-1 bg-white/5 border-white/10 text-white"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="mt-4">
                                                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Update Verification Document</Label>
                                                        <Input
                                                            type="file"
                                                            accept=".pdf,.jpg,.jpeg,.png"
                                                            onChange={(e) => setForm({ ...form, resume: e.target.files?.[0] || null })}
                                                            className="mt-1 bg-white/5 border-white/10 text-white cursor-pointer"
                                                        />
                                                        <p className="text-[10px] text-gray-400 mt-1 italic">* Updating your document will require re-verification from the admin before you can receive new bookings.</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Service Category</p>
                                                            <p className="text-2xl font-black text-white capitalize">{profile?.service_category}</p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Hourly Rate</p>
                                                            <p className="text-2xl font-black text-secondary flex items-baseline gap-1">
                                                                ${profile?.hourly_rate}
                                                                <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">/hr</span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Professional Bio</p>
                                                        <p className="text-gray-300 leading-relaxed font-medium bg-white/[0.02] p-4 rounded-xl border border-white/5 italic">
                                                            "{profile?.bio || "No bio provided"}"
                                                        </p>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Service Area</p>
                                                        <div className="flex items-center gap-2 text-gray-300 font-medium">
                                                            <MapPin className="h-4 w-4 text-red-400" />
                                                            <span>{profile?.address || "No address provided"}</span>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Card className="glass-card border-white/5 p-6 flex flex-col items-center justify-center text-center space-y-2 hover:bg-white/[0.05] transition-all">
                                            <Award className="h-10 w-10 text-primary mb-2" />
                                            <div className="text-3xl font-black text-white">{profile?.experience_years}</div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Years Experience</p>
                                        </Card>
                                        <Card className="glass-card border-white/5 p-6 flex flex-col items-center justify-center text-center space-y-2 hover:bg-white/[0.05] transition-all">
                                            <Star className="h-10 w-10 text-amber-400 mb-2" />
                                            <div className="text-3xl font-black text-white">{profile?.rating || 0}/5</div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Rating</p>
                                        </Card>
                                    </div>

                                    {profile?.documents && (
                                        <Card className="glass-card border-white/5 p-6 flex items-center justify-between group cursor-pointer hover:bg-white/[0.05] transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                                    <Loader2 className="h-6 w-6 text-primary group-hover:rotate-12 transition-transform" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-white">Verification Documents</h4>
                                                    <p className="text-sm text-gray-500 font-medium">Review your uploaded resume/ID</p>
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="text-gray-400 group-hover:text-primary transition-colors" asChild>
                                                <a href={`http://localhost:5000/${profile?.documents}`} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="h-5 w-5" />
                                                </a>
                                            </Button>
                                        </Card>
                                    )}
                                </>
                            ) : (
                                <Card className="glass-card border-white/5 overflow-hidden">
                                    <CardHeader className="border-b border-white/5 bg-white/[0.01]">
                                        <CardTitle className="text-xl font-black text-white flex items-center gap-2 tracking-tight">
                                            <Clock className="h-5 w-5 text-primary" />
                                            Account Settings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-8">
                                        <div className="space-y-6">
                                            <div className="p-6 bg-white/[0.03] rounded-2xl border border-white/5 flex items-center justify-between hover:border-primary/20 transition-all">
                                                <div>
                                                    <h4 className="font-bold text-white text-lg">Communication Preferences</h4>
                                                    <p className="text-sm text-gray-400 font-medium">Manage how you receive notifications and updates</p>
                                                </div>
                                                <Button variant="outline" className="border-white/10 text-gray-400 font-bold" disabled>Manage</Button>
                                            </div>

                                            <div className="p-6 bg-white/[0.03] rounded-2xl border border-white/5 flex items-center justify-between hover:border-secondary/20 transition-all">
                                                <div>
                                                    <h4 className="font-bold text-white text-lg">Security & Privacy</h4>
                                                    <p className="text-sm text-gray-400 font-medium">Update your password and login settings</p>
                                                </div>
                                                <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                                                    <DialogTrigger asChild>
                                                        <Button variant="outline" className="border-white/10 text-gray-300 font-bold hover:bg-white/10 transition-colors">
                                                            <Key className="h-4 w-4 mr-2" />
                                                            Manage
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[425px] bg-[#0a0e1a] border-white/10 text-white">
                                                        <DialogHeader>
                                                            <DialogTitle className="text-2xl font-black">Change Password</DialogTitle>
                                                            <DialogDescription className="text-gray-400">
                                                                Update your password to keep your account secure.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <form onSubmit={handlePasswordUpdate}>
                                                            <div className="grid gap-4 py-4">
                                                                <div className="grid gap-2">
                                                                    <Label htmlFor="current_password">Current Password</Label>
                                                                    <Input
                                                                        id="current_password"
                                                                        type="password"
                                                                        className="bg-white/5 border-white/10"
                                                                        value={passwordForm.current_password}
                                                                        onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                                                                        required
                                                                    />
                                                                </div>
                                                                <div className="grid gap-2">
                                                                    <Label htmlFor="new_password">New Password</Label>
                                                                    <Input
                                                                        id="new_password"
                                                                        type="password"
                                                                        className="bg-white/5 border-white/10"
                                                                        value={passwordForm.new_password}
                                                                        onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                                                                        required
                                                                        minLength={6}
                                                                    />
                                                                </div>
                                                                <div className="grid gap-2">
                                                                    <Label htmlFor="confirm_password">Confirm New Password</Label>
                                                                    <Input
                                                                        id="confirm_password"
                                                                        type="password"
                                                                        className="bg-white/5 border-white/10"
                                                                        value={passwordForm.confirm_password}
                                                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                                                                        required
                                                                        minLength={6}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <DialogFooter>
                                                                <Button type="button" variant="outline" className="border-white/10 text-white hover:bg-white/10" onClick={() => setIsPasswordDialogOpen(false)}>
                                                                    Cancel
                                                                </Button>
                                                                <Button type="submit" className="bg-primary text-white" disabled={isUpdatingPassword}>
                                                                    {isUpdatingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                                    Update Password
                                                                </Button>
                                                            </DialogFooter>
                                                        </form>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>

                                            <div className="p-8 text-center bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-white/5 border-dashed">
                                                <UserIcon className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                                                <h4 className="font-black text-white text-xl">More coming soon!</h4>
                                                <p className="text-sm text-gray-500 font-bold max-w-sm mx-auto mt-2 tracking-wide leading-relaxed">We're building more profile features to help you manage your HomeServe experience better.</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
