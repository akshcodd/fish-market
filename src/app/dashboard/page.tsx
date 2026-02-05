"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Package,
    MapPin,
    Clock,
    ChevronRight,
    ShoppingBag,
    Heart,
    Settings,
    Star,
    Anchor,
    Loader2
} from "lucide-react";
import Link from "next/link";
import NextImage from "next/image";

export default function CustomerDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState<any>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await fetch("/api/user/dashboard");
                if (res.ok) {
                    const data = await res.json();
                    setDashboardData(data);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (session) {
            fetchDashboardData();
        }
    }, [session]);

    if (loading || status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-ocean-teal animate-spin mx-auto mb-4" />
                    <p className="text-ocean-deep font-bold">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    const userName = session?.user?.name?.split(" ")[0] || "Merchant";
    const currentOrder = dashboardData?.currentOrder;
    const recentItems = dashboardData?.recentItems || [];
    const stats = dashboardData?.stats || { loyaltyPoints: 0, totalOrders: 0 };

    return (
        <main className="min-h-screen pt-32 pb-20 px-6">
            <div className="max-w-7xl mx-auto">
                <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-5xl md:text-7xl font-black text-ocean-deep leading-none mb-4">
                            Ahoy, <span className="text-ocean-teal italic">{userName}!</span>
                        </h1>
                        <p className="text-foreground/50 text-xl font-medium">Welcome back to your personal maritime hub.</p>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/cart" className="glassmorphism p-4 rounded-2xl hover:bg-ocean-teal/10 transition-all border border-white/20">
                            <ShoppingBag className="w-6 h-6 text-ocean-teal" />
                        </Link>
                        <Link href="/dashboard/settings" className="glassmorphism p-4 rounded-2xl hover:bg-ocean-teal/10 transition-all border border-white/20">
                            <Settings className="w-6 h-6 text-foreground/40" />
                        </Link>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Quick Stats */}
                    <section className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-10 flex flex-col justify-between min-h-[250px] relative overflow-hidden group shadow-2xl"
                        >
                            <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
                                <Package className="w-48 h-48" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-ocean-teal tracking-widest mb-2 block">Active Tracker</span>
                                <h3 className="text-3xl font-black text-ocean-deep mb-4">
                                    {currentOrder ? "Current Order" : "No Active Orders"}
                                </h3>
                                {currentOrder && (
                                    <div className="flex items-center gap-3 text-ocean-teal font-black">
                                        <Clock className="w-5 h-5" />
                                        <span>{currentOrder.status?.replace('_', ' ') || 'Pending'}</span>
                                    </div>
                                )}
                            </div>
                            <Link href="/dashboard/orders" className="flex items-center justify-between mt-8 p-4 bg-ocean-teal/5 rounded-2xl font-bold text-ocean-teal hover:bg-ocean-teal hover:text-white transition-all">
                                {currentOrder ? "Track Package" : "Browse Products"}
                                <ChevronRight className="w-5 h-5" />
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glassmorphism p-10 flex flex-col justify-center items-center text-center border border-white/40 shadow-xl"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-yellow-100 flex items-center justify-center text-yellow-600 mb-6 shadow-inner">
                                <Star className="w-8 h-8 fill-yellow-600" />
                            </div>
                            <h3 className="text-4xl font-black text-ocean-deep mb-2">{stats.loyaltyPoints.toLocaleString()}</h3>
                            <p className="text-foreground/40 font-bold uppercase text-xs tracking-widest">Loyalty Pearls</p>
                            <button className="mt-8 text-ocean-teal font-black text-sm hover:underline">Redeem Rewards</button>
                        </motion.div>

                        {/* Recent Items Grid */}
                        <div className="md:col-span-2">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-ocean-deep">Recently Ordered</h3>
                                <Link href="/dashboard/orders" className="text-ocean-teal font-black text-sm hover:underline">View History</Link>
                            </div>
                            {recentItems.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {recentItems.map((item: any, i: number) => (
                                        <div key={i} className="glassmorphism p-6 rounded-[32px] flex items-center gap-6 border border-white/20 hover:border-ocean-teal/20 transition-all group">
                                            <div className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-md shrink-0">
                                                <NextImage src={item.img} alt={item.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-[10px] font-black text-ocean-teal uppercase tracking-widest">{item.retailer}</span>
                                                <h4 className="text-xl font-black text-ocean-deep leading-tight mb-1">{item.name}</h4>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="font-black text-sm text-foreground/40">{item.price}</span>
                                                    <span className="text-[10px] font-bold text-foreground/20 italic">{item.date}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 glassmorphism rounded-3xl border border-white/20">
                                    <ShoppingBag className="w-16 h-16 text-foreground/10 mx-auto mb-4" />
                                    <p className="text-foreground/40 font-bold">No orders yet</p>
                                    <Link href="/market" className="inline-block mt-4 text-ocean-teal font-bold hover:underline">
                                        Start Shopping
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Sidebar Area */}
                    <aside className="flex flex-col gap-10">
                        <div className="glass-card p-10 bg-ocean-deep text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute right-0 top-0 w-32 h-32 bg-ocean-teal/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                            <h3 className="text-2xl font-black mb-8 relative z-10">Saved Gallery</h3>
                            <div className="flex flex-wrap gap-4 mb-10 relative z-10">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="w-16 h-16 rounded-xl bg-white/10 border border-white/10 overflow-hidden hover:scale-110 transition-transform cursor-pointer">
                                        <NextImage src={`/placeholder-category-${i === 4 ? 1 : i}.jpg`} alt="saved" fill className="object-cover" />
                                    </div>
                                ))}
                            </div>
                            <button className="flex items-center gap-2 text-ocean-teal font-black text-sm group">
                                Open Favorites
                                <Heart className="w-4 h-4 group-hover:scale-125 transition-transform" />
                            </button>
                        </div>

                        <div className="glassmorphism p-10 border border-white/40 shadow-xl">
                            <h3 className="text-2xl font-black text-ocean-deep mb-8 flex items-center gap-3">
                                <Anchor className="w-6 h-6 text-ocean-teal" />
                                Quick Actions
                            </h3>
                            <nav className="flex flex-col gap-4">
                                {[
                                    { name: "My Shipping Address", icon: MapPin },
                                    { name: "Payment Methods", icon: ShoppingBag },
                                    { name: "Refer a Friend", icon: Users }
                                ].map((action, i) => (
                                    <button key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-ocean-teal/5 text-foreground/60 hover:text-ocean-deep transition-all group border border-transparent hover:border-ocean-teal/10 font-bold text-sm">
                                        <div className="flex items-center gap-4">
                                            <action.icon className="w-5 h-5 text-ocean-teal/40 group-hover:text-ocean-teal" />
                                            {action.name}
                                        </div>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}

// Minimal Users icon import for quick actions
import { Users } from "lucide-react";
