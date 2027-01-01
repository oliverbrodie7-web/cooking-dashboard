import type { InfoSection } from "@/lib/recipe-sheet";

export function InfoRows({ rows }: Pick<InfoSection, "rows">) {
  return (
    <dl>
      {rows.map((row, index) => (
        <div key={index} className="info-row">
          <dt>{row.label}</dt>
          <dd>{row.text}</dd>
          {row.value && <dd className="big-red">{row.value}</dd>}
        </div>
      ))}
    </dl>
  );
}
