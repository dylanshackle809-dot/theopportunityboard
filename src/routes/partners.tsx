import { createFileRoute, redirect } from "@tanstack/react-router";

// Renamed: the directory lives at /organizations now.
export const Route = createFileRoute("/partners")({
  beforeLoad: () => {
    throw redirect({ to: "/organizations", replace: true, statusCode: 301 });
  },
});
