"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, CreditCard, Store, Rocket, User, Mail, Lock, Loader2 } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function PartnerRegister() {
    const { data: session, status } = useSession();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        storeName: "",
        storeDescription: "",
    });
    const [registrationFee, setRegistrationFee] = useState<number>(0);
    const [loadingFee, setLoadingFee] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchFee();
    }, []);

    const fetchFee = async () => {
        try {
            const res = await fetch("/api/settings/registration-fee");
            const data = await res.json();
            setRegistrationFee(data.registrationFee);
        } catch (error) {
            console.error("Error fetching fee:", error);
        } finally {
            setLoadingFee(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (step === 1) {
            setStep(2);
            return;
        }

        setIsSubmitting(true);
        try {
            const isGuest = !session;
            const endpoint = isGuest ? "/api/retailers/full-register" : "/api/retailers/register";

            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Registration failed");
            }

            // If guest, auto-login
            if (isGuest) {
                const loginRes = await signIn("credentials", {
                    email: formData.email,
                    password: formData.password,
                    redirect: false,
                });

                if (!loginRes?.ok) {
                    toast.error("Account created, but auto-login failed. Please login manually.");
                }
            }

            toast.success("Merchant application submitted successfully!");
            setStep(3);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen py-20 px-6 flex items-center justify-center bg-slate-50">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl w-full glassmorphism p-10 rounded-[48px] border border-white/40 shadow-2xl"
            >
                <div className="text-center mb-10">
                    <div className="inline-block p-4 bg-ocean-teal/10 rounded-3xl mb-4 text-ocean-teal">
                        <Rocket className="w-8 h-8" />
                    </div>
                    <h1 className="text-4xl font-black text-ocean-deep mb-2">Partner with PMBazaar</h1>
                    <p className="text-foreground/50">Grow your business with India's fastest marketplace</p>
                </div>

                {/* Stepper */}
                <div className="flex justify-center gap-4 mb-10">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`w-3 h-3 rounded-full transition-all duration-300 ${step >= s ? "bg-ocean-teal w-10" : "bg-ocean-teal/20"
                                }`}
                        />
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {step === 1 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold text-ocean-deep mb-6 flex items-center gap-2">
                                <Store className="w-6 h-6" /> Store Details
                            </h2>
                            <div className="space-y-4">
                                {!session && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-ocean-deep/60 mb-2">Your Name</label>
                                            <input
                                                required
                                                className="w-full p-5 rounded-2xl bg-white/50 border border-ocean-deep/5 focus:border-ocean-teal focus:ring-4 focus:ring-ocean-teal/10 outline-none transition-all"
                                                placeholder="Enter your full name"
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-bold text-ocean-deep/60 mb-2">Email Address</label>
                                                <input
                                                    required
                                                    type="email"
                                                    className="w-full p-5 rounded-2xl bg-white/50 border border-ocean-deep/5 focus:border-ocean-teal focus:ring-4 focus:ring-ocean-teal/10 outline-none transition-all"
                                                    placeholder="john@example.com"
                                                    value={formData.email}
                                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-ocean-deep/60 mb-2">Create Password</label>
                                                <input
                                                    required
                                                    type="password"
                                                    className="w-full p-5 rounded-2xl bg-white/50 border border-ocean-deep/5 focus:border-ocean-teal focus:ring-4 focus:ring-ocean-teal/10 outline-none transition-all"
                                                    placeholder="••••••••"
                                                    value={formData.password}
                                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-ocean-deep/60 mb-2">Store Name</label>
                                    <input
                                        required
                                        className="w-full p-5 rounded-2xl bg-white/50 border border-ocean-deep/5 focus:border-ocean-teal focus:ring-4 focus:ring-ocean-teal/10 outline-none transition-all"
                                        placeholder="Enter your store name"
                                        value={formData.storeName}
                                        onChange={e => setFormData({ ...formData, storeName: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-ocean-deep/60 mb-2">Store Description</label>
                                    <textarea
                                        rows={3}
                                        className="w-full p-5 rounded-2xl bg-white/50 border border-ocean-deep/5 focus:border-ocean-teal focus:ring-4 focus:ring-ocean-teal/10 outline-none transition-all"
                                        placeholder="Tell us about your products"
                                        value={formData.storeDescription}
                                        onChange={e => setFormData({ ...formData, storeDescription: e.target.value })}
                                    />
                                </div>
                            </div>
                            <button className="w-full mt-8 bg-ocean-deep text-white py-5 rounded-2xl font-black text-lg hover:shadow-xl hover:shadow-ocean-deep/30 transition-all flex items-center justify-center gap-2">
                                Continue to Review
                            </button>
                            {!session && (
                                <p className="text-center mt-6 text-sm text-foreground/40">
                                    Already have an account? <Link href="/login" className="text-ocean-teal font-bold hover:underline">Log in</Link>
                                </p>
                            )}
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold text-ocean-deep mb-6 flex items-center gap-2">
                                <CreditCard className="w-6 h-6" /> Registration Fee
                            </h2>
                            <div className="p-8 rounded-3xl bg-ocean-teal/5 border border-ocean-teal/10 mb-8">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-ocean-deep/60">Partner Registration</span>
                                    <span className="font-bold text-ocean-deep">₹{registrationFee.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center border-t border-ocean-teal/10 pt-4">
                                    <span className="font-bold text-ocean-deep text-lg">Total Amount</span>
                                    <span className="font-black text-ocean-teal text-2xl">₹{registrationFee.toLocaleString()}</span>
                                </div>
                            </div>
                            <p className="text-sm text-foreground/40 mb-8">
                                * This is a one-time non-refundable registration fee to join the PMBazaar partner network.
                            </p>
                            <button
                                disabled={isSubmitting}
                                className="w-full bg-ocean-teal text-white py-5 rounded-2xl font-black text-lg hover:shadow-xl hover:shadow-ocean-teal/30 transition-all flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Pay & Register Now"}
                            </button>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-10"
                        >
                            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-green-500/30">
                                <CheckCircle2 className="w-12 h-12" />
                            </div>
                            <h2 className="text-3xl font-black text-ocean-deep mb-4">You're a Partner!</h2>
                            <p className="text-foreground/60 mb-10">Welcome to the family. You can now start listing your products.</p>
                            <button
                                onClick={() => window.location.href = "/"}
                                className="w-full bg-ocean-deep text-white py-5 rounded-2xl font-black text-lg hover:shadow-xl hover:shadow-ocean-deep/30 transition-all"
                            >
                                Go to Dashboard
                            </button>
                        </motion.div>
                    )}
                </form>
            </motion.div>
        </div>
    );
}
