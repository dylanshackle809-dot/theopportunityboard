import { createFileRoute, redirect } from "@tanstack/react-router";

// The old profile-match quiz grew into the /start roadmap quiz.
export const Route = createFileRoute("/profiles_/match")({
  beforeLoad: () => {
    throw redirect({ to: "/start", replace: true });
  },
});
