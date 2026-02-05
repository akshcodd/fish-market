"use client";

import { ProductCard } from "@/components/ProductCard";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/animations";

interface Product {
    id: string;
    name: string;
    price: number;
    retailer: {
        storeName: string;
    };
    image?: string | null;
}

export default function FeaturedDeals({ products }: { products: Product[] }) {
    return (
        <section className="max-w-7xl mx-auto w-full px-6 mb-20">
            <div className="flex items-end justify-between mb-12">
                <div>
                    <h2 className="text-4xl font-black text-ocean-deep mb-4">Featured Deals</h2>
                    <p className="text-lg opacity-60">Wait for nobody, grab them while they're hot</p>
                </div>
            </div>
            <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-12"
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-100px" }}
            >
                {Array.isArray(products) && products.length > 0 ? (
                    products.map((product) => (
                        <motion.div key={product.id} variants={staggerItem}>
                            <ProductCard product={{ ...product, image: product.image ?? undefined }} />
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full py-10 text-center text-ocean-deep/40 font-bold italic">
                        No featured deals at the moment.
                    </div>
                )}
            </motion.div>
        </section>
    );
}
