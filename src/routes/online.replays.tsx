import { createFileRoute } from "@tanstack/react-router";
import { OnlinePage } from "../pages/OnlinePage";

export const Route = createFileRoute("/online/replays")({
  component: OnlinePage,
});
