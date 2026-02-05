"use client";

import { Star } from "lucide-react";

interface RatingSummaryProps {
    averageRating: number;
    totalReviews: number;
    compact?: boolean;
}

export default function RatingSummary({ averageRating, totalReviews, compact = false }: RatingSummaryProps) {
    if (totalReviews === 0) {
        return (
            <div className="text-sm text-foreground/40">
                No reviews yet
            </div>
        );
    }

    if (compact) {
        return (
            <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-bold text-ocean-deep">
                    {averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-foreground/40">
                    ({totalReviews})
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-5 h-5 ${star <= Math.round(averageRating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'fill-none text-gray-300'
                            }`}
                    />
                ))}
            </div>
            <span className="font-bold text-ocean-deep">
                {averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-foreground/50">
                ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
            </span>
        </div>
    );
}
