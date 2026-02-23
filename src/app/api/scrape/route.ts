import { NextRequest, NextResponse } from "next/server";
import { parseScrapedData, classifyRoleType, deepLocationCheck } from "@/lib/scraper";
import { generateId } from "@/lib/utils";
import { Company, Job, FundingRound } from "@/lib/types";

// Demo data for testing the UI without live scraping
function generateDemoData(): { companies: Company[]; jobs: Job[] } {
  const demoCompanies: Array<{
    name: string;
    description: string;
    summary: string;
    funding: FundingRound;
    fundingDate: string;
    coInvestors: string[];
    vc: string;
    jobs: Array<{
      title: string;
      location: string;
      description: string;
      url: string;
    }>;
  }> = [
    {
      name: "Stripe",
      description: "Financial infrastructure for the internet",
      summary: "Global payments and financial infrastructure platform enabling businesses to accept payments and manage revenue.",
      funding: "Series D+",
      fundingDate: "2023-03-15",
      coInvestors: ["Sequoia", "a16z", "GV", "Tiger Global"],
      vc: "Sequoia Capital",
      jobs: [
        {
          title: "Senior Software Engineer, Payments",
          location: "Dublin, Ireland",
          description: "Join the Payments team in Dublin. Must be eligible to work in Ireland or the EU. Remote within Europe possible. Build and scale the payment processing infrastructure that powers millions of businesses.",
          url: "https://stripe.com/jobs/1",
        },
        {
          title: "Staff Engineer, Infrastructure",
          location: "San Francisco, CA",
          description: "Work on core infrastructure in San Francisco. Build the foundational platform that supports all of Stripe's products.",
          url: "https://stripe.com/jobs/2",
        },
        {
          title: "Product Manager, Connect",
          location: "London, UK",
          description: "Lead product strategy for Stripe Connect in London. Based in the UK office, working with platform customers across EMEA.",
          url: "https://stripe.com/jobs/3",
        },
        {
          title: "Data Scientist",
          location: "Remote (US/EU)",
          description: "Remote role open to candidates based in the United States or European Union. Work on machine learning models for fraud detection.",
          url: "https://stripe.com/jobs/4",
        },
      ],
    },
    {
      name: "Figma",
      description: "Collaborative design platform",
      summary: "Browser-based collaborative interface design tool used by millions of designers and teams worldwide.",
      funding: "Series D+",
      fundingDate: "2022-06-01",
      coInvestors: ["a16z", "Greylock", "Index Ventures", "Sequoia"],
      vc: "Index Ventures",
      jobs: [
        {
          title: "Software Engineer, Editor",
          location: "London, UK",
          description: "Work on the core Figma editor experience in our London office. Must be based in the United Kingdom.",
          url: "https://figma.com/jobs/1",
        },
        {
          title: "Senior Product Designer",
          location: "Berlin, Germany",
          description: "Join our design team in Berlin. Help shape the future of collaborative design tools from our European hub.",
          url: "https://figma.com/jobs/2",
        },
        {
          title: "Engineering Manager, FigJam",
          location: "San Francisco, CA",
          description: "Lead the FigJam engineering team in San Francisco. Build the future of collaborative whiteboarding.",
          url: "https://figma.com/jobs/3",
        },
      ],
    },
    {
      name: "Klarna",
      description: "Buy now, pay later payments platform",
      summary: "Swedish fintech company providing online payment solutions including buy now, pay later services.",
      funding: "Series D+",
      fundingDate: "2024-08-01",
      coInvestors: ["Sequoia", "Silver Lake", "SoftBank"],
      vc: "Atomico",
      jobs: [
        {
          title: "Backend Engineer, Payments",
          location: "Stockholm, Sweden",
          description: "Build payment processing systems in Stockholm. Join our engineering team in our HQ.",
          url: "https://klarna.com/jobs/1",
        },
        {
          title: "Senior Frontend Engineer",
          location: "Berlin, Germany",
          description: "Work on consumer-facing products from our Berlin office. React and TypeScript expertise required.",
          url: "https://klarna.com/jobs/2",
        },
        {
          title: "Data Engineer",
          location: "Remote (Europe)",
          description: "Fully remote role for European residents. Build data pipelines and analytics infrastructure. Must be based in a European country.",
          url: "https://klarna.com/jobs/3",
        },
        {
          title: "ML Engineer, Risk",
          location: "Stockholm, Sweden",
          description: "Apply machine learning to credit risk assessment. Based in Stockholm with hybrid work options.",
          url: "https://klarna.com/jobs/4",
        },
      ],
    },
    {
      name: "Vercel",
      description: "Frontend cloud platform",
      summary: "Cloud platform for frontend developers providing hosting, serverless functions, and development tools built around Next.js.",
      funding: "Series D+",
      fundingDate: "2024-05-01",
      coInvestors: ["Accel", "GV", "Bedrock Capital"],
      vc: "Accel",
      jobs: [
        {
          title: "Software Engineer, Edge Runtime",
          location: "Remote (Global)",
          description: "Work on the Vercel Edge Runtime from anywhere in the world. Build the infrastructure that powers millions of websites.",
          url: "https://vercel.com/jobs/1",
        },
        {
          title: "Senior Engineer, Next.js",
          location: "Remote (US/Europe)",
          description: "Contribute to Next.js, the React framework. Remote position open to candidates in the US or Europe. Must be in US or EU timezone.",
          url: "https://vercel.com/jobs/2",
        },
        {
          title: "Developer Advocate",
          location: "London, UK",
          description: "Based in London, represent Vercel at European conferences and engage with the developer community across EMEA.",
          url: "https://vercel.com/jobs/3",
        },
      ],
    },
    {
      name: "Databricks",
      description: "Data and AI platform",
      summary: "Unified analytics platform combining data engineering, data science, and business analytics on a lakehouse architecture.",
      funding: "Series D+",
      fundingDate: "2023-09-14",
      coInvestors: ["a16z", "Coatue", "Tiger Global", "Franklin Templeton"],
      vc: "a16z",
      jobs: [
        {
          title: "Staff Software Engineer, Runtime",
          location: "Amsterdam, Netherlands",
          description: "Join our Amsterdam engineering office. Work on the Databricks runtime and Spark infrastructure. Netherlands-based position.",
          url: "https://databricks.com/jobs/1",
        },
        {
          title: "Senior ML Engineer",
          location: "San Francisco, CA",
          description: "Build ML infrastructure and tooling in San Francisco. Work on MLflow and model serving platforms.",
          url: "https://databricks.com/jobs/2",
        },
        {
          title: "Solutions Architect",
          location: "Munich, Germany",
          description: "Work with enterprise customers across DACH region from our Munich office. Technical pre-sales and implementation guidance.",
          url: "https://databricks.com/jobs/3",
        },
        {
          title: "Product Manager, Notebooks",
          location: "London, UK",
          description: "Lead product strategy for Databricks notebooks from our London office. Collaborate with engineering teams globally.",
          url: "https://databricks.com/jobs/4",
        },
      ],
    },
    {
      name: "Revolut",
      description: "Digital banking and financial services",
      summary: "Digital banking app offering currency exchange, stock trading, crypto, and various financial services globally.",
      funding: "Series D+",
      fundingDate: "2024-07-01",
      coInvestors: ["SoftBank", "Tiger Global", "Index Ventures"],
      vc: "Index Ventures",
      jobs: [
        {
          title: "Backend Engineer, Crypto",
          location: "London, UK",
          description: "Build cryptocurrency trading infrastructure in our London HQ. Must have right to work in the UK.",
          url: "https://revolut.com/jobs/1",
        },
        {
          title: "iOS Engineer",
          location: "Barcelona, Spain",
          description: "Work on the Revolut iOS app from our Barcelona tech hub. SwiftUI experience preferred.",
          url: "https://revolut.com/jobs/2",
        },
        {
          title: "Senior Android Engineer",
          location: "Bucharest, Romania",
          description: "Join our Bucharest engineering center. Build features for millions of users on Android.",
          url: "https://revolut.com/jobs/3",
        },
        {
          title: "Head of Compliance, EU",
          location: "Vilnius, Lithuania",
          description: "Lead compliance efforts for EU operations from our Vilnius office. Regulatory expertise required.",
          url: "https://revolut.com/jobs/4",
        },
        {
          title: "Growth Marketing Manager",
          location: "Berlin, Germany",
          description: "Drive user acquisition across German-speaking markets from our Berlin office.",
          url: "https://revolut.com/jobs/5",
        },
      ],
    },
    {
      name: "Notion",
      description: "All-in-one workspace for notes and collaboration",
      summary: "Productivity platform that combines notes, docs, databases, and project management in a unified workspace.",
      funding: "Series C",
      fundingDate: "2022-10-01",
      coInvestors: ["Sequoia", "Index Ventures", "Coatue"],
      vc: "Index Ventures",
      jobs: [
        {
          title: "Software Engineer, API Platform",
          location: "San Francisco, CA",
          description: "Build and scale the Notion API platform. San Francisco based with hybrid work.",
          url: "https://notion.so/jobs/1",
        },
        {
          title: "Senior Software Engineer, AI",
          location: "New York, NY",
          description: "Work on Notion AI features. Based in our New York office.",
          url: "https://notion.so/jobs/2",
        },
        {
          title: "Product Designer",
          location: "Dublin, Ireland",
          description: "Join our European design team in Dublin. Shape the Notion experience for global users.",
          url: "https://notion.so/jobs/3",
        },
      ],
    },
    {
      name: "Wiz",
      description: "Cloud security platform",
      summary: "Cloud security company providing agentless scanning and risk assessment for cloud infrastructure.",
      funding: "Series D+",
      fundingDate: "2024-05-01",
      coInvestors: ["Sequoia", "Index", "Insight Partners", "Greenoaks"],
      vc: "Sequoia Capital",
      jobs: [
        {
          title: "Security Researcher",
          location: "Tel Aviv, Israel",
          description: "Conduct cloud security research. Based in Tel Aviv office.",
          url: "https://wiz.io/jobs/1",
        },
        {
          title: "Full Stack Engineer",
          location: "London, UK",
          description: "Build the Wiz platform from our London office. React and Go experience preferred. UK-based role.",
          url: "https://wiz.io/jobs/2",
        },
        {
          title: "Sales Engineer, DACH",
          location: "Munich, Germany",
          description: "Support enterprise customers in the DACH region. Based in Munich with travel across Germany, Austria, and Switzerland.",
          url: "https://wiz.io/jobs/3",
        },
      ],
    },
    {
      name: "Mistral AI",
      description: "European AI research and deployment",
      summary: "Paris-based AI company building open-source and commercial large language models, positioning as Europe's leading AI lab.",
      funding: "Series B",
      fundingDate: "2024-06-01",
      coInvestors: ["a16z", "Lightspeed", "BPI France", "General Catalyst"],
      vc: "a16z",
      jobs: [
        {
          title: "Research Scientist, LLM",
          location: "Paris, France",
          description: "Conduct cutting-edge research on large language models. Based in our Paris headquarters. Must be eligible to work in France.",
          url: "https://mistral.ai/jobs/1",
        },
        {
          title: "ML Infrastructure Engineer",
          location: "Paris, France",
          description: "Build training and serving infrastructure for large-scale models. Paris-based with flexible remote days.",
          url: "https://mistral.ai/jobs/2",
        },
        {
          title: "Developer Relations Lead",
          location: "Remote (Europe)",
          description: "Lead developer relations across Europe. Remote-first role, must be based in a European country. Regular travel to Paris.",
          url: "https://mistral.ai/jobs/3",
        },
      ],
    },
    {
      name: "Celonis",
      description: "Process mining and execution management",
      summary: "German enterprise software company specializing in process mining, helping organizations optimize business processes with AI.",
      funding: "Series D+",
      fundingDate: "2022-06-01",
      coInvestors: ["Accel", "Arena Holdings", "Durable Capital"],
      vc: "Accel",
      jobs: [
        {
          title: "Senior Software Engineer, Platform",
          location: "Munich, Germany",
          description: "Work on the Celonis Execution Management System in Munich. Java and Kotlin experience required.",
          url: "https://celonis.com/jobs/1",
        },
        {
          title: "Product Manager, AI Features",
          location: "Munich, Germany",
          description: "Lead AI product strategy from our Munich HQ. Work with ML engineering to ship intelligent process mining features.",
          url: "https://celonis.com/jobs/2",
        },
        {
          title: "Solutions Engineer",
          location: "Madrid, Spain",
          description: "Support customers in Southern Europe from our Madrid office. Technical consulting and implementation.",
          url: "https://celonis.com/jobs/3",
        },
      ],
    },
  ];

  const companies: Company[] = [];
  const jobs: Job[] = [];

  for (const demo of demoCompanies) {
    const companyId = generateId();
    companies.push({
      id: companyId,
      name: demo.name,
      description: demo.description,
      summary_ai: demo.summary,
      latest_funding_round: demo.funding,
      funding_date: demo.fundingDate,
      co_investors: demo.coInvestors,
      source_vc: demo.vc,
    });

    for (const jobData of demo.jobs) {
      const { tags, isEurope } = deepLocationCheck(
        jobData.location,
        jobData.description
      );

      jobs.push({
        id: generateId(),
        company_id: companyId,
        title: jobData.title,
        summary_ai: jobData.description.split(".")[0] + ".",
        description_raw: jobData.description,
        location_tags: tags,
        is_europe: isEurope,
        is_priority: false,
        status: "Wishlist",
        url: jobData.url,
        role_type: classifyRoleType(jobData.title),
        created_at: new Date().toISOString(),
      });
    }
  }

  return { companies, jobs };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Demo mode
    if (body.demo) {
      const data = generateDemoData();
      return NextResponse.json(data);
    }

    const { vc_name, portfolio_url } = body;

    if (!vc_name || !portfolio_url) {
      return NextResponse.json(
        { error: "vc_name and portfolio_url are required" },
        { status: 400 }
      );
    }

    // Attempt to scrape the portfolio URL
    // In production, this would use Playwright/Firecrawl/Browserless
    // For now, we use fetch + cheerio for basic HTML parsing
    try {
      const response = await fetch(portfolio_url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        // If scraping fails, return empty data rather than error
        return NextResponse.json({
          companies: [],
          jobs: [],
          message: `Could not reach ${portfolio_url} (status ${response.status}). Configure Playwright or Firecrawl for production scraping.`,
        });
      }

      const html = await response.text();

      // Basic extraction - in production this would be much more sophisticated
      // using Playwright for JS-rendered pages and custom parsers per VC
      const { load } = await import("cheerio");
      const $ = load(html);

      // Generic extraction: try common patterns
      const companyLinks: Array<{
        name: string;
        url: string;
        description: string;
      }> = [];

      // Try common portfolio page patterns
      $("a[href]").each((_, el) => {
        const $el = $(el);
        const href = $el.attr("href") || "";
        const text = $el.text().trim();

        // Skip navigation/footer links
        if (
          text.length > 2 &&
          text.length < 100 &&
          !href.includes("twitter") &&
          !href.includes("linkedin") &&
          !href.includes("facebook") &&
          !href.startsWith("#") &&
          !href.includes("mailto")
        ) {
          const parentText = $el.parent().text().trim();
          if (parentText.length > text.length + 5) {
            companyLinks.push({
              name: text,
              url: href.startsWith("http")
                ? href
                : new URL(href, portfolio_url).toString(),
              description: parentText.replace(text, "").trim().slice(0, 200),
            });
          }
        }
      });

      // Deduplicate and limit
      const seen = new Set<string>();
      const uniqueCompanies = companyLinks.filter((c) => {
        if (seen.has(c.name.toLowerCase())) return false;
        seen.add(c.name.toLowerCase());
        return true;
      }).slice(0, 50);

      // Convert to our data format
      const companies: Company[] = [];
      const jobs: Job[] = [];

      for (const item of uniqueCompanies) {
        const companyId = generateId();
        companies.push({
          id: companyId,
          name: item.name,
          description: item.description,
          latest_funding_round: "Unknown",
          co_investors: [],
          source_vc: vc_name,
          website: item.url,
        });
      }

      return NextResponse.json({
        companies,
        jobs,
        message: `Extracted ${companies.length} companies from ${vc_name}. Job details require deeper scraping with Playwright.`,
      });
    } catch (fetchError) {
      return NextResponse.json({
        companies: [],
        jobs: [],
        message: `Scraping ${vc_name} failed: ${fetchError instanceof Error ? fetchError.message : "Unknown error"}. For production use, configure Playwright or Firecrawl.`,
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid request body",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 400 }
    );
  }
}
