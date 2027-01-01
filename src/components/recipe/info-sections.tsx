import { InfoRows } from "@/components/recipe/info-rows";
import { Timeline } from "@/components/recipe/timeline";
import { readTimeline } from "@/lib/dinner-time";
import type { InfoSection } from "@/lib/recipe-sheet";

type InfoSectionsProps = { slug: string; sections: InfoSection[] };

/** Tips, tables and the Gluten check, in sheet order and always in full. */
export function InfoSections({ slug, sections }: InfoSectionsProps) {
  return sections.map((section) => {
    const timeline = readTimeline(section);
    if (timeline) return <Timeline key={section.heading} slug={slug} timeline={timeline} />;
    return (
      <section key={section.heading} className="recipe-section">
        <h2>{section.heading}</h2>
        <InfoRows rows={section.rows} />
      </section>
    );
  });
}
