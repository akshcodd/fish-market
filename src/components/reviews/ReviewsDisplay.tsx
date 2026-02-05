"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, User, Loader2, MessageSquare } from "lucide-react";
import StarRating from "./StarRating";

interface Review {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    user: {
        name: string | null;
        image: string | null;
    };
}

interface ReviewsDisplayProps {
    retailerId: string;
}

export default function ReviewsDisplay({ retailerId }: ReviewsDisplayProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    useEffect(() => {
        fetchReviews();
    }, [retailerId, page]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`/api/retailer/${retailerId}/review?page=${page}&limit=10`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data.reviews);
                setStats(data.stats);
            }
        } catch (error) {
            console.error("Fetch reviews error:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-ocean-teal" />
            </div>
        );
    }

    if (!stats || stats.totalReviews === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Reviews Yet</h3>
                <p className="text-gray-500">Be the first to review this retailer!</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Rating Summary */}
            <div className="glass-card p-6">
                <div className="flex items-start gap-8">
                    {/* Average Rating */}
                    <div className="text-center">
                        <div className="text-5xl font-black text-ocean-deep mb-2">
                            {stats.averageRating.toFixed(1)}
                        </div>
                        <StarRating rating={stats.averageRating} readonly size="md" />
                        <p className="text-sm text-foreground/50 mt-2">
                            Based on {stats.totalReviews} {stats.totalReviews === 1 ? 'review' : 'reviews'}
                        </p>
                    </div>

                    {/* Rating Distribution */}
                    <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => {
                            const count = stats.ratingDistribution[rating] || 0;
                            const percentage = stats.totalReviews > 0
                                ? (count / stats.totalReviews) * 100
                                : 0;

                            return (
                                <div key={rating} className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-gray-600 w-8">
                                        {rating} <Star className="w-3 h-3 inline fill-yellow-400 text-yellow-400" />
                                    </span>
                                    <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-yellow-400 h-full transition-all"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <span className="text-sm text-gray-500 w-12 text-right">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
                <h3 className="text-xl font-black text-ocean-deep">Customer Reviews</h3>
                {reviews.map((review, index) => (
                    <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-card p-6"
                    >
                        <div className="flex items-start gap-4">
                            {/* Avatar */}
                            <div className="w-12 h-12 bg-ocean-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
                                {review.user.image ? (
                                    <img src={review.user.image} alt={review.user.name || "User"} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    <User className="w-6 h-6 text-ocean-teal" />
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h4 className="font-bold text-ocean-deep">
                                            {review.user.name || "Anonymous"}
                                        </h4>
                                        <p className="text-xs text-foreground/40">
                                            {new Date(review.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                    <StarRating rating={review.rating} readonly size="sm" />
                                </div>
                                {review.comment && (
                                    <p className="text-foreground/70 leading-relaxed">
                                        {review.comment}
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
