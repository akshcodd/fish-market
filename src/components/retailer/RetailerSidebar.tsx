"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Settings,
    LogOut,
    Store,
    ChevronRight
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { clsx, type ClassValue } from "clsx";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export default function RetailerSidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const [profile, setProfile] = useState<any>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("/api/retailer/profile");
                const data = await res.json();
                if (res.ok) setProfile(data);
            } catch (error) {
                console.error("Failed to fetch profile in sidebar:", error);
            }
        };
        if (session) fetchProfile();
    }, [session]);

    const menuItems = [
        { name: "Overview", href: "/retailer/dashboard", icon: LayoutDashboard },
        { name: "My Products", href: "/retailer/products", icon: Package },
        { name: "Orders", href: "/retailer/orders", icon: ShoppingCart },
        { name: "Store Settings", href: "/retailer/settings", icon: Settings },
    ];

    return (
        <aside className="fixed left-0 top-0 bottom-0 w-72 bg-ocean-deep text-white p-8 flex flex-col z-50">
            <div className="flex items-center gap-4 mb-12">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shadow-lg overflow-hidden shrink-0 border border-white/10">
                    {profile?.profilePicture ? (
                        <img src={profile.profilePicture} alt="store" className="w-full h-full object-cover" />
                    ) : (
                        <Store className="w-6 h-6 text-ocean-teal" />
                    )}
                </div>
                <div className="flex flex-col min-w-0">
                    <span className="text-lg font-black tracking-tighter truncate leading-none mb-1">
                        {profile?.storeName || "PM Bazaar"}
                    </span>
                    <span className="text-ocean-teal font-bold text-[10px] uppercase tracking-widest leading-none">
                        Partner
                    </span>
                </div>
            </div>

            <nav className="flex-1 flex flex-col gap-2">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center justify-between p-4 rounded-2xl transition-all group",
                                isActive
                                    ? "bg-white/10 text-ocean-teal shadow-inner"
                                    : "hover:bg-white/5 text-white/60 hover:text-white"
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <item.icon className={cn(
                                    "w-5 h-5 transition-colors",
                                    isActive ? "text-ocean-teal" : "group-hover:text-ocean-teal"
                                )} />
                                <span className="font-bold text-sm">{item.name}</span>
                            </div>
                            {isActive && (
                                <motion.div
                                    layoutId="active-indicator"
                                    className="w-1 h-5 bg-ocean-teal rounded-full"
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <button className="flex items-center gap-4 p-4 rounded-2xl text-white/40 hover:text-ocean-coral hover:bg-ocean-coral/5 transition-all w-full group">
                    <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-bold text-sm">Log Out</span>
                </button>
            </div>
        </aside>
    );
}

// Minimal Framer Motion import for indicator
import { motion } from "framer-motion";
