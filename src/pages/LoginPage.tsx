import { usePortal } from "../app/Portal";
import { useText } from "../i18n/useText";
import { Globe } from "../components/Atlas";
import { useState } from "react";
import { LockKeyhole, ArrowRight } from "lucide-react";

const accounts = ["demo", "membre", "guest"];
export function LoginPage() {
  const { signin, testNotice } = usePortal();
  const { t } = useText();
  const [error, warn] = useState(false);
  return (
    <>
      <main className="wrap login">
        <div className="intro">
          <Globe />
          <div className="overline">
            <i />
            {t("internationalCommunity")}
          </div>
          <h1>
            {t("mensaAround")} <em>{t("theWorld")}</em>
          </h1>
          <p>{t("signInIntro")}</p>
        </div>
        <form
          className="loginBox"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget),
              id = String(d.get("member"));
            if (accounts.includes(id) && d.get("pass") === "world") {
              sessionStorage.setItem("demo", id);
              signin(id);
              window.scrollTo(0, 0);
            } else warn(true);
          }}
        >
          <LockKeyhole />
          <h2>{t("memberSignIn")}</h2>
          <label>
            {t("username")}
            <input
              name="member"
              defaultValue="demo"
              autoComplete="off"
              required
            />
          </label>
          <label>
            {t("password")}
            <input
              name="pass"
              type="password"
              defaultValue="world"
              autoComplete="off"
              required
            />
          </label>
          {error && <p role="alert">{t("invalidDemoAccount")}</p>}
          <button className="primary">
            {t("enterPortal")}
            <ArrowRight />
          </button>
          <small>{testNotice}</small>
          <p>
            {t("publicAccounts")} <bdi>demo / membre / guest</bdi> ·{" "}
            <bdi>world</bdi>
          </p>
          <p>{t("demoSignInWarning")}</p>
        </form>
      </main>
    </>
  );
}
