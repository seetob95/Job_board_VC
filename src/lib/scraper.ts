import { Company, Job, LocationTag, RoleType, ScrapeResult } from "./types";
import { generateId } from "./utils";
import {
  EUROPEAN_COUNTRIES,
  EUROPEAN_CITIES,
  EUROPEAN_COUNTRY_NAMES,
  isEuropeanLocation,
} from "./european-countries";

export function classifyRoleType(title: string): RoleType {
  const t = title.toLowerCase();

  if (
    t.includes("engineer") ||
    t.includes("developer") ||
    t.includes("sre") ||
    t.includes("devops") ||
    t.includes("frontend") ||
    t.includes("backend") ||
    t.includes("fullstack") ||
    t.includes("full-stack") ||
    t.includes("software") ||
    t.includes("platform") ||
    t.includes("architect") ||
    t.includes("cto")
  )
    return "Engineering";

  if (
    t.includes("product manager") ||
    t.includes("product lead") ||
    t.includes("product owner") ||
    t.includes("product director") ||
    t.includes("vp product") ||
    t.includes("head of product") ||
    (t.includes("pm") && !t.includes("rpm"))
  )
    return "Product";

  if (
    t.includes("design") ||
    t.includes("ux") ||
    t.includes("ui") ||
    t.includes("creative director") ||
    t.includes("brand")
  )
    return "Design";

  if (
    t.includes("data") ||
    t.includes("analytics") ||
    t.includes("machine learning") ||
    t.includes("ml ") ||
    t.includes("ai ") ||
    t.includes("scientist") ||
    t.includes("business intelligence") ||
    t.includes("bi ")
  )
    return "Data & Analytics";

  if (t.includes("research") || t.includes("r&d"))
    return "Research";

  if (
    t.includes("security") ||
    t.includes("infosec") ||
    t.includes("cybersecurity") ||
    t.includes("ciso") ||
    t.includes("threat")
  )
    return "Security";

  if (
    t.includes("it ") ||
    t.includes("system admin") ||
    t.includes("network") ||
    t.includes("helpdesk") ||
    t.includes("support engineer")
  )
    return "IT & Infrastructure";

  if (
    t.includes("marketing") ||
    t.includes("growth") ||
    t.includes("content") ||
    t.includes("seo") ||
    t.includes("sem") ||
    t.includes("demand gen") ||
    t.includes("social media") ||
    t.includes("developer rel") ||
    t.includes("developer advocate") ||
    t.includes("devrel") ||
    t.includes("evangelist")
  )
    return "Marketing";

  if (
    t.includes("communications") ||
    t.includes("public relations") ||
    t.includes("pr ") ||
    t.includes("comms") ||
    t.includes("copywriter") ||
    t.includes("editor")
  )
    return "Communications";

  if (
    t.includes("sales") ||
    t.includes("account executive") ||
    t.includes("business development") ||
    t.includes("bdr") ||
    t.includes("sdr") ||
    t.includes("revenue") ||
    t.includes("partnerships") ||
    t.includes("channel")
  )
    return "Sales & Business Development";

  if (
    t.includes("customer success") ||
    t.includes("customer support") ||
    t.includes("client") ||
    t.includes("solutions engineer") ||
    t.includes("solutions architect") ||
    t.includes("technical account") ||
    t.includes("implementation")
  )
    return "Customer Success";

  if (
    t.includes("consultant") ||
    t.includes("consulting") ||
    t.includes("advisory")
  )
    return "Consulting";

  if (
    t.includes("operations") ||
    t.includes("ops") ||
    t.includes("supply chain") ||
    t.includes("logistics") ||
    t.includes("procurement")
  )
    return "Operations";

  if (
    t.includes("finance") ||
    t.includes("accounting") ||
    t.includes("controller") ||
    t.includes("cfo") ||
    t.includes("treasurer") ||
    t.includes("tax") ||
    t.includes("audit")
  )
    return "Finance & Accounting";

  if (
    t.includes("legal") ||
    t.includes("compliance") ||
    t.includes("counsel") ||
    t.includes("regulatory") ||
    t.includes("policy") ||
    t.includes("privacy")
  )
    return "Legal & Compliance";

  if (
    t.includes("people") ||
    t.includes("talent") ||
    t.includes("recruiter") ||
    t.includes("recruiting") ||
    t.includes("human resources") ||
    t.includes("hr ") ||
    t.includes("culture") ||
    t.includes("dei") ||
    t.includes("workplace")
  )
    return "People & Talent";

  if (
    t.includes("chief") ||
    t.includes("ceo") ||
    t.includes("coo") ||
    t.includes("vp ") ||
    t.includes("vice president") ||
    t.includes("head of") ||
    t.includes("director") ||
    t.includes("general manager")
  )
    return "Executive";

  return "Other";
}

export function parseLocationTags(text: string): LocationTag[] {
  const tags: LocationTag[] = [];
  const foundCountries = new Set<string>();

  // Check for European cities
  for (const [city, code] of Object.entries(EUROPEAN_CITIES)) {
    if (text.toLowerCase().includes(city.toLowerCase())) {
      const country = EUROPEAN_COUNTRIES[code];
      if (!foundCountries.has(country)) {
        tags.push({
          city,
          country,
          continent: "Europe",
          is_remote: false,
        });
        foundCountries.add(country);
      }
    }
  }

  // Check for European countries
  for (const [code, country] of Object.entries(EUROPEAN_COUNTRIES)) {
    if (
      text.toLowerCase().includes(country.toLowerCase()) &&
      !foundCountries.has(country)
    ) {
      tags.push({
        country,
        continent: "Europe",
        is_remote: false,
      });
      foundCountries.add(country);
    }
  }

  // Check for US locations
  const usIndicators = [
    "united states",
    "usa",
    "u.s.",
    "san francisco",
    "new york",
    "nyc",
    "los angeles",
    "seattle",
    "austin",
    "boston",
    "chicago",
    "denver",
    "palo alto",
    "menlo park",
    "mountain view",
    "silicon valley",
    "california",
  ];
  for (const indicator of usIndicators) {
    if (text.toLowerCase().includes(indicator)) {
      if (!foundCountries.has("United States")) {
        tags.push({
          country: "United States",
          continent: "North America",
          is_remote: false,
        });
        foundCountries.add("United States");
      }
      break;
    }
  }

  // Check for remote
  const isRemote =
    text.toLowerCase().includes("remote") ||
    text.toLowerCase().includes("anywhere") ||
    text.toLowerCase().includes("distributed");

  if (isRemote) {
    tags.forEach((t) => (t.is_remote = true));
    if (tags.length === 0) {
      tags.push({
        country: "Remote",
        continent: "Global",
        is_remote: true,
      });
    }
  }

  if (tags.length === 0) {
    tags.push({
      country: "Unspecified",
      continent: "Unknown",
      is_remote: false,
    });
  }

  return tags;
}

export function deepLocationCheck(
  titleLocation: string,
  descriptionText: string
): { tags: LocationTag[]; isEurope: boolean } {
  // Parse locations from both title and description
  const titleTags = parseLocationTags(titleLocation);
  const descTags = parseLocationTags(descriptionText);

  // Merge tags, preferring description-level specificity
  const allTags = [...titleTags];
  for (const dt of descTags) {
    if (!allTags.find((t) => t.country === dt.country)) {
      allTags.push(dt);
    }
  }

  // Deep check: if title says "Remote" but description specifies European locations
  const isEurope =
    allTags.some((t) => t.continent === "Europe") ||
    isEuropeanLocation(descriptionText) ||
    isEuropeanLocation(titleLocation);

  return { tags: allTags, isEurope };
}

// Parse scraped HTML data into structured Company and Job objects
export function parseScrapedData(
  rawData: Array<{
    company_name: string;
    company_description?: string;
    jobs: Array<{
      title: string;
      url: string;
      location?: string;
      description?: string;
    }>;
  }>,
  sourceVC: string
): ScrapeResult {
  const companies: Company[] = [];
  const jobs: Job[] = [];
  const errors: string[] = [];

  for (const item of rawData) {
    try {
      const companyId = generateId();
      companies.push({
        id: companyId,
        name: item.company_name,
        description: item.company_description || "",
        latest_funding_round: "Unknown",
        co_investors: [],
        source_vc: sourceVC,
      });

      for (const jobData of item.jobs) {
        const locationText = `${jobData.title} ${jobData.location || ""} ${jobData.description || ""}`;
        const { tags, isEurope } = deepLocationCheck(
          jobData.location || jobData.title,
          jobData.description || ""
        );

        jobs.push({
          id: generateId(),
          company_id: companyId,
          title: jobData.title,
          description_raw: jobData.description || "",
          location_tags: tags,
          is_europe: isEurope,
          is_priority: false,
          status: "Wishlist",
          url: jobData.url,
          role_type: classifyRoleType(jobData.title),
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      errors.push(
        `Failed to parse ${item.company_name}: ${e instanceof Error ? e.message : "Unknown error"}`
      );
    }
  }

  return { companies, jobs, errors };
}
