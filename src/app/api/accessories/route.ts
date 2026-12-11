import { NextResponse } from "next/server";

import { getAccessories } from "@/lib/data/client";

export async function GET() {
  return NextResponse.json(await getAccessories());
}
