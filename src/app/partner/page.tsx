"use client";

import { motion } from "framer-motion";
import { Handshake, TrendingUp, ShieldCheck, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";
import NextImage from "next/image";

export default function PartnerPage() {
    return (
        <main className="min-h-screen pt-32 pb-20 px-6">
            <div className="max-w-7xl mx-auto">
                {/* Hero Section */}
                <div className="relative rounded-[60px] overflow-hidden bg-ocean-deep min-h-[500px] flex items-center p-12 mb-32 group shadow-2xl">
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                        {/* Decorative abstract pattern can go here */}
                        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-ocean-teal to-transparent" />
                    </div>

                    <div className="relative z-10 max-w-2xl">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <span className="inline-block px-4 py-2 rounded-full bg-white/10 text-ocean-teal font-black text-xs mb-6 uppercase tracking-widest border border-white/10">
                                Join the Ecosystem
                            </span>
                            <h1 className="text-5xl md:text-7xl font-black text-white mb-8 leading-none">
                                Empower your <br />
                                <span className="text-ocean-teal italic">Retail Business.</span>
                            </h1>
                            <p className="text-white/70 text-lg mb-12 leading-relaxed">
                                Connect with thousands of premium seafood enthusiasts and gallery collectors.
                                PM Bazaar provides the platform, the logistics, and the verified trust you need to scale.
                            </p>
                            <div className="flex flex-wrap gap-6">
                                <Link href="/partner/register" className="bg-ocean-teal text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-white hover:text-ocean-deep transition-all shadow-xl active:scale-95 flex items-center gap-3 group">
                                    Register as Partner
                                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <button className="px-10 py-5 rounded-2xl font-black text-xl text-white border-2 border-white/20 hover:bg-white/5 transition-all">
                                    View Benefits
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    <div className="absolute right-12 bottom-12 hidden lg:block w-[400px] aspect-square rounded-[40px] overflow-hidden border-8 border-white/10 shadow-3xl">
                        <NextImage src="/hero-seafood.png" alt="Partner Success" fill className="object-cover group-hover:scale-110 transition-transform duration-1000" />
                    </div>
                </div>

                {/* Benefits Grid */}
                <section className="mb-32">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-ocean-deep mb-4 italic">Why Partner with PM Bazaar?</h2>
                        <div className="w-24 h-2 bg-ocean-teal/20 mx-auto rounded-full" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { icon: TrendingUp, title: "Scale Rapidly", desc: "Access a national network of premium buyers and enthusiasts." },
                            { icon: ShieldCheck, title: "Verified Trust", desc: "Every partner goes through a certification process for absolute authenticity." },
                            { icon: Globe, title: "Logistics Support", desc: "Our network handles the complex shipping of fresh and fragile items." },
                            { icon: Handshake, title: "Fair Ecosystem", desc: "Transparent margins and direct communication with your customers." }
                        ].map((benefit, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="glassmorphism p-10 rounded-[40px] hover:bg-ocean-teal/5 transition-colors border border-white/40"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-ocean-teal/10 flex items-center justify-center text-ocean-teal mb-8 shadow-inner">
                                    <benefit.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-2xl font-black text-ocean-deep mb-4 leading-tight">{benefit.title}</h3>
                                <p className="text-foreground/50 text-sm leading-relaxed">{benefit.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Stats Section */}
                <section className="glassmorphism rounded-[60px] p-20 flex flex-wrap justify-around gap-12 text-center border border-white/40 mb-32 shadow-2xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-ocean-teal/5 -z-10" />
                    {[
                        { label: "Active Partners", value: "250+" },
                        { label: "Daily Transactions", value: "₹50L+" },
                        { label: "Verified Reviews", value: "10K+" },
                        { label: "Cities Covered", value: "12" }
                    ].map((stat, i) => (
                        <div key={i}>
                            <div className="text-5xl font-black text-ocean-deep mb-2">{stat.value}</div>
                            <div className="text-ocean-teal font-black text-sm uppercase tracking-widest">{stat.label}</div>
                        </div>
                    ))}
                </section>

                {/* CTA */}
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-4xl font-black text-ocean-deep mb-8">Ready to grow your footprint?</h2>
                    <Link href="/partner/register" className="inline-block bg-ocean-teal text-white px-12 py-6 rounded-[30px] font-black text-2xl hover:bg-ocean-deep hover:shadow-2xl hover:-translate-y-1 transition-all">
                        Apply to Partner Now
                    </Link>
                    <p className="mt-8 text-foreground/40 font-bold text-sm italic">Approvals usually processed within 48-72 working hours.</p>
                </div>
            </div>
        </main>
    );
}
