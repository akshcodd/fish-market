"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { staggerContainer, staggerItem, premiumHover, trendySpring } from "@/lib/animations";

interface Category {
    id: string;
    name: string;
    count: string | null;
    icon: string | null;
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
    return (
        <section className="max-w-7xl mx-auto w-full px-4 md:px-6 py-12 md:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4">
                <div>
                    <h2 className="text-4xl font-black text-ocean-deep mb-4">Top Categories</h2>
                    <p className="text-lg opacity-60">Handpicked selections for your needs</p>
                </div>
                <Link href="/market" className="text-ocean-teal font-black text-lg flex items-center gap-1 group">
                    Explore All <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>
            <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-100px" }}
            >
                {Array.isArray(categories) && categories.length > 0 ? (
                    categories.map((cat, i) => (
                        <motion.div
                            key={cat.id}
                            variants={staggerItem}
                            {...premiumHover}
                            transition={trendySpring}
                            className="glassmorphism p-10 rounded-[40px] border border-white/30 cursor-pointer group text-center"
                        >
                            <div className="text-6xl mb-6 group-hover:rotate-12 transition-transform duration-500">{cat.icon || "🐟"}</div>
                            <h3 className="font-bold text-ocean-deep text-2xl mb-2">{cat.name}</h3>
                            <p className="text-ocean-teal font-bold">{cat.count || "0 Items"}</p>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full py-10 text-center text-ocean-deep/40 font-bold italic">
                        No categories found. Check back soon for fresh catches!
                    </div>
                )}
            </motion.div>
        </section>
    );
}
