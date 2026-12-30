import React from "react";
import Link from "next/link";
import { ArrowLeft, Landmark } from "lucide-react";
import { fetchConstitutionData } from "@/utils/fetchConstitutionData";
import { ActSections } from "@/constants/types";
import ConstitutionContent from "@/components/ConstitutionContent";

const ConstitutionArticlesPage = async () => {
  let data: ActSections = [];
  try {
    data = await fetchConstitutionData(
      "constitution_data",
      "constitution_of_india.json"
    );
  } catch (error) {
    console.error("Failed to fetch constitution articles:", error);
    data = [];
  }

  return (
    <div className="pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-semibold mb-3">
              <Landmark className="w-3.5 h-3.5" /> Supreme Law of India
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
              Constitution of India
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              Explore the Preamble and all {data.length} Constitutional Articles with Part filters, instant keyword search, offline bookmarks, and a distraction-free reader.
            </p>
          </div>
        </div>
      </div>

      <ConstitutionContent data={data} />
    </div>
  );
};

export default ConstitutionArticlesPage;
