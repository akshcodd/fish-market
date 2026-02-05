import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (session.user.role !== "CUSTOMER") {
            return NextResponse.json({ error: "Only customers can review retailers" }, { status: 403 });
        }

        const { rating, comment } = await req.json();
        const retailerId = id;

        // Validate rating
        if (!rating || rating < 1 || rating > 5) {
            return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
        }

        // Check if retailer exists
        const retailer = await prisma.retailer.findUnique({
            where: { id: retailerId }
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer not found" }, { status: 404 });
        }

        // Check if user already reviewed this retailer
        const existingReview = await prisma.retailerReview.findUnique({
            where: {
                userId_retailerId: {
                    userId: session.user.id,
                    retailerId: retailerId
                }
            }
        });

        if (existingReview) {
            return NextResponse.json({ error: "You have already reviewed this retailer" }, { status: 400 });
        }

        // Create review
        const review = await prisma.retailerReview.create({
            data: {
                rating: parseInt(rating),
                comment: comment || null,
                userId: session.user.id,
                retailerId: retailerId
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

        // Update retailer average rating
        await updateRetailerRating(retailerId);

        // Get updated retailer data
        const updatedRetailer = await prisma.retailer.findUnique({
            where: { id: retailerId },
            select: {
                averageRating: true,
                totalReviews: true
            }
        });

        return NextResponse.json({
            success: true,
            review,
            newAverageRating: updatedRetailer?.averageRating,
            totalReviews: updatedRetailer?.totalReviews
        });
    } catch (error) {
        console.error("Create review error:", error);
        return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
    }
}

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const sort = searchParams.get("sort") || "newest";
        const retailerId = id;

        const skip = (page - 1) * limit;

        // Determine sort order
        let orderBy: any = { createdAt: "desc" }; // newest
        if (sort === "oldest") orderBy = { createdAt: "asc" };
        if (sort === "highest") orderBy = { rating: "desc" };
        if (sort === "lowest") orderBy = { rating: "asc" };

        // Get reviews
        const [reviews, total] = await Promise.all([
            prisma.retailerReview.findMany({
                where: { retailerId },
                include: {
                    user: {
                        select: {
                            name: true,
                            image: true
                        }
                    }
                },
                orderBy,
                skip,
                take: limit
            }),
            prisma.retailerReview.count({
                where: { retailerId }
            })
        ]);

        // Get rating distribution
        const allReviews = await prisma.retailerReview.findMany({
            where: { retailerId },
            select: { rating: true }
        });

        const ratingDistribution = {
            5: allReviews.filter(r => r.rating === 5).length,
            4: allReviews.filter(r => r.rating === 4).length,
            3: allReviews.filter(r => r.rating === 3).length,
            2: allReviews.filter(r => r.rating === 2).length,
            1: allReviews.filter(r => r.rating === 1).length
        };

        // Get retailer stats
        const retailer = await prisma.retailer.findUnique({
            where: { id: retailerId },
            select: {
                averageRating: true,
                totalReviews: true
            }
        });

        return NextResponse.json({
            reviews,
            pagination: {
                total,
                page,
                totalPages: Math.ceil(total / limit)
            },
            stats: {
                averageRating: retailer?.averageRating || 0,
                totalReviews: retailer?.totalReviews || 0,
                ratingDistribution
            }
        });
    } catch (error) {
        console.error("Get reviews error:", error);
        return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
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
            averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
            totalReviews
        }
    });
}
