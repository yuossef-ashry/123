import { NextResponse } from "next/server";

import { getModels } from "@/lib/data/client";

export async function GET(request: Request) {
  const brand = new URL(request.url).searchParams.get("brand");
  const models = await getModels();
  return NextResponse.json(brand ? models.filter((m) => m.brandId === brand) : models);
}
