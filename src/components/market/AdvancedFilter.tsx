"use client";

import { useState } from "react";
import { SlidersHorizontal, Star, X } from "lucide-react";

interface FilterProps {
    onFilterChange: (filters: any) => void;
}

export default function AdvancedFilter({ onFilterChange }: FilterProps) {
    const [priceRange, setPriceRange] = useState(2000);
    const [minRating, setMinRating] = useState(0);

    const handleApply = () => {
        onFilterChange({
            maxPrice: priceRange,
            minRating
        });
    };

    return (
        <div className="glass-card p-6 border border-white/40">
            <h3 className="font-bold text-ocean-deep mb-6 flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-ocean-teal" />
                Refine Search
            </h3>

            <div className="space-y-6">
                <div>
                    <div className="flex justify-between text-sm font-bold mb-2">
                        <span>Max Price</span>
                        <span className="text-ocean-teal">₹{priceRange}</span>
                    </div>
                    <input
                        type="range"
                        min="100"
                        max="5000"
                        value={priceRange}
                        onChange={(e) => setPriceRange(Number(e.target.value))}
                        className="w-full accent-ocean-teal h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                <div>
                    <label className="text-sm font-bold mb-2 block">Min Rating</label>
                    <div className="flex gap-2">
                        {[4, 3, 2, 1].map((rating) => (
                            <button
                                key={rating}
                                onClick={() => setMinRating(rating === minRating ? 0 : rating)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-bold border transition-all flex items-center gap-1 ${minRating === rating
                                        ? "bg-ocean-teal text-white border-ocean-teal"
                                        : "bg-white border-gray-200 hover:border-ocean-teal"
                                    }`}
                            >
                                {rating}+ <Star className="w-3 h-3 fill-current" />
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    onClick={handleApply}
                    className="w-full bg-ocean-deep text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all"
                >
                    Apply Filters
                </button>
            </div>
        </div>
    );
}
