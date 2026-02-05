"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Lock, Bell, Shield, Loader2, Save, MapPin } from "lucide-react";
import Link from "next/link";

export default function CustomerSettings() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        email: ""
    });

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            setFormData({
                name: session?.user?.name || "",
                email: session?.user?.email || ""
            });
        }
    }, [status, session, router]);

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-ocean-teal" />
            </div>
        );
    }

    return (
        <main className="min-h-screen pt-32 pb-20 px-6 max-w-6xl mx-auto">
            {/* Notification */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className={`fixed top-24 right-6 z-50 px-6 py-4 rounded-2xl shadow-xl ${notification.type === 'success'
                                ? 'bg-green-500 text-white'
                                : 'bg-red-500 text-white'
                            }`}
                    >
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>

            <header className="mb-12">
                <h1 className="text-4xl font-black text-ocean-deep mb-2">Account Settings</h1>
                <p className="text-foreground/50">Manage your account preferences and security.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card */}
                <section className="glass-card p-8 h-fit">
                    <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-ocean-teal/10 rounded-full flex items-center justify-center text-ocean-teal mb-4">
                            <User className="w-10 h-10" />
                        </div>
                        <h2 className="text-xl font-bold text-ocean-deep">{session?.user?.name}</h2>
                        <p className="text-sm text-foreground/50 mb-6">{session?.user?.email}</p>
                        <div className="w-full bg-ocean-teal/5 p-4 rounded-xl text-left">
                            <span className="text-xs font-bold uppercase text-ocean-teal tracking-wider block mb-1">Account Type</span>
                            <span className="font-bold text-ocean-deep">{session?.user?.role}</span>
                        </div>
                    </div>
                </section>

                {/* Settings Sections */}
                <section className="md:col-span-2 flex flex-col gap-8">
                    {/* Account Information */}
                    <div className="glass-card p-8">
                        <h3 className="text-2xl font-black text-ocean-deep mb-6 flex items-center gap-2">
                            <User className="w-6 h-6 text-ocean-teal" />
                            Account Information
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold uppercase text-ocean-deep/40 tracking-wider block mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-gray-50 border-none rounded-2xl p-4 outline-none ring-2 ring-transparent focus:ring-ocean-teal/20 transition-all font-bold"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-ocean-deep/40 tracking-wider block mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none ring-2 ring-transparent focus:ring-ocean-teal/20 transition-all font-bold"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Addresses */}
                    <div className="glass-card p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-black text-ocean-deep flex items-center gap-2">
                                <MapPin className="w-6 h-6 text-ocean-teal" />
                                Shipping Addresses
                            </h3>
                            <Link
                                href="/profile"
                                className="text-sm font-bold text-ocean-teal hover:underline"
                            >
                                Manage Addresses →
                            </Link>
                        </div>
                        <p className="text-foreground/50 text-sm">
                            Manage your saved shipping addresses from your profile page.
                        </p>
                    </div>

                    {/* Security */}
                    <div className="glass-card p-8">
                        <h3 className="text-2xl font-black text-ocean-deep mb-6 flex items-center gap-2">
                            <Shield className="w-6 h-6 text-ocean-teal" />
                            Security
                        </h3>
                        <div className="space-y-4">
                            <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 text-left transition-all border border-transparent hover:border-ocean-teal/10">
                                <div className="flex items-center gap-4">
                                    <Lock className="w-5 h-5 text-ocean-teal/40" />
                                    <div>
                                        <p className="font-bold text-ocean-deep">Change Password</p>
                                        <p className="text-xs text-foreground/40">Update your password regularly</p>
                                    </div>
                                </div>
                            </button>
                            <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 text-left transition-all border border-transparent hover:border-ocean-teal/10">
                                <div className="flex items-center gap-4">
                                    <Shield className="w-5 h-5 text-ocean-teal/40" />
                                    <div>
                                        <p className="font-bold text-ocean-deep">Two-Factor Authentication</p>
                                        <p className="text-xs text-foreground/40">Add an extra layer of security</p>
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-foreground/30">Coming Soon</span>
                            </button>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className="glass-card p-8">
                        <h3 className="text-2xl font-black text-ocean-deep mb-6 flex items-center gap-2">
                            <Bell className="w-6 h-6 text-ocean-teal" />
                            Notification Preferences
                        </h3>
                        <div className="space-y-4">
                            <label className="flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 cursor-pointer transition-all">
                                <div>
                                    <p className="font-bold text-ocean-deep">Order Updates</p>
                                    <p className="text-xs text-foreground/40">Get notified about your order status</p>
                                </div>
                                <input type="checkbox" defaultChecked className="w-5 h-5 text-ocean-teal rounded" />
                            </label>
                            <label className="flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 cursor-pointer transition-all">
                                <div>
                                    <p className="font-bold text-ocean-deep">Promotional Emails</p>
                                    <p className="text-xs text-foreground/40">Receive offers and deals</p>
                                </div>
                                <input type="checkbox" defaultChecked className="w-5 h-5 text-ocean-teal rounded" />
                            </label>
                            <label className="flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 cursor-pointer transition-all">
                                <div>
                                    <p className="font-bold text-ocean-deep">New Products</p>
                                    <p className="text-xs text-foreground/40">Be the first to know about new arrivals</p>
                                </div>
                                <input type="checkbox" className="w-5 h-5 text-ocean-teal rounded" />
                            </label>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="px-8 py-3 rounded-xl font-bold text-foreground/50 hover:bg-gray-100 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => showNotification('success', 'Settings saved successfully')}
                            disabled={loading}
                            className="px-8 py-3 rounded-xl bg-ocean-teal text-white font-bold hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
}
