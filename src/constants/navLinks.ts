import type { NavLink, Sublink } from "@/constants/types";

export const homeLink: NavLink = {
  name: "Home",
  shortName: "Home",
  path: "/",
  description: "Open Law Forum overview & quick lookup",
};

export const constitutionLink: NavLink = {
  name: "Constitution",
  shortName: "Constitution",
  path: "/constitution_articles",
  description: "Preamble & all 465 Articles of the Constitution of India",
  code: "COI",
  category: "core",
  countLabel: "465 Articles",
};

export const Central_ActsLink: NavLink = {
  name: "Central Acts",
  shortName: "Acts",
  path: "/Central_Acts",
  description: "Searchable archive of 858 Indian Central Acts",
  code: "ACTS",
  category: "core",
  countLabel: "858 Acts",
};

export const DocAnalyzerLink: NavLink = {
  name: "Doc Analyzer",
  shortName: "Analyzer",
  path: "/DocAnalyzer",
  description: "AI-powered plain-language clause & risk analyzer",
  code: "AI",
  category: "core",
  countLabel: "Gemini AI",
};

export const forumLink: NavLink = {
  name: "Public Forum",
  shortName: "Forum",
  path: "/forum",
  description: "Community discussions on Indian law & statutes",
  code: "FORUM",
  category: "core",
  countLabel: "Community",
};

export const savedLink: NavLink = {
  name: "Saved",
  shortName: "Saved",
  path: "/saved",
  description: "Your offline bookmarked Articles & Sections",
  code: "SAVED",
  category: "core",
};

export const sectionSublinks: Sublink[] = [
  {
    name: "Indian Penal Code",
    shortName: "IPC",
    path: "/section_ipc",
    code: "IPC",
    category: "criminal",
    countLabel: "184 Sections",
    description: "Substantive criminal offences, definitions & punishments",
  },
  {
    name: "Code of Criminal Procedure",
    shortName: "CrPC",
    path: "/section_crpc",
    code: "CrPC",
    category: "criminal",
    countLabel: "525 Sections",
    description: "Arrest, bail, investigation, trial & appeal procedures",
  },
  {
    name: "Code of Civil Procedure",
    shortName: "CPC",
    path: "/section_cpc",
    code: "CPC",
    category: "civil",
    countLabel: "171 Sections",
    description: "Civil suits, jurisdiction, decrees & execution rules",
  },
  {
    name: "Indian Evidence Act",
    shortName: "IEA",
    path: "/section_iea",
    code: "IEA",
    category: "civil",
    countLabel: "184 Sections",
    description: "Admissibility, relevance, presumptions & burden of proof",
  },
  {
    name: "Motor Vehicles Act",
    shortName: "MVA",
    path: "/section_mva",
    code: "MVA",
    category: "transport",
    countLabel: "256 Sections",
    description: "Licensing, traffic rules, permits & liability provisions",
  },
  {
    name: "Negotiable Instruments Act",
    shortName: "NIA",
    path: "/section_nia",
    code: "NIA",
    category: "commercial",
    countLabel: "156 Sections",
    description: "Cheques, promissory notes, bills & Section 138 dishonour",
  },
  {
    name: "Industrial Disputes Act",
    shortName: "IDA",
    path: "/section_ida",
    code: "IDA",
    category: "commercial",
    countLabel: "64 Sections",
    description: "Labour disputes, retrenchment, layoffs & conciliation",
  },
  {
    name: "Hindu Marriage Act",
    shortName: "HMA",
    path: "/section_hma",
    code: "HMA",
    category: "family",
    countLabel: "45 Sections",
    description: "Marriage solemnization, restitution, divorce & maintenance",
  },
];

export const navLinks: NavLink[] = [
  homeLink,
  constitutionLink,
  Central_ActsLink,
  DocAnalyzerLink,
  forumLink,
  savedLink,
  ...sectionSublinks,
];
