"use client";

import { motion } from "framer-motion";
import { Anchor, Sparkles, Clock, MapPin } from "lucide-react";
import NextImage from "next/image";

const arrivals = [
    { id: "1", name: "Midnight Salmon", price: 1299, image: "/product-salmon.png", time: "2 hours ago", location: "Pacific Rim" },
    { id: "2", name: "Amber Prawns", price: 899, image: "/product-prawns.png", time: "5 hours ago", location: "Atlantic North" },
    { id: "3", name: "Silver Pomfret", price: 1499, image: "/product-pomfret.png", time: "1 day ago", location: "Indian Coast" },
];

export default function FreshCatchPage() {
    return (
        <main className="min-h-screen pt-32 pb-20 px-6 bg-gradient-to-b from-white to-ocean-teal/5">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="mb-20 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ocean-teal/10 text-ocean-teal font-black text-sm mb-6 uppercase tracking-wider">
                            <Sparkles className="w-4 h-4" />
                            New This Week
                        </span>
                        <h1 className="text-5xl md:text-8xl font-black text-ocean-deep leading-none mb-8">
                            Fresh <span className="text-ocean-teal underline decoration-wavy decoration-ocean-teal/30">Arrivals</span>
                        </h1>
                        <p className="text-xl text-foreground/60 max-w-2xl mx-auto leading-relaxed">
                            The latest additions to our fresh daily Marketplace. Be the first to grab these premium catches, sustainably-sourced from our partner fleets.
                        </p>
                    </motion.div>
                </header>

                {/* Featured Arrival */}
                <section className="mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative h-[600px] rounded-[40px] overflow-hidden group shadow-2xl"
                    >
                        <NextImage
                            src="/hero-seafood.png"
                            alt="Main Arrival"
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-1000"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ocean-deep via-ocean-deep/20 to-transparent flex flex-col justify-end p-12">
                            <div className="max-w-2xl">
                                <div className="flex items-center gap-4 text-white/80 font-bold mb-4">
                                    <span className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                                        <Clock className="w-4 h-4 text-ocean-teal" />
                                        Just Landed
                                    </span>
                                    <span className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                                        <MapPin className="w-4 h-4 text-ocean-coral" />
                                        Premium Reserve
                                    </span>
                                </div>
                                <h2 className="text-4xl md:text-6xl font-black text-white mb-6">The Oceanic King</h2>
                                <p className="text-white/70 text-lg mb-8">A monumental catch that represents the pinnacle of fresh seafood. Limited availability from today's arrivals.</p>
                                <button className="bg-ocean-teal text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-white hover:text-ocean-deep hover:shadow-2xl transition-all active:scale-95">
                                    View collection
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* List Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {arrivals.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.2 }}
                            className="glassmorphism p-4 rounded-[32px] border border-white/40 hover:-translate-y-2 transition-transform duration-300 shadow-xl"
                        >
                            <div className="relative h-64 rounded-2xl overflow-hidden mb-6">
                                <NextImage
                                    src={item.image}
                                    alt={item.name}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-2xl font-black text-ocean-deep">{item.name}</h3>
                                    <p className="text-sm text-foreground/50 font-bold">{item.location}</p>
                                </div>
                                <span className="text-xs font-bold text-ocean-teal bg-ocean-teal/5 px-2 py-1 rounded-md">{item.time}</span>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-glass-border">
                                <span className="text-2xl font-black text-ocean-deep">₹{item.price.toLocaleString()}</span>
                                <button className="text-ocean-deep hover:text-ocean-teal font-black text-sm uppercase flex items-center gap-2 group">
                                    View Details
                                    <Anchor className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </main>
    );
}
