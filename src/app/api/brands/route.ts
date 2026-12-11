import { NextResponse } from "next/server";

import { getBrands } from "@/lib/data/client";

export async function GET() {
  return NextResponse.json(await getBrands());
}
