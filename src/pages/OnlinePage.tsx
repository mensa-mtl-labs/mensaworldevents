import { usePortal } from "../app/Portal";
import { CatalogResults } from "./CatalogPage";
export function OnlinePage() {
  return usePortal().layout(<CatalogResults />);
}
