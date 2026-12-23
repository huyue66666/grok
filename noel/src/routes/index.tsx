import { createFileRoute } from "@tanstack/react-router";
import { NoelStage } from "@/components/noel-stage";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <NoelStage />;
}
