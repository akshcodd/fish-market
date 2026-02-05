import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// Validation schema for query parameters
const querySchema = z.object({
    page: z.string().optional().default("1"),
    limit: z.string().optional().default("20"),
    category: z.string().optional(),
    search: z.string().optional(),
    sort: z.enum(["newest", "price-asc", "price-desc", "name"]).optional().default("newest"),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
});

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);

        // Parse and validate query parameters
        const params = querySchema.parse({
            page: searchParams.get("page") || "1",
            limit: searchParams.get("limit") || "20",
            category: searchParams.get("category") || undefined,
            search: searchParams.get("search") || undefined,
            sort: searchParams.get("sort") || "newest",
            minPrice: searchParams.get("minPrice") || undefined,
            maxPrice: searchParams.get("maxPrice") || undefined,
        });

        const page = parseInt(params.page);
        const limit = parseInt(params.limit);
        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {
            stock: { gt: 0 }, // Only show products in stock
        };

        // Category filter
        if (params.category && params.category !== "all") {
            where.categoryId = params.category;
        }

        // Search filter
        if (params.search) {
            where.OR = [
                { name: { contains: params.search, mode: "insensitive" } },
                { description: { contains: params.search, mode: "insensitive" } },
                {
                    category: {
                        name: { contains: params.search, mode: "insensitive" }
                    }
                },
            ];
        }

        // Price range filter
        if (params.minPrice || params.maxPrice) {
            where.price = {};
            if (params.minPrice) where.price.gte = parseFloat(params.minPrice);
            if (params.maxPrice) where.price.lte = parseFloat(params.maxPrice);
        }

        // Build orderBy clause
        let orderBy: any = { createdAt: "desc" }; // Default: newest first

        switch (params.sort) {
            case "price-asc":
                orderBy = { price: "asc" };
                break;
            case "price-desc":
                orderBy = { price: "desc" };
                break;
            case "name":
                orderBy = { name: "asc" };
                break;
            case "newest":
            default:
                orderBy = { createdAt: "desc" };
                break;
        }

        // Fetch products and total count in parallel
        const [products, totalCount] = await Promise.all([
            prisma.product.findMany({
                where,
                include: {
                    retailer: {
                        select: {
                            id: true,
                            storeName: true,
                            totalReviews: true,
                        }
                    },
                    category: {
                        select: {
                            id: true,
                            name: true,
                        }
                    },
                },
                orderBy,
                take: limit,
                skip,
            }),
            prisma.product.count({ where }),
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        return NextResponse.json({
            products,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
                hasMore: page < totalPages,
            },
            filters: {
                category: params.category,
                search: params.search,
                sort: params.sort,
            }
        });
    } catch (error) {
        console.error("Get products error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({
                error: "Invalid query parameters",
                details: error.issues
            }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

