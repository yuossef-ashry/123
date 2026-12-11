import { NextResponse } from "next/server";

import { getGenerations } from "@/lib/data/client";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const brand = params.get("brand")?.trim().toLowerCase();
  const model = params.get("model")?.trim().toLowerCase();
  const chassisCode = params.get("chassisCode")?.trim().toUpperCase();
  const generations = await getGenerations();

  return NextResponse.json(
    generations.filter(
      (generation) =>
        (!brand || generation.brand === brand) &&
        (!model || generation.model.toLowerCase() === model) &&
        (!chassisCode || generation.chassisCodes.includes(chassisCode)),
    ),
  );
}
