import { NextResponse } from "next/server";
import { searchProductSuggestions } from "@/features/search/actions/search-queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  if (query.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  const results = await searchProductSuggestions(query, 6);
  return NextResponse.json({ results });
}
