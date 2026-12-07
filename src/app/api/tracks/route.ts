import { NextResponse } from "next/server";
import { getAllTracks } from "@/lib/quiz-service";

export async function GET() {
  const tracks = getAllTracks();
  return NextResponse.json({ tracks });
}
