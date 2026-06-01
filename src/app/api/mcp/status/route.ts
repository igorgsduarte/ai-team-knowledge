import { NextResponse } from "next/server";

// External MCP health endpoint for HTTP clients.
export async function GET() {
  return NextResponse.json({ ok: true, service: "mcp", timestamp: new Date().toISOString() });
}
