import { Variants, Transition } from "framer-motion";

export const trendySpring = {
    type: "spring",
    stiffness: 260,
    damping: 20
} as const;

export const softSpring = {
    type: "spring",
    stiffness: 100,
    damping: 15
} as const;

export const pageVariants: Variants = {
    initial: {
        opacity: 0,
        y: 20,
        scale: 0.98
    },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.5,
            ease: "circOut" as const
        }
    },
    exit: {
        opacity: 0,
        y: -10,
        transition: {
            duration: 0.3
        }
    }
};

export const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

export const staggerItem: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: {
        opacity: 1,
        y: 0,
        transition: trendySpring
    }
};

export const hoverScale = {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 }
};

export const premiumHover = {
    whileHover: {
        scale: 1.05,
        y: -5,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)"
    },
    whileTap: { scale: 0.98 }
};
