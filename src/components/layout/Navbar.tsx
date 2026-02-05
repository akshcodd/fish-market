"use client";

import Link from "next/link";
import NextImage from "next/image";
import { useState, useEffect } from "react";
import { ShoppingCart, User, Menu, X, Anchor, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { useCart } from "@/context/CartContext";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { trendySpring, hoverScale } from "@/lib/animations";

export default function Navbar() {
    const { itemCount } = useCart();
    const { data: session } = useSession();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navLinks = [
        { name: "Market", href: "/market" },
        { name: "Fresh Catch", href: "/fresh-catch" },
        { name: "Offers", href: "/offers" },
        { name: "Become a Partner", href: "/partner" },
    ];

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
                scrolled ? "glassmorphism py-3" : "bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group shrink-0">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-ocean-teal/20 group-hover:border-ocean-teal transition-all shadow-md">
                        <NextImage
                            src="/logo.jpg"
                            alt="PM Bazaar Logo"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <span className="text-2xl font-black text-ocean-deep tracking-tighter group-hover:text-ocean-teal transition-colors">
                        PM <span className="text-ocean-teal">Bazaar</span>
                    </span>
                </Link>

                {/* Search Bar - Desktop */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (searchQuery.trim()) {
                            router.push(`/market?search=${encodeURIComponent(searchQuery)}`);
                        }
                    }}
                    className="hidden lg:flex flex-1 max-w-md relative group"
                >
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40 group-focus-within:text-ocean-teal transition-colors">
                        <Search className="w-5 h-5" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search fresh fish..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/50 backdrop-blur-md border-2 border-gray-100/50 rounded-2xl py-2 pl-12 pr-4 focus:border-ocean-teal/50 outline-none transition-all font-medium text-sm"
                    />
                </form>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <motion.div
                            key={link.name}
                            {...hoverScale}
                            transition={trendySpring}
                        >
                            <Link
                                href={link.href}
                                className="text-foreground/80 hover:text-ocean-teal font-extrabold transition-colors duration-200 text-sm tracking-tight relative group"
                            >
                                {link.name}
                                <motion.span
                                    className="absolute -bottom-1 left-0 w-0 h-0.5 bg-ocean-teal rounded-full"
                                    whileHover={{ width: "100%" }}
                                    transition={trendySpring}
                                />
                            </Link>
                        </motion.div>
                    ))}
                </div>

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-4">
                    <motion.div {...hoverScale} transition={trendySpring}>
                        <Link href="/cart" className="p-2 hover:bg-ocean-teal/10 rounded-full transition-colors relative">
                            <ShoppingCart className="w-6 h-6 text-foreground" />
                            <span className="absolute top-1 right-1 bg-ocean-coral text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                {itemCount}
                            </span>
                        </Link>
                    </motion.div>
                    {session ? (
                        <div className="flex items-center gap-4">
                            <Link
                                href={
                                    session.user.role === "ADMIN"
                                        ? "/admin"
                                        : session.user.role === "RETAILER"
                                            ? "/retailer/dashboard"
                                            : "/dashboard"
                                }
                                className="flex items-center gap-2 bg-ocean-deep text-white px-5 py-2 rounded-full font-medium hover:bg-ocean-deep/90 transition-all hover:shadow-lg hover:shadow-ocean-deep/20 active:scale-95 text-sm"
                            >
                                <User className="w-5 h-5" />
                                {session.user.name?.split(" ")[0]}
                            </Link>
                            <button
                                onClick={() => signOut()}
                                className="text-sm font-bold text-foreground/60 hover:text-ocean-coral transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 bg-ocean-deep text-white px-5 py-2 rounded-full font-medium hover:bg-ocean-deep/90 transition-all hover:shadow-lg hover:shadow-ocean-deep/20 active:scale-95"
                        >
                            <User className="w-5 h-5" />
                            Account
                        </Link>
                    )}
                </div>

                {/* Mobile Toggle */}
                <div className="md:hidden flex items-center gap-4">
                    <Link href="/cart" className="p-2 hover:bg-ocean-teal/10 rounded-full relative">
                        <ShoppingCart className="w-6 h-6 text-foreground" />
                        <span className="absolute top-1 right-1 bg-ocean-coral text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                            {itemCount}
                        </span>
                    </Link>
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-2 hover:bg-ocean-teal/10 rounded-full text-foreground"
                    >
                        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-full left-0 right-0 glassmorphism p-6 md:hidden flex flex-col gap-4 border-t border-glass-border"
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="text-lg font-medium text-foreground px-2 py-1"
                            >
                                {link.name}
                            </Link>
                        ))}
                        <hr className="border-glass-border my-2" />
                        {session ? (
                            <div className="flex flex-col gap-4">
                                <Link
                                    href={
                                        session.user.role === "ADMIN"
                                            ? "/admin"
                                            : session.user.role === "RETAILER"
                                                ? "/retailer/dashboard"
                                                : "/dashboard"
                                    }
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center justify-center gap-2 bg-ocean-deep text-white px-5 py-3 rounded-xl font-medium"
                                >
                                    <User className="w-5 h-5" />
                                    {session.user.name}
                                </Link>
                                <button
                                    onClick={() => signOut()}
                                    className="text-center font-bold text-ocean-coral py-2"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center justify-center gap-2 bg-ocean-deep text-white px-5 py-3 rounded-xl font-medium"
                            >
                                <User className="w-5 h-5" />
                                Login / Sign Up
                            </Link>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
