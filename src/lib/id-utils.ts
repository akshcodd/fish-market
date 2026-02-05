import prisma from "./prisma";

/**
 * Fetches the next sequential numeric ID for a given model.
 */
export async function getNextNumericId(model: "user" | "retailer"): Promise<number> {
    const maxRecord = await (prisma[model] as any).findFirst({
        orderBy: { numericId: "desc" },
        where: { NOT: { numericId: null } },
        select: { numericId: true },
    });

    return (maxRecord?.numericId || 0) + 1;
}
