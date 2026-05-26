import { NextResponse } from "next/server";

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function apiData<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}
