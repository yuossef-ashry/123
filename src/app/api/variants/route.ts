import { NextResponse } from "next/server";

import { getVariants } from "@/lib/data/client";

export async function GET(request: Request) {
  const modelId = new URL(request.url).searchParams.get("modelId");
  const variants = await getVariants();
  return NextResponse.json(modelId ? variants.filter((v) => v.modelId === modelId) : variants);
}
