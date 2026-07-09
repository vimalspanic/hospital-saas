import { NextResponse } from "next/server";

const BACKEND_URL =
    process.env.BACKEND_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    (process.env.NODE_ENV === "production"
        ? "http://backend:8080"
        : "http://localhost:18080");

export async function POST(request: Request) {
    const url = new URL("/api/v1/tokens/issue", BACKEND_URL);
    const body = await request.text();

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body,
    });

    const data = await response.text();
    return new NextResponse(data, {
        status: response.status,
        headers: { "Content-Type": "application/json" },
    });
}
