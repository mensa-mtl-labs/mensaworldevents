import { useState } from "react";
import { LocateFixed } from "lucide-react";
import { useText } from "../i18n/useText";
import { CatalogResults } from "./CatalogPage";
import { usePortal } from "../app/Portal";
import { Atlas } from "../components/Atlas";
import { cities, places } from "../catalog/catalog";

export function MapPage() {
  const p = usePortal();
  const { t, country } = useText();
  const [status, setStatus] = useState("");
  function locate() {
    const origin = window.location.href;
    const failed = () => setStatus("failed");
    if (!navigator.geolocation) return failed();
    setStatus("pending");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { countryAt } = await import("../catalog/geography");
          const code = countryAt(coords.longitude, coords.latitude);
          if (origin !== window.location.href) return setStatus("");
          if (!code) return failed();
          setStatus("");
          p.clearLocation();
          p.change({ country: code });
        } catch {
          failed();
        }
      },
      failed,
      { timeout: 10000 },
    );
  }
  return p.layout(
    <>
      <div className="toolbar localCountry" onChange={() => setStatus("")}>
        {p.choice(
          "country",
          "country",
          places.map((c) => country(c.code)),
          places.map((c) => c.code),
        )}
        <button
          className="locateCountry"
          disabled={status === "pending"}
          onClick={locate}
        >
          <LocateFixed />
          {t("useMyLocation")}
        </button>
        {status && (
          <p role="status">
            {t(
              status === "pending"
                ? "locating"
                : "locationUnavailableChooseACountry",
            )}
          </p>
        )}
      </div>

      {!p.results.length && <CatalogResults />}
      {(p.results.length > 0 || p.f.country) && (
        <Atlas
          items={p.results}
          renderEvents={(group) => <CatalogResults selection={group} />}
          showOnline={() => p.go("online")}
          center={p.gps || cities.find((c) => c.key === p.f.center)}
          radius={Number(p.f.radius || 50)}
          fallback={p.results.length > 0 ? <CatalogResults /> : null}
          state={p.f}
          update={(patch) => p.change(patch, true)}
        />
      )}
    </>,
  );
}
