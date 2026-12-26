import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_REVALIDATION_SECRET;
  const provided = req.nextUrl.searchParams.get("secret");

  if (!secret || provided !== secret) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const topic = req.headers.get("x-shopify-topic") || "";
  if (topic.includes("collection")) {
    revalidateTag("collections", "max");
  }
  revalidateTag("products", "max");

  return NextResponse.json({ revalidated: true, topic, now: Date.now() });
}
