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
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteLayout } from "@/components/site-layout";
import { StatusPage } from "@/components/status-page";

function NotFoundComponent() {
  return (
    <StatusPage
      code="404"
      title="Cette page n’existe pas."
      text="Le lien que vous avez suivi est incorrect ou la page a été déplacée. Reprenons sur de bonnes fondations."
      actions={
        <>
          <Link to="/" className="btn">
            Accueil
          </Link>
          <Link to="/activites" className="btn btn-outline">
            Nos activités
          </Link>
        </>
      }
    />
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <StatusPage
      code="500"
      title="Cette page n’a pas pu se charger."
      text="Un problème est survenu de notre côté. Vous pouvez réessayer ou revenir à l’accueil."
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Réessayer
          </button>
          <a href="/" className="btn btn-outline">
            Accueil
          </a>
        </>
      }
    />
  );
}

/** Show the first-load loader once per session, never with reduced motion. Runs before paint. */
const LOADER_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("db-loader")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("loader-seen")}else{sessionStorage.setItem("db-loader","1")}}catch(e){document.documentElement.classList.add("loader-seen")}`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Daoud Building — matériaux de construction à Sidi Bibi" },
      {
        name: "description",
        content:
          "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, près d’Agadir.",
      },
      { name: "author", content: "Daoud Building" },
      { property: "og:title", content: "Daoud Building — matériaux de construction" },
      {
        property: "og:description",
        content:
          "Matériaux de construction et produits préfabriqués en béton à Sidi Bibi, près d’Agadir.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap",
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
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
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
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteLayout>
        <Outlet />
      </SiteLayout>
    </QueryClientProvider>
  );
}
