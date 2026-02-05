'use client';

export function ProductSkeleton() {
    return (
        <div className="glass-card animate-pulse">
            {/* Image skeleton */}
            <div className="h-64 bg-gray-200 rounded-2xl mb-6" />

            {/* Title skeleton */}
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />

            {/* Subtitle skeleton */}
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />

            {/* Price and button skeleton */}
            <div className="flex items-center justify-between">
                <div className="h-8 bg-gray-200 rounded w-24" />
                <div className="h-12 w-12 bg-gray-200 rounded-xl" />
            </div>
        </div>
    );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: count }).map((_, i) => (
                <ProductSkeleton key={i} />
            ))}
        </div>
    );
}
