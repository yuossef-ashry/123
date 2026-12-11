import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "This concept showroom does not accept reservations." }, { status: 501 });
}
