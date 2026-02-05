"use client";

import { motion } from "framer-motion";
import { Tag, Zap, Percent, ShieldCheck, Ticket } from "lucide-react";
import NextImage from "next/image";

const deals = [
    { id: "1", title: "Seafood Feast", discount: "25% OFF", desc: "Buy 2 whole fish and get a tray of tiger prawns at half price.", code: "OCEAN25", color: "bg-ocean-teal" },
    { id: "2", title: "First Catch", discount: "₹500 OFF", desc: "Special welcome discount for your first premium seafood order.", code: "WELCOME500", color: "bg-ocean-coral" },
    { id: "3", title: "Weekend Wave", discount: "FREE Shipping", desc: "No delivery charges on all fresh orders above ₹5000.", code: "FREEWAVE", color: "bg-ocean-deep" },
];

export default function OffersPage() {
    return (
        <main className="min-h-screen pt-32 pb-20 px-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="mb-20 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="inline-flex py-2 px-6 rounded-full glassmorphism text-ocean-deep font-bold mb-6 gap-2 items-center border border-ocean-teal/20">
                            <Ticket className="w-4 h-4 text-ocean-teal" />
                            Exclusive Savings
                        </div>
                        <h1 className="text-5xl md:text-8xl font-black text-ocean-deep mb-6">
                            Fresh <span className="text-ocean-coral">Offers.</span>
                        </h1>
                        <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
                            Premium quality doesn't always mean premium prices. Grab these exclusive deals before they disappear into the deep.
                        </p>
                    </motion.div>
                </header>

                {/* Promo Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
                    {deals.map((deal, idx) => (
                        <motion.div
                            key={deal.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="relative overflow-hidden rounded-[40px] flex flex-col md:flex-row shadow-2xl"
                        >
                            <div className={`${deal.color} md:w-1/3 p-10 flex flex-col items-center justify-center text-center text-white`}>
                                <Percent className="w-12 h-12 mb-4" />
                                <span className="text-4xl font-black leading-none mb-2">{deal.discount}</span>
                                <span className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Confirmed</span>
                            </div>
                            <div className="bg-white flex-1 p-10 flex flex-col justify-between items-start">
                                <div>
                                    <h3 className="text-3xl font-black text-ocean-deep mb-3">{deal.title}</h3>
                                    <p className="text-foreground/60 mb-6">{deal.desc}</p>
                                </div>
                                <div className="w-full flex flex-col sm:flex-row items-center gap-4">
                                    <div className="flex-1 w-full border-2 border-dashed border-ocean-teal/20 rounded-2xl p-4 flex items-center justify-between bg-ocean-teal/5">
                                        <span className="font-mono font-black text-xl text-ocean-teal">{deal.code}</span>
                                        <button className="text-xs font-bold text-ocean-deep hover:underline">COPY</button>
                                    </div>
                                    <button className="w-full sm:w-auto bg-ocean-deep text-white px-8 py-4 rounded-2xl font-bold hover:shadow-xl transition-all">
                                        Apply
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center py-20 border-t border-gray-100">
                    {[
                        { icon: Zap, title: "Instant Access", desc: "All deals are applied instantly at checkout." },
                        { icon: Tag, title: "Verified Savings", desc: "Our team manually verifies every offer every morning." },
                        { icon: ShieldCheck, title: "100% Genuine", desc: "Direct partnerships with all featured retailers." }
                    ].map((feature, i) => (
                        <div key={i} className="flex flex-col items-center">
                            <div className="w-16 h-16 rounded-[24px] bg-ocean-teal/10 flex items-center justify-center text-ocean-teal mb-6">
                                <feature.icon className="w-8 h-8" />
                            </div>
                            <h4 className="text-2xl font-black text-ocean-deep mb-2">{feature.title}</h4>
                            <p className="text-foreground/50">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
