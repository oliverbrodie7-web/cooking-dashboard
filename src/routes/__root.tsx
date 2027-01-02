import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { NewVersion } from "@/components/new-version";
import { TimerBar } from "@/components/timers/timer-bar";
import { TimerProvider } from "@/components/timers/timer-provider";
import { useHomeScreenApp } from "@/hooks/use-home-screen-app";
import { lookScript, useLookOnPage } from "@/hooks/use-look";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <main className="page py-16">
      <h1 className="text-5xl">Page not found</h1>
      <p className="mt-4">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="button-main mt-6">
        All recipes
      </Link>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="page py-16">
      <h1 className="text-5xl">This page didn't load</h1>
      <p className="mt-4">
        Something went wrong on our end. You can try again or go back to all recipes.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="button-main"
        >
          Try again
        </button>
        <a href="/" className="text-link">
          All recipes
        </a>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Recipe Book" },
      {
        name: "description",
        content: "Gluten free recipes, cooking times and a meat temperature guide.",
      },
      { name: "author", content: "Ollie" },
      // The name under the icon when the site is added to an iPad's home screen.
      { name: "apple-mobile-web-app-title", content: "Recipes" },
      // Opens on its own from the home screen, without Safari's bars.
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "theme-color", content: "#ffffff" },
      { property: "og:title", content: "Recipe Book" },
      {
        property: "og:description",
        content: "Gluten free recipes, cooking times and a meat temperature guide.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // A family recipe book, so it stays out of search engines. See also public/robots.txt.
      { name: "robots", content: "noindex" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        // Instrument Sans is for Day. Newsreader and Geist are for Night.
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=Instrument+Sans:wght@400..600&family=Newsreader:opsz,wght@6..72,300..400&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // The script below can add data-look before React arrives
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: lookScript }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useHomeScreenApp();
  useLookOnPage();
  // The cooking screen shows the timers itself, above its large buttons.
  const cooking = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === "/recipes/$slug/cook"),
  });

  return (
    <QueryClientProvider client={queryClient}>
      <TimerProvider>
        <div className="site">
          <div className="site-page">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </div>
          {/* Never in the way of a step */}
          {!cooking && <NewVersion />}
          {!cooking && <TimerBar />}
        </div>
      </TimerProvider>
    </QueryClientProvider>
  );
}
