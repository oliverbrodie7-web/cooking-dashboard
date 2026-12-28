import { Link } from "@tanstack/react-router";

/** One tap from the home page to the guide for each meat. */
export function MeatLinks({ meats }: { meats: string[] }) {
  return (
    <nav className="page meat-links" aria-label="Meat guide">
      <b>Meat temps and times</b>
      <div className="meat-buttons">
        {meats.map((meat) => (
          <Link
            key={meat}
            to="/meat"
            search={{ meat }}
            state={{ openedFrom: "home" }}
            className="meat-button"
          >
            {meat}
          </Link>
        ))}
      </div>
    </nav>
  );
}
