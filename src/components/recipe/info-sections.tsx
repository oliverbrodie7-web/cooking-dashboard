import type { InfoSection } from "@/lib/recipe-sheet";

/** Tips, tables and the gluten check, always in full. */
export function InfoSections({ sections }: { sections: InfoSection[] }) {
  return sections.map((section) => (
    <section key={section.heading} className="recipe-section">
      <h2>{section.heading}</h2>
      <dl>
        {section.rows.map((row, index) => (
          <div key={index} className="info-row">
            <dt>{row.label}</dt>
            <dd>{row.text}</dd>
            {row.value && <dd className="figure">{row.value}</dd>}
          </div>
        ))}
      </dl>
    </section>
  ));
}
