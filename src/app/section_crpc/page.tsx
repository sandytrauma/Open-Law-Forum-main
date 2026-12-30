import React from "react";
import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";
import ActSectionContent from "@/components/ActSectionContent";
import { fetchActSections } from "@/utils/fetchData";
import { ActSections } from "@/constants/types";

const Page_CrPC: React.FC = async () => {
  const data: ActSections = await fetchActSections("CRPC.json");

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
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold mb-3">
              <Scale className="w-3.5 h-3.5" /> CrPC • {data.length} Sections
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
              Code of Criminal Procedure
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              Procedure for arrest, bail, FIR investigation, criminal trials, judgments & appeals.
            </p>
          </div>
        </div>
      </div>

      <ActSectionContent
        data={data}
        actCode="CrPC"
        actTitle="Code of Criminal Procedure"
        routePath="/section_crpc"
      />
    </div>
  );
};

export default Page_CrPC;
