import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";

import appCss from "../styles.css?url";
import { SITE, absoluteUrl, pageMeta } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Mascot } from "@/components/Mascot";
import { buttonClass } from "@/components/Button";

/** Shared body for the 404 and error screens: header, Pip, message, footer. */
function StatusScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="status-screen">
        <Mascot name="pip-think" width={150} priority />
        <h1>{title}</h1>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

function NotFoundComponent() {
  return (
    <StatusScreen title="Pip couldn't find that page">
      <p>It may have moved, or the link has a typo.</p>
      <div className="status-screen-actions">
        <Link to="/opportunities" className={buttonClass("primary")}>
          Browse opportunities
        </Link>
        <Link to="/" className={buttonClass("secondary")}>
          Go home
        </Link>
      </div>
    </StatusScreen>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <StatusScreen title="This page didn't load">
      <p>Something went wrong on our end. Try again, or head back home.</p>
      <div className="status-screen-actions">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className={buttonClass("primary")}
        >
          Try again
        </button>
        <a href="/" className={buttonClass("secondary")}>
          Go home
        </a>
      </div>
    </StatusScreen>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#f7f2e7" },
      ...pageMeta(),
      { property: "og:site_name", content: SITE.name },
      { property: "og:image", content: absoluteUrl(SITE.ogImage) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `Pip the pushpin and ${SITE.name}` },
      { name: "twitter:image", content: absoluteUrl(SITE.ogImage) },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,600&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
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

  return (
    <QueryClientProvider client={queryClient}>
      {/* Toasts (save/share feedback) available on every route */}
      <Toaster position="bottom-center" theme="light" toastOptions={{ className: "tob-toast" }} />
      {/* Vercel page/traffic analytics — no config needed, activates on Vercel */}
      <Analytics />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
