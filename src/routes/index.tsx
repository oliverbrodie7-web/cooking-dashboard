import { createFileRoute } from "@tanstack/react-router";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Blank Starter" },
      {
        name: "description",
        content: "A blank starter app with the design system wired up and ready for the next step.",
      },
      { property: "og:title", content: "Blank Starter" },
      {
        property: "og:description",
        content: "A blank starter app with the design system wired up and ready for the next step.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const READY = [
  {
    title: "Design system",
    body: "Colour, type and card styles live in one place, so anything built next inherits them.",
  },
  {
    title: "Routing",
    body: "Pages live in src/routes. A new page is a new file, and the links between them just work.",
  },
  {
    title: "Nothing saved yet",
    body: "There is no backend connected, so anything you add now lives in the browser.",
  },
];

function Index() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <main className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-20">
        <div className="animate-fade-up">
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Blank starter
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            Ready when you are.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            This is an empty app with the design system already wired up. Tell me what you would
            like it to become and I will build it here.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {READY.map((item, index) => (
            <div
              key={item.title}
              className="app-card app-card-inactive animate-fade-up"
              style={{ animationDelay: `${120 + index * 90}ms` }}
            >
              <h2 className="font-heading text-sm font-bold text-foreground">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative border-t border-border/60 px-6 py-5">
        <p className="mx-auto max-w-3xl text-xs text-muted-foreground">
          Nothing here is fixed. Say the word and the whole page can change.
        </p>
      </footer>
    </div>
  );
}
