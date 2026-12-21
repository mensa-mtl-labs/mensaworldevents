import { createFileRoute } from "@tanstack/react-router";
import { DirectoryPage } from "../pages/DirectoryPage";

export const Route = createFileRoute("/organizations/")({
  component: DirectoryPage,
});
