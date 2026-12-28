import { isBelow63, takeOffText, type MeatCut } from "@/lib/meat-guide";

export function MeatCutTable({ cut }: { cut: MeatCut }) {
  return (
    <section className="meat-cut">
      <div>
        <h2>{cut.cut}</h2>
        <ul className="meat-details">
          {cut.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </div>
      <div>
        <table className="meat-table">
          <thead>
            <tr>
              <th scope="col">How done</th>
              <th scope="col">Time</th>
              <th scope="col">Take off at</th>
              <th scope="col">After resting</th>
            </tr>
          </thead>
          <tbody>
            {cut.rows.map((row, index) => (
              <tr key={index}>
                <th scope="row">
                  {row.doneness}
                  {isBelow63(row) && <span className="meat-below">Below 63°C</span>}
                </th>
                <td>{row.time}</td>
                <td className="big-red">{takeOffText(row)}</td>
                <td className="meat-rested">{row.afterResting}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {cut.sources && <p className="meat-source">Source: {cut.sources}</p>}
      </div>
    </section>
  );
}
