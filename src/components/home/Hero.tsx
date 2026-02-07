"use client";

import NextImage from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { trendySpring, staggerContainer, staggerItem } from "@/lib/animations";

export default function Hero() {
    return (
        <section className="relative min-h-[600px] md:h-[650px] flex items-center px-4 md:px-6 overflow-hidden py-20 md:py-0">
            {/* Abstract Background Elements */}
            <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-ocean-teal/10 to-transparent -z-10 rounded-l-[100px]" />
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, 0]
                }}
                transition={{ duration: 10, repeat: Infinity }}
                className="absolute -top-20 -right-20 w-96 h-96 bg-ocean-teal/10 rounded-full blur-3xl -z-10"
            />

            <motion.div
                className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 items-center gap-12"
                variants={staggerContainer}
                initial="hidden"
                animate="show"
            >
                <motion.div variants={staggerItem}>
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={trendySpring}
                        className="inline-block px-4 py-2 rounded-full bg-ocean-teal/10 text-ocean-teal font-bold text-sm mb-6 tracking-wide uppercase"
                    >
                        🚀 Welcome to PM Bazaar
                    </motion.span>
                    <h1 className="text-4xl md:text-8xl font-black text-ocean-deep leading-tight md:leading-[0.9] mb-6">
                        Freshest Catch <br />
                        <span className="text-ocean-teal">To Your Table.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-foreground/70 max-w-lg mb-8 leading-relaxed">
                        Skip the market crowd. Get premium, sustainably-sourced fish and seafood delivered fresh within hours. Pure quality, guaranteed.
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                        <Link href="/market" className="bg-ocean-deep text-white px-10 py-5 rounded-2xl font-bold text-xl hover:shadow-2xl hover:shadow-ocean-deep/30 transition-all flex items-center gap-2 group">
                            Start Shopping
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link href="/partner" className="px-10 py-5 rounded-2xl font-bold text-xl border-2 border-ocean-deep/10 text-ocean-deep hover:bg-ocean-deep/5 transition-all">
                            Become a Partner
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="relative hidden md:flex justify-end"
                >
                    <div className="relative w-[450px] aspect-square">
                        {/* Main circular frame for logo/brand identity */}
                        <div className="absolute inset-0 bg-ocean-teal/5 rounded-full border border-ocean-teal/10 animate-pulse" />
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-4 border-2 border-dashed border-ocean-teal/20 rounded-full"
                        />
                        <div className="absolute inset-10 rounded-full overflow-hidden border-8 border-white shadow-2xl relative z-10">
                            <NextImage
                                src="/hero-seafood.png"
                                alt="Fresh Seafood Display"
                                fill
                                priority
                                className="object-cover"
                            />
                        </div>

                        <motion.div
                            animate={{ y: [0, -20, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="absolute -bottom-10 -left-10 glass-card p-6 shadow-2xl z-20"
                        >
                            <div className="flex items-center gap-4">
                                <div className="bg-green-500 w-12 h-12 rounded-full flex items-center justify-center text-white">
                                    ✓
                                </div>
                                <div>
                                    <h4 className="font-bold text-ocean-deep">Certified Quality</h4>
                                    <p className="text-sm opacity-60">Verified Partners Only</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </motion.div>
        </section>
    );
}
