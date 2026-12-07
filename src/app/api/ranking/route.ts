import { NextResponse } from "next/server";
import { getWeeklyRanking } from "@/lib/quiz-service";

export async function GET() {
  const data = await getWeeklyRanking();
  return NextResponse.json(data);
}
