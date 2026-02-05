// import prisma from "@/lib/prisma";
import prisma from "@/lib/prisma";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedDeals from "@/components/home/FeaturedDeals";
import { Clock, ShieldCheck, ShoppingBag } from "lucide-react";
import * as motion from "framer-motion/client";
import { staggerContainer, staggerItem } from "@/lib/animations";

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  // Fetch real data from the database
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });

  const rawProducts = await prisma.product.findMany({
    take: 4,
    include: {
      retailer: true
    },
    orderBy: { createdAt: 'desc' }
  });

  // Filter out products with invalid retailer data to prevent TypeError
  const featuredProducts = rawProducts.filter(p => p.retailer && p.retailer.storeName);


  return (
    <div className="flex flex-col gap-20 pb-20">
      <Hero />

      <CategoryGrid categories={categories} />

      {/* Trust Badges - Static section */}
      <section className="bg-ocean-deep py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-ocean-teal/5 spot-light" />
        <motion.div
          className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <motion.div variants={staggerItem} className="flex flex-col items-center text-center gap-6 text-white p-8 rounded-3xl hover:bg-white/5 transition-colors">
            <div className="bg-ocean-teal/20 p-6 rounded-[32px]">
              <Clock className="w-12 h-12 text-ocean-teal" />
            </div>
            <div>
              <h4 className="font-bold text-2xl mb-2">Instant Delivery</h4>
              <p className="text-white/60">Your orders reach you in record time</p>
            </div>
          </motion.div>
          <motion.div variants={staggerItem} className="flex flex-col items-center text-center gap-6 text-white p-8 rounded-3xl hover:bg-white/5 transition-colors">
            <div className="bg-ocean-teal/20 p-6 rounded-[32px]">
              <ShieldCheck className="w-12 h-12 text-ocean-teal" />
            </div>
            <div>
              <h4 className="font-bold text-2xl mb-2">Secure Trading</h4>
              <p className="text-white/60">Every transaction is fully protected</p>
            </div>
          </motion.div>
          <motion.div variants={staggerItem} className="flex flex-col items-center text-center gap-6 text-white p-8 rounded-3xl hover:bg-white/5 transition-colors">
            <div className="bg-ocean-teal/20 p-6 rounded-[32px]">
              <ShoppingBag className="w-12 h-12 text-ocean-teal" />
            </div>
            <div>
              <h4 className="font-bold text-2xl mb-2">Vast Collection</h4>
              <p className="text-white/60">Fresh catches from every port</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <FeaturedDeals products={featuredProducts} />
    </div>
  );
}
