export type FundingRound =
  | "Pre-Seed"
  | "Seed"
  | "Series A"
  | "Series B"
  | "Series C"
  | "Series D+"
  | "IPO"
  | "Unknown";

export type ApplicationStatus =
  | "Wishlist"
  | "Applied"
  | "Interviewing"
  | "Offer"
  | "Rejected"
  | "Ghosted";

export interface VC {
  id: string;
  name: string;
  portfolio_url: string;
  is_active: boolean;
}

export interface Company {
  id: string;
  name: string;
  description: string;
  summary_ai?: string;
  latest_funding_round: FundingRound;
  funding_date?: string;
  co_investors: string[];
  source_vc: string;
  logo_url?: string;
  website?: string;
}

export interface Job {
  id: string;
  company_id: string;
  title: string;
  summary_ai?: string;
  description_raw: string;
  location_tags: LocationTag[];
  is_europe: boolean;
  is_priority: boolean;
  status: ApplicationStatus;
  url: string;
  role_type: RoleType;
  posted_at?: string;
  created_at: string;
}

export interface LocationTag {
  city?: string;
  country: string;
  continent: string;
  is_remote: boolean;
}

export type RoleType =
  | "Engineering"
  | "Product"
  | "Design"
  | "Data"
  | "Marketing"
  | "Sales"
  | "Operations"
  | "Finance"
  | "Legal"
  | "HR"
  | "Other";

export interface CompanyWithJobs extends Company {
  jobs: Job[];
}

export interface FilterState {
  europeOnly: boolean;
  countries: string[];
  roleTypes: RoleType[];
  vcFirms: string[];
  statuses: ApplicationStatus[];
  priorityOnly: boolean;
  searchQuery: string;
}

export interface ScrapeResult {
  companies: Company[];
  jobs: Job[];
  errors: string[];
}
