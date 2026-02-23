"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  VC,
  Company,
  Job,
  CompanyWithJobs,
  FilterState,
  ApplicationStatus,
  RoleType,
} from "./types";
import { SEED_VCS } from "./seed";
import { EUROPEAN_COUNTRY_NAMES } from "./european-countries";

interface AppState {
  // Data
  vcs: VC[];
  companies: Company[];
  jobs: Job[];

  // Filters
  filters: FilterState;

  // UI
  isLoading: boolean;
  isScraping: boolean;
  scrapeProgress: string;
  commandOpen: boolean;

  // Actions - VCs
  addVC: (vc: VC) => void;
  removeVC: (id: string) => void;
  toggleVC: (id: string) => void;

  // Actions - Data
  setCompanies: (companies: Company[]) => void;
  setJobs: (jobs: Job[]) => void;
  addCompanies: (companies: Company[]) => void;
  addJobs: (jobs: Job[]) => void;

  // Actions - Job updates
  togglePriority: (jobId: string) => void;
  setJobStatus: (jobId: string, status: ApplicationStatus) => void;

  // Actions - Filters
  setEuropeOnly: (value: boolean) => void;
  setCountries: (countries: string[]) => void;
  setRoleTypes: (types: RoleType[]) => void;
  setVCFirms: (firms: string[]) => void;
  setStatuses: (statuses: ApplicationStatus[]) => void;
  setPriorityOnly: (value: boolean) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;

  // Actions - UI
  setIsLoading: (value: boolean) => void;
  setIsScraping: (value: boolean) => void;
  setScrapeProgress: (value: string) => void;
  setCommandOpen: (value: boolean) => void;

  // Computed
  getFilteredCompaniesWithJobs: () => CompanyWithJobs[];
  getStats: () => {
    totalJobs: number;
    europeJobs: number;
    totalCompanies: number;
    priorityJobs: number;
    appliedJobs: number;
  };
}

const defaultFilters: FilterState = {
  europeOnly: false,
  countries: [],
  roleTypes: [],
  vcFirms: [],
  statuses: [],
  priorityOnly: false,
  searchQuery: "",
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial data
      vcs: SEED_VCS,
      companies: [],
      jobs: [],
      filters: defaultFilters,
      isLoading: false,
      isScraping: false,
      scrapeProgress: "",
      commandOpen: false,

      // VC actions
      addVC: (vc) => set((s) => ({ vcs: [...s.vcs, vc] })),
      removeVC: (id) => set((s) => ({ vcs: s.vcs.filter((v) => v.id !== id) })),
      toggleVC: (id) =>
        set((s) => ({
          vcs: s.vcs.map((v) =>
            v.id === id ? { ...v, is_active: !v.is_active } : v
          ),
        })),

      // Data actions
      setCompanies: (companies) => set({ companies }),
      setJobs: (jobs) => set({ jobs }),
      addCompanies: (companies) =>
        set((s) => ({
          companies: [
            ...s.companies.filter(
              (c) => !companies.find((nc) => nc.name === c.name)
            ),
            ...companies,
          ],
        })),
      addJobs: (jobs) =>
        set((s) => ({
          jobs: [
            ...s.jobs.filter((j) => !jobs.find((nj) => nj.url === j.url)),
            ...jobs,
          ],
        })),

      // Job update actions
      togglePriority: (jobId) =>
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, is_priority: !j.is_priority } : j
          ),
        })),
      setJobStatus: (jobId, status) =>
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, status } : j
          ),
        })),

      // Filter actions
      setEuropeOnly: (value) =>
        set((s) => ({ filters: { ...s.filters, europeOnly: value } })),
      setCountries: (countries) =>
        set((s) => ({ filters: { ...s.filters, countries } })),
      setRoleTypes: (types) =>
        set((s) => ({ filters: { ...s.filters, roleTypes: types } })),
      setVCFirms: (firms) =>
        set((s) => ({ filters: { ...s.filters, vcFirms: firms } })),
      setStatuses: (statuses) =>
        set((s) => ({ filters: { ...s.filters, statuses } })),
      setPriorityOnly: (value) =>
        set((s) => ({ filters: { ...s.filters, priorityOnly: value } })),
      setSearchQuery: (query) =>
        set((s) => ({ filters: { ...s.filters, searchQuery: query } })),
      resetFilters: () => set({ filters: defaultFilters }),

      // UI actions
      setIsLoading: (value) => set({ isLoading: value }),
      setIsScraping: (value) => set({ isScraping: value }),
      setScrapeProgress: (value) => set({ scrapeProgress: value }),
      setCommandOpen: (value) => set({ commandOpen: value }),

      // Computed
      getFilteredCompaniesWithJobs: () => {
        const { companies, jobs, filters } = get();

        let filteredJobs = [...jobs];

        // Europe filter
        if (filters.europeOnly) {
          filteredJobs = filteredJobs.filter((j) => j.is_europe);
        }

        // Country filter
        if (filters.countries.length > 0) {
          filteredJobs = filteredJobs.filter((j) =>
            j.location_tags.some((lt) =>
              filters.countries.includes(lt.country)
            )
          );
        }

        // Role type filter
        if (filters.roleTypes.length > 0) {
          filteredJobs = filteredJobs.filter((j) =>
            filters.roleTypes.includes(j.role_type)
          );
        }

        // Status filter
        if (filters.statuses.length > 0) {
          filteredJobs = filteredJobs.filter((j) =>
            filters.statuses.includes(j.status)
          );
        }

        // Priority filter
        if (filters.priorityOnly) {
          filteredJobs = filteredJobs.filter((j) => j.is_priority);
        }

        // Search filter
        if (filters.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          filteredJobs = filteredJobs.filter(
            (j) =>
              j.title.toLowerCase().includes(q) ||
              (j.summary_ai && j.summary_ai.toLowerCase().includes(q)) ||
              j.description_raw.toLowerCase().includes(q)
          );
        }

        // VC firm filter
        let filteredCompanies = [...companies];
        if (filters.vcFirms.length > 0) {
          filteredCompanies = filteredCompanies.filter((c) =>
            filters.vcFirms.includes(c.source_vc)
          );
        }

        // Search on company names too
        if (filters.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          const jobCompanyIds = new Set(filteredJobs.map((j) => j.company_id));
          filteredCompanies = filteredCompanies.filter(
            (c) =>
              jobCompanyIds.has(c.id) ||
              c.name.toLowerCase().includes(q) ||
              (c.summary_ai && c.summary_ai.toLowerCase().includes(q))
          );
        }

        // Group jobs by company
        const companyMap = new Map<string, CompanyWithJobs>();
        for (const company of filteredCompanies) {
          const companyJobs = filteredJobs.filter(
            (j) => j.company_id === company.id
          );
          if (companyJobs.length > 0) {
            companyMap.set(company.id, { ...company, jobs: companyJobs });
          }
        }

        return Array.from(companyMap.values()).sort((a, b) => {
          // Sort by priority jobs first
          const aPriority = a.jobs.some((j) => j.is_priority);
          const bPriority = b.jobs.some((j) => j.is_priority);
          if (aPriority && !bPriority) return -1;
          if (!aPriority && bPriority) return 1;
          return a.name.localeCompare(b.name);
        });
      },

      getStats: () => {
        const { jobs } = get();
        return {
          totalJobs: jobs.length,
          europeJobs: jobs.filter((j) => j.is_europe).length,
          totalCompanies: new Set(jobs.map((j) => j.company_id)).size,
          priorityJobs: jobs.filter((j) => j.is_priority).length,
          appliedJobs: jobs.filter(
            (j) =>
              j.status === "Applied" ||
              j.status === "Interviewing" ||
              j.status === "Offer"
          ).length,
        };
      },
    }),
    {
      name: "vc-board-storage",
      partialize: (state) => ({
        vcs: state.vcs,
        companies: state.companies,
        jobs: state.jobs,
      }),
    }
  )
);
