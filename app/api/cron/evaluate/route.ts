import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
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
    if (!isCronAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
