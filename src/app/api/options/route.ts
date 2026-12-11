import { NextResponse } from "next/server";

import { getOptions } from "@/lib/data/client";

export async function GET(request: Request) {
  const variantId = new URL(request.url).searchParams.get("variantId");
  const options = await getOptions();
  return NextResponse.json(variantId ? options.filter((o) => o.variantId === variantId) : options);
}
