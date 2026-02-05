import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const reviewId = id;
        const { rating, comment } = await req.json();

        // Get existing review
        const existingReview = await prisma.retailerReview.findUnique({
            where: { id: reviewId }
        });

        if (!existingReview) {
            return NextResponse.json({ error: "Review not found" }, { status: 404 });
        }

        // Check ownership
        if (existingReview.userId !== session.user.id) {
            return NextResponse.json({ error: "You can only edit your own reviews" }, { status: 403 });
        }

        // Validate rating if provided
        if (rating && (rating < 1 || rating > 5)) {
            return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
        }

        // Update review
        const updatedReview = await prisma.retailerReview.update({
            where: { id: reviewId },
            data: {
                ...(rating && { rating: parseInt(rating) }),
                ...(comment !== undefined && { comment: comment || null })
            },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            }
        });

        // Update retailer rating if rating changed
        if (rating && rating !== existingReview.rating) {
            await updateRetailerRating(existingReview.retailerId);
        }

        return NextResponse.json({
            success: true,
            review: updatedReview
        });
    } catch (error) {
        console.error("Update review error:", error);
        return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const reviewId = id;

        // Get existing review
        const existingReview = await prisma.retailerReview.findUnique({
            where: { id: reviewId }
        });

        if (!existingReview) {
            return NextResponse.json({ error: "Review not found" }, { status: 404 });
        }

        // Check ownership or admin
        if (existingReview.userId !== session.user.id && session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "You can only delete your own reviews" }, { status: 403 });
        }

        const retailerId = existingReview.retailerId;

        // Delete review
        await prisma.retailerReview.delete({
            where: { id: reviewId }
        });

        // Update retailer rating
        await updateRetailerRating(retailerId);

        return NextResponse.json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.error("Delete review error:", error);
        return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
    }
}

// Helper function to update retailer rating
async function updateRetailerRating(retailerId: string) {
    const reviews = await prisma.retailerReview.findMany({
        where: { retailerId },
        select: { rating: true }
    });

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        : 0;

    await prisma.retailer.update({
        where: { id: retailerId },
        data: {
            averageRating: Math.round(averageRating * 10) / 10,
            totalReviews
        }
    });
}
