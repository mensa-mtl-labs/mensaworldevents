import { createFileRoute } from "@tanstack/react-router";
import { usePortal } from "../Portal";
import { useText } from "../i18n";
import { Globe } from "../Atlas";
import { useState } from "react";
import { LockKeyhole, ArrowRight } from "lucide-react";
export const Route = createFileRoute("/login")({ component: Login });
const accounts = ["demo", "membre", "guest"];
function Login() {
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
            {t(
              "Communauté internationale|International community|国际社区|المجتمع الدولي",
            )}
          </div>
          <h1>
            {t("Mensa autour|Mensa around|探索门萨|منسا حول")}{" "}
            <em>{t("du monde|the world|世界|العالم")}</em>
          </h1>
          <p>
            {t(
              "Des rencontres près de chez vous, à l’étranger et en ligne.|Meet members near you, abroad and online.|与身边、海外及线上的会员相聚。|تعرّف على الأعضاء محليًا وحول العالم وعبر الإنترنت.",
            )}
          </p>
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
          <h2>{t("Accès membres|Member sign in|会员登录|دخول الأعضاء")}</h2>
          <label>
            {t("Identifiant|Username|用户名|اسم المستخدم")}
            <input
              name="member"
              defaultValue="demo"
              autoComplete="off"
              required
            />
          </label>
          <label>
            {t("Mot de passe|Password|密码|كلمة المرور")}
            <input
              name="pass"
              type="password"
              defaultValue="world"
              autoComplete="off"
              required
            />
          </label>
          {error && (
            <p role="alert">
              {t(
                "Compte de démo incorrect|Invalid demo account|演示账号错误|بيانات غير صحيحة",
              )}
            </p>
          )}
          <button className="primary">
            {t("Entrer dans le portail|Enter portal|进入|دخول")}
            <ArrowRight />
          </button>
          <small>{testNotice}</small>
          <p>
            {t("Comptes publics|Public accounts|公共账号|حسابات عامة")}{" "}
            <bdi>demo / membre / guest</bdi> · <bdi>world</bdi>
          </p>
          <p>
            {t(
              "Connexion simulée. Ne saisissez aucun mot de passe réel.|Simulated sign-in. Never enter a real password.|模拟登录，请勿输入真实密码。|دخول تجريبي. لا تستخدم كلمة مرور حقيقية.",
            )}
          </p>
        </form>
      </main>
    </>
  );
}
