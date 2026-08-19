import { NextRequest, NextResponse } from "next/server";
import { runDailyEvaluation } from "@/lib/evaluation/evaluator";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}

async function handleCron(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const secretParam = req.nextUrl.searchParams.get("secret");
    const cronSecret = process.env.CRON_SECRET;

    // Verify secret header or query param if CRON_SECRET is configured
    if (cronSecret) {
      const isHeaderValid = authHeader === `Bearer ${cronSecret}`;
      const isParamValid = secretParam === cronSecret;

      if (!isHeaderValid && !isParamValid) {
        return NextResponse.json(
          { error: "Unauthorized: Invalid CRON_SECRET" },
          { status: 401 }
        );
      }
    }

    const summary = await runDailyEvaluation();
    return NextResponse.json({
      success: true,
      message: "Daily evaluation executed successfully",
      summary,
    });
  } catch (error: any) {
    console.error("Cron Evaluation Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to run daily evaluation",
      },
      { status: 500 }
    );
  }
}
