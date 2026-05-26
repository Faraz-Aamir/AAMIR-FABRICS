import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/products — list products with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const fabricType = searchParams.get("fabricType");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const newArrivals = searchParams.get("newArrivals");
    const bestSellers = searchParams.get("bestSellers");
    const inStock = searchParams.get("inStock");
    const onSale = searchParams.get("onSale");
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: any = {
      isArchived: false, // Never show archived products
    };

    if (category) where.category = category.toUpperCase();
    if (brand) where.brand = { contains: brand, mode: "insensitive" };
    if (fabricType) where.fabricType = fabricType;
    if (minPrice) where.price = { ...where.price, gte: parseFloat(minPrice) };
    if (maxPrice) where.price = { ...where.price, lte: parseFloat(maxPrice) };
    if (featured === "true") where.isFeatured = true;
    if (newArrivals === "true") where.isNewArrival = true;
    if (bestSellers === "true") where.isBestSeller = true;
    if (inStock === "true") where.isOutOfStock = false;
    if (onSale === "true") where.discountPrice = { not: null }; // Only products with a discount
    if (search) {
      // PostgreSQL `contains` is case-sensitive, so use mode: "insensitive"
      const term = search.toLowerCase();
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { brand: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
        { fabricType: { contains: term, mode: "insensitive" } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    if (sort === "price-desc") orderBy = { price: "desc" };
    if (sort === "name") orderBy = { name: "asc" };

    const total = await prisma.product.count({ where });
    const products = await prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// Allowed fields for product creation (prevents unknown fields from reaching Prisma)
const ALLOWED_PRODUCT_FIELDS = [
  "name", "slug", "brand", "category", "fabricType",
  "price", "originalPrice", "discountPrice", "discountPercent", "discountExpiry",
  "description", "images", "sizes", "colors",
  "stockQuantity", "isOutOfStock", "isFeatured", "isNewArrival", "isBestSeller", "isArchived",
  "tags", "restockDate",
] as const;

// Required fields for product creation
const REQUIRED_PRODUCT_FIELDS = [
  "name", "slug", "brand", "category", "fabricType",
  "price", "description", "images", "sizes", "colors",
] as const;

// POST /api/products — create a product (admin/staff only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !["ADMIN", "STAFF"].includes(session.user?.role)) {
      return NextResponse.json({ error: "Unauthorized — you must be logged in as Admin or Staff" }, { status: 401 });
    }

    const data = await request.json();

    // Validate required fields
    const missing = REQUIRED_PRODUCT_FIELDS.filter(
      (field) => !data[field] && data[field] !== 0
    );
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate types
    if (typeof data.price !== "number" || data.price < 0) {
      return NextResponse.json({ error: "Price must be a non-negative number" }, { status: 400 });
    }
    if (typeof data.name !== "string" || data.name.trim().length === 0) {
      return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
    }

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (existing) {
      return NextResponse.json({ error: "A product with this slug already exists. Try a different product name." }, { status: 409 });
    }
    
    // Auto-set out of stock if quantity is 0
    if (data.stockQuantity === 0) {
      data.isOutOfStock = true;
    }
    // Parse discount expiry date
    if (data.discountExpiry) {
      data.discountExpiry = new Date(data.discountExpiry);
    }

    // Strip unknown fields — only pass allowed fields to Prisma to prevent errors
    const cleanData: any = {};
    for (const key of ALLOWED_PRODUCT_FIELDS) {
      if (data[key] !== undefined) {
        cleanData[key] = data[key];
      }
    }

    const product = await prisma.product.create({ data: cleanData });
    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/products error:", error);
    // Return a user-friendly error message
    const message = error?.meta?.cause || error?.message || "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
