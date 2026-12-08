import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    // Cross-fade between pages where the browser supports it.
    defaultViewTransition: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
