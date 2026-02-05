"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { motion, AnimatePresence } from "framer-motion";
import {
    Trash2,
    Minus,
    Plus,
    ShoppingBag,
    ArrowRight,
    ChevronLeft,
    Anchor,
    Loader2
} from "lucide-react";
import Link from "next/link";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, totalPrice, itemCount, clearCart } = useCart();
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleCheckout = async () => {
        if (!session) {
            router.push("/login?callbackUrl=/cart");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart,
                    total: totalPrice,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Order failed");
            }

            clearCart();
            router.push("/dashboard?status=order_success");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (itemCount === 0) {
        return (
            <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glassmorphism p-12 rounded-[40px] border border-white/20 shadow-2xl max-w-lg w-full"
                >
                    <div className="w-24 h-24 bg-ocean-teal/10 rounded-full flex items-center justify-center mx-auto mb-8 text-ocean-teal">
                        <ShoppingBag className="w-12 h-12" />
                    </div>
                    <h1 className="text-4xl font-black text-ocean-deep mb-4">Your Cart is Empty</h1>
                    <p className="text-foreground/50 mb-10 font-medium">
                        Looks like you haven't added any fresh catches to your cart yet. Visit the market to see what's new!
                    </p>
                    <Link
                        href="/market"
                        className="inline-flex items-center gap-2 bg-ocean-deep text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-ocean-teal hover:shadow-2xl transition-all active:scale-95"
                    >
                        Start Shopping
                        <ArrowRight className="w-6 h-6" />
                    </Link>
                </motion.div>
            </main>
        );
    }

    return (
        <main className="min-h-screen pt-32 pb-20 px-6">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
                {/* Cart Items List */}
                <div className="flex-1">
                    <header className="mb-10 flex items-center justify-between">
                        <div>
                            <Link href="/market" className="flex items-center gap-2 text-ocean-teal font-black text-sm uppercase tracking-widest mb-4 hover:translate-x-1 transition-transform">
                                <ChevronLeft className="w-4 h-4" />
                                Back to Market
                            </Link>
                            <h1 className="text-4xl md:text-6xl font-black text-ocean-deep leading-tight">
                                Review Your <span className="text-ocean-teal italic">Selection</span>
                            </h1>
                        </div>
                        <div className="glassmorphism px-6 py-3 rounded-2xl border border-white/40 hidden md:block">
                            <span className="font-black text-ocean-deep">{itemCount} Items</span>
                        </div>
                    </header>

                    <section className="flex flex-col gap-6">
                        <AnimatePresence mode="popLayout">
                            {cart.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="glass-card p-6 flex flex-col sm:flex-row items-center gap-8 group hover:border-ocean-teal/30 transition-all shadow-xl"
                                >
                                    <div className="relative w-32 h-32 rounded-3xl overflow-hidden border-2 border-white shadow-md shrink-0">
                                        <NextImage
                                            src={item.image || "/placeholder-product-1.jpg"}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-6 w-full">
                                        <div className="text-center sm:text-left">
                                            <span className="text-[10px] font-black uppercase text-ocean-teal tracking-widest">{item.retailerName}</span>
                                            <h3 className="text-2xl font-black text-ocean-deep mb-1">{item.name}</h3>
                                            <p className="text-lg font-black text-ocean-teal">₹{item.price.toLocaleString()}</p>
                                        </div>

                                        <div className="flex items-center gap-4 bg-gray-50/50 p-2 rounded-2xl border border-gray-100">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white hover:bg-ocean-coral hover:text-white transition-all shadow-sm"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="w-8 text-center font-black text-ocean-deep">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white hover:bg-ocean-teal hover:text-white transition-all shadow-sm"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <span className="text-2xl font-black text-ocean-deep sm:min-w-[120px] text-right">
                                                ₹{(item.price * item.quantity).toLocaleString()}
                                            </span>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="p-4 hover:bg-red-50 text-red-500 rounded-2xl transition-all group-hover:scale-110 active:scale-95"
                                            >
                                                <Trash2 className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </section>
                </div>

                {/* Order Summary */}
                <aside className="w-full lg:w-96">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glassmorphism p-10 rounded-[40px] border border-white/40 shadow-2xl sticky top-32"
                    >
                        <h2 className="text-3xl font-black text-ocean-deep mb-8">Summary</h2>

                        <div className="flex flex-col gap-4 mb-8">
                            <div className="flex justify-between items-center text-foreground/60 font-medium">
                                <span>Subtotal</span>
                                <span>₹{totalPrice.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-foreground/60 font-medium">
                                <span>Delivery</span>
                                <span className="text-green-500 font-bold">FREE</span>
                            </div>
                            <div className="w-full h-px bg-ocean-teal/10 my-2" />
                            <div className="flex justify-between items-center text-2xl font-black text-ocean-deep">
                                <span>Total</span>
                                <span className="text-ocean-teal">₹{totalPrice.toLocaleString()}</span>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-xs font-bold border border-red-100 italic mb-6">
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleCheckout}
                            disabled={loading}
                            className="w-full bg-ocean-deep text-white px-8 py-5 rounded-2xl font-black text-xl hover:shadow-2xl hover:shadow-ocean-deep/30 transition-all active:scale-95 flex items-center justify-center gap-3 group disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    Checkout Now
                                    <Anchor className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                                </>
                            )}
                        </button>

                        <p className="mt-8 text-[10px] text-center font-black uppercase text-foreground/30 tracking-[0.2em]">
                            Sustainably sourced • Fast delivery
                        </p>
                    </motion.div>
                </aside>
            </div>
        </main>
    );
}
