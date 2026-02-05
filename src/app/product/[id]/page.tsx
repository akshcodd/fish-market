"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import NextImage from "next/image";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Minus,
    Plus,
    ShoppingBag,
    Store,
    Star,
    ShieldCheck,
    Truck,
    Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";

export default function ProductPage() {
    const params = useParams();
    const router = useRouter();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${params.id}`);
                if (!res.ok) throw new Error("Product not found");
                const data = await res.json();
                setProduct(data);
            } catch (error) {
                console.error("Failed to fetch product:", error);
                toast.error("Product not found");
                router.push("/market");
            } finally {
                setLoading(false);
            }
        };

        if (params.id) fetchProduct();
    }, [params.id, router]);

    const handleAddToCart = async () => {
        setIsAdding(true);
        // Simulate a small delay for better UX
        await new Promise(resolve => setTimeout(resolve, 500));

        // Add multiple items based on quantity
        addToCart(product, quantity);

        toast.success(`Added ${quantity} ${quantity > 1 ? 'items' : 'item'} to cart!`);
        setIsAdding(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-ocean-teal animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Reeling in the catch...</p>
            </div>
        );
    }

    if (!product) return null;

    return (
        <main className="min-h-screen pt-32 pb-20 px-6 bg-gradient-to-b from-blue-50/50 to-white">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-500 hover:text-ocean-deep transition-colors mb-8 font-medium group"
                >
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-all">
                        <ArrowLeft className="w-4 h-4" />
                    </div>
                    Back to Market
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
                    {/* Image Section */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white">
                            <NextImage
                                src={product.image || "/product-salmon.png"}
                                alt={product.name}
                                fill
                                className="object-cover"
                                priority
                            />
                            <div className="absolute top-6 left-6">
                                <span className="bg-white/90 backdrop-blur-md text-ocean-deep px-4 py-2 rounded-full text-sm font-black uppercase tracking-wider shadow-lg">
                                    {product.category?.name || "Premium Catch"}
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Details Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-col h-full"
                    >
                        <div className="flex-1">
                            <div className="flex items-start justify-between gap-4 mb-2">
                                <h1 className="text-4xl md:text-5xl font-black text-ocean-deep leading-tight">
                                    {product.name}
                                </h1>
                                <div className="flex flex-col items-end">
                                    <div className="text-3xl font-black text-ocean-teal">
                                        ₹{product.price.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500 font-medium whitespace-nowrap">
                                        per unit
                                    </div>
                                </div>
                            </div>

                            {/* Retailer Info Card */}
                            <div className="bg-white rounded-2xl p-4 shadow-lg shadow-blue-500/5 mb-8 border border-blue-50 flex items-center gap-4 cursor-pointer hover:border-ocean-teal/30 transition-all group">
                                <div className="w-12 h-12 bg-ocean-teal/10 rounded-xl flex items-center justify-center shrink-0">
                                    <Store className="w-6 h-6 text-ocean-teal" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-gray-900 group-hover:text-ocean-teal transition-colors">
                                            {product.retailer?.storeName}
                                        </h3>
                                        {product.retailer?.averageRating && (
                                            <span className="flex items-center gap-1 text-xs font-bold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                                                <Star className="w-3 h-3 fill-current" />
                                                {product.retailer.averageRating.toFixed(1)}
                                            </span>
                                        )}
                                        <ShieldCheck className="w-4 h-4 text-green-500" />
                                    </div>
                                    <p className="text-sm text-gray-500">Verified Seller • {product.retailer?.totalReviews || 0} reviews</p>
                                </div>
                            </div>

                            <p className="text-gray-600 text-lg leading-relaxed mb-8">
                                {product.description || "Freshly caught and delivered with care. Experience the premium quality of our ocean-to-table service."}
                            </p>

                            {/* Features/Trust Badges */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="bg-white/50 rounded-xl p-4 flex items-center gap-3">
                                    <Truck className="w-5 h-5 text-ocean-teal" />
                                    <div>
                                        <div className="font-bold text-sm text-ocean-deep">Fast Delivery</div>
                                        <div className="text-xs text-gray-500">Within 24 hours</div>
                                    </div>
                                </div>
                                <div className="bg-white/50 rounded-xl p-4 flex items-center gap-3">
                                    <ShieldCheck className="w-5 h-5 text-ocean-teal" />
                                    <div>
                                        <div className="font-bold text-sm text-ocean-deep">Quality Guaranteed</div>
                                        <div className="text-xs text-gray-500">100% Fresh Catch</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-gray-600">Quantity</span>
                                <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-1">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                        disabled={quantity <= 1}
                                    >
                                        <Minus className="w-4 h-4 text-gray-600" />
                                    </button>
                                    <span className="w-8 text-center font-black text-xl text-ocean-deep">
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                        className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                        disabled={quantity >= product.stock}
                                    >
                                        <Plus className="w-4 h-4 text-gray-600" />
                                    </button>
                                </div>
                            </div>

                            {product.stock < 5 && product.stock > 0 && (
                                <div className="text-red-500 text-sm font-bold text-center animate-pulse">
                                    Only {product.stock} left in stock!
                                </div>
                            )}

                            <div className="flex items-center justify-between font-medium text-gray-500 text-sm border-t border-gray-100 pt-4">
                                <span>Total Price</span>
                                <span className="text-2xl font-black text-ocean-deep">
                                    ₹{(product.price * quantity).toLocaleString()}
                                </span>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={isAdding || product.stock === 0}
                                className="w-full bg-ocean-deep text-white py-4 rounded-xl font-black text-lg shadow-lg hover:shadow-xl hover:shadow-ocean-deep/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:grayscale flex items-center justify-center gap-3"
                            >
                                {isAdding ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : product.stock === 0 ? (
                                    "Out of Stock"
                                ) : (
                                    <>
                                        <ShoppingBag className="w-6 h-6" />
                                        Add to Cart
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </main>
    );
}
