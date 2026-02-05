"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Star, ShoppingBag } from "lucide-react";

interface ProductCardProps {
    product: {
        id: string;
        name: string;
        price: number;
        image?: string;
        retailer: { storeName: string };
    };
}

import { useCart } from "@/context/CartContext";
import { trendySpring, premiumHover, hoverScale } from "@/lib/animations";

export function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart();

    return (
        <motion.div
            {...premiumHover}
            transition={trendySpring}
            className="glassmorphism rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-ocean-teal/20 transition-all group border border-white/20"
        >
            <div className="relative h-64 bg-ocean-teal/5 flex items-center justify-center text-ocean-teal/30">
                {product.image ? (
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                ) : (
                    <span className="font-bold">[ {product.name} ]</span>
                )}
                <button className="absolute top-4 right-4 bg-white/20 backdrop-blur-md p-2 rounded-full hover:bg-white/40 transition-colors border border-white/30">
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                </button>
            </div>
            <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-ocean-teal font-bold text-xs tracking-widest uppercase">
                        {product.retailer?.storeName || 'Vendor'}
                    </span>
                </div>
                <h3 className="text-xl font-bold text-ocean-deep mb-4 group-hover:text-ocean-teal transition-colors">
                    {product.name}
                </h3>
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-2xl font-black text-ocean-deep">₹{product.price}</span>
                        <span className="text-foreground/40 text-sm ml-1">/ unit</span>
                    </div>
                    <motion.button
                        {...hoverScale}
                        whileTap={{ scale: 0.9 }}
                        transition={trendySpring}
                        onClick={() => addToCart(product)}
                        className="bg-ocean-deep text-white p-3 rounded-2xl hover:bg-ocean-teal hover:shadow-lg hover:shadow-ocean-teal/30 transition-all"
                    >
                        <ShoppingBag className="w-6 h-6" />
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}
