import Anthropic from "@anthropic-ai/sdk";

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

export interface AIAnalysisResult {
  company_summary: string;
  job_summaries: Array<{
    title: string;
    summary: string;
    detected_locations: Array<{
      city?: string;
      country: string;
      continent: string;
    }>;
    is_europe: boolean;
    role_type: string;
  }>;
  funding_info?: {
    round?: string;
    date?: string;
    co_investors?: string[];
  };
}

export async function analyzeCompanyAndJobs(
  companyName: string,
  companyDescription: string,
  jobs: Array<{ title: string; description: string; location?: string }>
): Promise<AIAnalysisResult | null> {
  if (!anthropic) {
    return null;
  }

  const prompt = `Analyze this company and its job listings. Return a JSON object with the following structure:

{
  "company_summary": "One sentence summary of what the company does",
  "job_summaries": [
    {
      "title": "exact job title",
      "summary": "One sentence summary of the role",
      "detected_locations": [{"city": "optional", "country": "country name", "continent": "continent name"}],
      "is_europe": true/false,
      "role_type": "Engineering|Product|Design|Data|Marketing|Sales|Operations|Finance|Legal|HR|Other"
    }
  ],
  "funding_info": {
    "round": "if mentioned (e.g. Series B)",
    "date": "if mentioned",
    "co_investors": ["if mentioned"]
  }
}

CRITICAL LOCATION RULES:
- Scan the FULL job description text for location requirements, not just the title
- If a role says "Remote" but description says "must be based in UK/Germany", mark as Europe
- Look for phrases like "based in", "resident in", "located in", "eligible to work in"
- EMEA, EU, Europe count as European locations
- Be thorough - check every sentence for location clues

Company: ${companyName}
Description: ${companyDescription}

Jobs:
${jobs.map((j, i) => `--- Job ${i + 1} ---\nTitle: ${j.title}\nLocation field: ${j.location || "Not specified"}\nDescription: ${j.description}`).join("\n\n")}

Return ONLY valid JSON, no markdown.`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    return JSON.parse(text) as AIAnalysisResult;
  } catch (error) {
    console.error("AI analysis failed:", error);
    return null;
  }
}

export async function enrichWithFunding(
  companyName: string
): Promise<{ round?: string; date?: string; co_investors?: string[] } | null> {
  if (!anthropic) return null;

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `What is the latest known funding round for "${companyName}"? Return JSON only: {"round": "Series X", "date": "YYYY-MM", "co_investors": ["investor1", "investor2"]}. If unknown, return {"round": "Unknown"}. Return ONLY valid JSON.`,
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    return JSON.parse(text);
  } catch {
    return null;
  }
}
