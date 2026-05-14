import { NextResponse } from "next/server";
import { scoreMatches } from "@/lib/jobs/score-matches";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handleCronRequest(request);
}

export async function POST(request: Request) {
  return handleCronRequest(request);
}

async function handleCronRequest(request: Request) {
  const authResponse = authorizeCronRequest(request);
  if (authResponse) return authResponse;

  try {
    const details = await scoreMatches();
    return NextResponse.json({
      success: true,
      message: "Points recalculation completed",
      details
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Points recalculation failed",
        details: {
          error: error instanceof Error ? error.message : "Unknown error"
        }
      },
      { status: 500 }
    );
  }
}

function authorizeCronRequest(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return NextResponse.json(
      {
        success: false,
        message: "CRON_SECRET is not configured",
        details: null
      },
      { status: 500 }
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json(
      {
        success: false,
        message: "Unauthorized",
        details: null
      },
      { status: 401 }
    );
  }

  return null;
}
