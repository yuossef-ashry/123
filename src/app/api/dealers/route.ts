import { NextResponse } from "next/server";

import { getDealers } from "@/lib/data/client";

export async function GET() {
  return NextResponse.json(await getDealers());
}
