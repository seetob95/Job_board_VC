-- VC Portfolio Aggregator Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types
CREATE TYPE application_status AS ENUM (
  'Wishlist', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Ghosted'
);

CREATE TYPE funding_round AS ENUM (
  'Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D+', 'IPO', 'Unknown'
);

-- VCs table
CREATE TABLE vcs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  portfolio_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  summary_ai TEXT,
  latest_funding_round funding_round DEFAULT 'Unknown',
  funding_date DATE,
  co_investors TEXT[] DEFAULT '{}',
  source_vc TEXT NOT NULL,
  logo_url TEXT,
  website TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Jobs table
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary_ai TEXT,
  description_raw TEXT,
  location_tags JSONB DEFAULT '[]',
  is_europe BOOLEAN DEFAULT false,
  is_priority BOOLEAN DEFAULT false,
  status application_status DEFAULT 'Wishlist',
  url TEXT NOT NULL,
  role_type TEXT DEFAULT 'Other',
  posted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_jobs_company_id ON jobs(company_id);
CREATE INDEX idx_jobs_is_europe ON jobs(is_europe);
CREATE INDEX idx_jobs_is_priority ON jobs(is_priority);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_role_type ON jobs(role_type);
CREATE INDEX idx_companies_source_vc ON companies(source_vc);

-- Seed VCs
INSERT INTO vcs (name, portfolio_url) VALUES
  ('Sequoia Capital', 'https://www.sequoiacap.com/our-companies/'),
  ('Atomico', 'https://www.atomico.com/portfolio/'),
  ('Lakestar', 'https://www.lakestar.com/portfolio'),
  ('Khosla Ventures', 'https://www.khoslaventures.com/portfolio/'),
  ('a16z', 'https://a16z.com/portfolio/'),
  ('Index Ventures', 'https://www.indexventures.com/companies/'),
  ('Accel', 'https://www.accel.com/companies'),
  ('Benchmark', 'https://www.benchmark.com/portfolio/'),
  ('Founders Fund', 'https://foundersfund.com/portfolio/'),
  ('Bessemer Venture Partners', 'https://www.bvp.com/portfolio'),
  ('Northzone', 'https://northzone.com/portfolio/');

-- Row Level Security (optional, for multi-user)
-- ALTER TABLE vcs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
