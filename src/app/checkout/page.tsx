"use client";

import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ShoppingBag, CreditCard, Truck, ShieldCheck, Loader2 } from "lucide-react";
import NextImage from "next/image";
import Link from "next/link"; // Added missing import

export default function CheckoutPage() {
    const { cart: items, totalPrice, clearCart } = useCart();
    const { data: session } = useSession();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    // Calculate fees
    const deliveryFee = 50;
    const platformFee = 20;
    const grandTotal = totalPrice + deliveryFee + platformFee;

    const handlePlaceOrder = async () => {
        if (!session) {
            toast.error("Please login to place an order");
            router.push("/login?redirect=/checkout");
            return;
        }

        setIsProcessing(true);
        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map(item => ({
                        productId: item.id,
                        quantity: item.quantity,
                        price: item.price
                    })),
                    totalAmount: grandTotal
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to place order");
            }

            clearCart();
            toast.success("🎉 Order placed successfully!");
            router.push(`/dashboard/orders/${data.orderId}`); // We'll create this page next
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsProcessing(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center pt-32 pb-20 px-6">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="w-10 h-10 text-gray-400" />
                </div>
                <h1 className="text-2xl font-black text-gray-900 mb-2">Your cart is empty</h1>
                <p className="text-gray-500 mb-8">Looks like you haven't added any fresh catches yet.</p>
                <button
                    onClick={() => router.push("/market")}
                    className="bg-ocean-deep text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all"
                >
                    Go to Market
                </button>
            </div>
        );
    }

    return (
        <main className="min-h-screen pt-32 pb-20 px-6 bg-gray-50">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-black text-gray-900 mb-8">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Cart & Delivery */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Delivery Address Card */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Truck className="w-5 h-5 text-ocean-teal" />
                                Delivery Address
                            </h2>
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                {session?.user ? (
                                    <div>
                                        <p className="font-bold text-gray-900">{session.user.name}</p>
                                        <p className="text-gray-600 text-sm">123 Ocean Drive, Marina Bay</p>
                                        <p className="text-gray-600 text-sm">Mumbai, Maharashtra - 400001</p>
                                        <button className="text-ocean-teal text-sm font-bold mt-2 hover:underline">
                                            Change Address
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-gray-500">Please login to view addresses</p>
                                )}
                            </div>
                        </div>

                        {/* Cart Items */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <ShoppingBag className="w-5 h-5 text-ocean-teal" />
                                Order Items ({items.length})
                            </h2>
                            <div className="space-y-6">
                                {items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        className="flex gap-4 items-center"
                                    >
                                        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                                            <NextImage
                                                src={item.image || "/product-placeholder.png"}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-bold text-gray-900">{item.name}</h3>
                                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                        <div className="font-black text-gray-900">
                                            ₹{(item.price * item.quantity).toLocaleString()}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-ocean-teal/10 sticky top-32">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{totalPrice.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery Fee</span>
                                    <span>₹{deliveryFee}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Platform Fee</span>
                                    <span>₹{platformFee}</span>
                                </div>
                                <div className="h-px bg-gray-100 my-2" />
                                <div className="flex justify-between text-lg font-black text-ocean-deep">
                                    <span>Total</span>
                                    <span>₹{grandTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-xl mb-6 flex gap-3 items-start">
                                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                                <p className="text-xs text-blue-700 leading-relaxed">
                                    <strong>Secure Checkout:</strong> Your payment information is encrypted and secure. We guarantee fresh delivery or your money back.
                                </p>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={isProcessing}
                                className="w-full bg-ocean-deep text-white py-4 rounded-xl font-black text-lg shadow-xl hover:shadow-2xl hover:shadow-ocean-deep/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:grayscale flex items-center justify-center gap-2"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-5 h-5" />
                                        Pay & Place Order
                                    </>
                                )}
                            </button>

                            <p className="text-center text-xs text-gray-400 mt-4">
                                By placing an order, you agree to our Terms of Service.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
