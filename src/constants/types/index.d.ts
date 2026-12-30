export interface NavLink {
  name: string;
  shortName?: string;
  path: string;
  description?: string;
  code?: string;
  category?: "core" | "criminal" | "civil" | "family" | "commercial" | "transport";
  countLabel?: string;
}

export interface Sublink {
  name: string;
  shortName: string;
  path: string;
  description: string;
  code: string;
  category: "criminal" | "civil" | "family" | "commercial" | "transport";
  countLabel: string;
}

export interface ActSection {
  chapter?: number | string;
  title?: string;
  section_title?: string;
  description?: string;
  section_desc?: string;
  section?: string | number;
  article?: number | string;
  content?: string;
}

export type ActSections = ActSection[];

export interface CentralActIndexItem {
  id: string;
  title: string;
  date: string;
  year: number | null;
  file: string;
  chapterCount: number;
  partsCount: number;
  hasContent: boolean;
}

export interface BookmarkItem {
  id: string;
  source: string;
  code: string;
  label: string;
  title: string;
  description: string;
  href: string;
  savedAt: string;
}

export interface ActData {
  metadata: {
    actTitle: string;
    enactmentDate: string;
  };
  actDefinition: Record<string, string>;
  parts: {
    [partID: string]: {
      Name: string;
      Sections: {
        [sectionID: string]: {
          heading: string;
          paragraphs: {
            [paragraphID: string]: {
              text: string;
              contains?: { text: string }[];
            };
          };
        };
      };
    };
  };
}
