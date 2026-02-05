"use client";

import { motion } from "framer-motion";
import {
    TrendingUp,
    ShoppingBag,
    Users,
    Search,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    MoreVertical,
    Activity
} from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";


import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function RetailerDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [statsData, setStatsData] = useState<any>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
        if (session && session.user.role !== "RETAILER") {
            router.push("/market");
        }
    }, [session, status, router]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch("/api/retailer/stats");
                const data = await res.json();
                setStatsData(data);
            } catch (error) {
                console.error("Failed to fetch statistics:", error);
            } finally {
                setLoading(false);
            }
        };
        if (session) fetchStats();
    }, [session]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white">
                <Activity className="w-12 h-12 text-ocean-teal animate-spin mb-4" />
                <p className="text-ocean-deep font-bold">Synchronizing your dashboard...</p>
            </div>
        );
    }

    const stats = [
        { label: "Total Revenue", value: `₹${statsData?.stats?.totalRevenue.toLocaleString() || "0"}`, change: "+100%", trendingUp: true, icon: TrendingUp, color: "text-green-600", bg: "bg-green-100" },
        { label: "Active Orders", value: statsData?.stats?.activeOrders?.toString() || "0", change: "+0", trendingUp: true, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-100" },
        { label: "Total Customers", value: statsData?.stats?.totalCustomers?.toString() || "0", change: "+0", trendingUp: true, icon: Users, color: "text-purple-600", bg: "bg-purple-100" },
        { label: "Live Products", value: statsData?.stats?.totalProducts?.toString() || "0", change: "+0", trendingUp: true, icon: Activity, color: "text-orange-600", bg: "bg-orange-100" },
    ];
    return (
        <main className="p-10 bg-white/40 min-h-screen">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-ocean-deep mb-2">
                        Dashboard <span className="text-ocean-teal italic">Overview</span>
                    </h1>
                    <p className="text-foreground/50 font-medium">Welcome back! Here's what's happening today.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="glassmorphism px-4 py-2 flex items-center gap-3 border border-gray-100 rounded-2xl">
                        <Calendar className="w-5 h-5 text-ocean-teal" />
                        <span className="font-bold text-sm text-ocean-deep">Jan 31, 2026</span>
                    </div>
                    <button className="bg-ocean-deep text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-ocean-deep/20 hover:scale-105 active:scale-95 transition-all">
                        Download Report
                    </button>
                </div>
            </header>

            {/* Stats Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 border-2 border-white/60 relative overflow-hidden group hover:border-ocean-teal/20"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl shadow-inner`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div className={stat.trendingUp ? "text-green-500" : "text-red-500"}>
                                <span className="text-sm font-black flex items-center gap-1">
                                    {stat.change}
                                    {stat.trendingUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                </span>
                            </div>
                        </div>
                        <p className="text-sm font-bold text-foreground/40 mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-black text-ocean-deep">{stat.value}</h3>
                    </motion.div>
                ))}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Sales Chart */}
                <section className="lg:col-span-2 glass-card p-8 min-h-[450px] flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-ocean-deep">Revenue Distribution</h3>
                        <select className="bg-gray-50 border-none rounded-xl px-4 py-2 font-bold text-sm outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={statsData?.salesData || []}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2A9D8F" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#2A9D8F" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontWeight: 'bold', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontWeight: 'bold', fontSize: 12 }} dx={-10} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '15px' }}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#2A9D8F" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Recent Activity */}
                <section className="glass-card p-8 flex flex-col">
                    <div className="flex items-center justify-between mb-8 text-ocean-deep">
                        <h3 className="text-2xl font-black">Recent Activity</h3>
                        <button><MoreVertical className="w-5 h-5" /></button>
                    </div>
                    <div className="flex flex-col gap-6">
                        {statsData?.recentOrders?.length > 0 ? (
                            statsData.recentOrders.map((order: any, i: number) => (
                                <div key={i} className="flex gap-4 group">
                                    <div className="relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 bg-ocean-teal/5 flex items-center justify-center">
                                        <ShoppingBag className="w-6 h-6 text-ocean-teal" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium leading-normal">
                                            <span className="font-black text-ocean-deep">{order.user?.name || "Customer"}</span> placed an order for <span className="text-ocean-teal font-black">₹{order.totalAmount.toLocaleString()}</span>
                                        </p>
                                        <span className="text-[10px] font-bold uppercase text-foreground/30 tracking-widest">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-12 text-center">
                                <Activity className="w-10 h-10 text-foreground/10 mx-auto mb-4" />
                                <p className="text-foreground/40 font-bold text-sm italic">No recent sales activity yet.</p>
                            </div>
                        )}
                    </div>
                    <button className="mt-10 py-4 border-2 border-ocean-teal/10 rounded-2xl text-ocean-teal font-bold hover:bg-ocean-teal/5 transition-all w-full">
                        See All Activity
                    </button>
                </section>
            </div>
        </main>
    );
}
