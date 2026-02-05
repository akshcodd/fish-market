"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface StarRatingProps {
    rating: number;
    onRatingChange?: (rating: number) => void;
    readonly?: boolean;
    size?: "sm" | "md" | "lg";
    showNumber?: boolean;
}

export default function StarRating({
    rating,
    onRatingChange,
    readonly = false,
    size = "md",
    showNumber = false
}: StarRatingProps) {
    const [hoverRating, setHoverRating] = useState(0);

    const sizes = {
        sm: "w-4 h-4",
        md: "w-6 h-6",
        lg: "w-8 h-8"
    };

    const handleClick = (value: number) => {
        if (!readonly && onRatingChange) {
            onRatingChange(value);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => {
                    const isFilled = value <= (hoverRating || rating);
                    return (
                        <motion.button
                            key={value}
                            type="button"
                            disabled={readonly}
                            onClick={() => handleClick(value)}
                            onMouseEnter={() => !readonly && setHoverRating(value)}
                            onMouseLeave={() => !readonly && setHoverRating(0)}
                            whileHover={!readonly ? { scale: 1.1 } : {}}
                            whileTap={!readonly ? { scale: 0.95 } : {}}
                            className={`${readonly ? 'cursor-default' : 'cursor-pointer'} transition-colors`}
                        >
                            <Star
                                className={`${sizes[size]} ${isFilled
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'fill-none text-gray-300'
                                    } transition-colors`}
                            />
                        </motion.button>
                    );
                })}
            </div>
            {showNumber && (
                <span className="text-sm font-bold text-gray-600">
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    );
}
