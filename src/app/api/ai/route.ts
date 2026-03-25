import { NextRequest, NextResponse } from "next/server";
import { analyzeCompanyAndJobs, enrichWithFunding } from "@/lib/ai";

export async function POST(request: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      message: "ANTHROPIC_API_KEY not configured. AI enrichment skipped.",
    });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { companies, jobs } = body;

    if (!companies || !jobs) {
      return NextResponse.json({
        message: "No data to enrich. Pass companies and jobs arrays.",
      });
    }

    const results = [];

    for (const company of companies) {
      const companyJobs = jobs.filter(
        (j: { company_id: string }) => j.company_id === company.id
      );

      // AI analysis
      const analysis = await analyzeCompanyAndJobs(
        company.name,
        company.description || "",
        companyJobs.map((j: { title: string; description_raw: string }) => ({
          title: j.title,
          description: j.description_raw,
        }))
      );

      // Funding enrichment
      const funding = await enrichWithFunding(company.name);

      results.push({
        company_id: company.id,
        analysis,
        funding,
      });
    }

    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      {
        error: "AI enrichment failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
