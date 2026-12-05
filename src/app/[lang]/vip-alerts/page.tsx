import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getDictionary } from "@/dictionaries/get-dictionary";
import VipAlertsClient from "@/components/vip/VipAlertsClient";

export const dynamic = "force-dynamic";

export default async function VipAlertsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ lang }, sp] = await Promise.all([params, searchParams]);
  const dict = await getDictionary(lang as "en" | "es" | "fr");
  const pick = (k: string) => (typeof sp?.[k] === "string" ? String(sp[k]) : "");

  return (
    <div className="min-h-screen bg-primary-black text-white flex flex-col">
      <Navbar dict={dict.nav} lang={lang} />
      <main className="flex-1">
        <VipAlertsClient
          lang={lang}
          initialQuery={{
            token: pick("token"),
            email: pick("email"),
            action: pick("action"),
            name: pick("name"),
            phone: pick("phone"),
            source: pick("source"),
            profile: pick("profile"),
            ptype: pick("ptype"),
            listing: pick("listing"),
            stage: pick("stage"),
            loc: pick("loc"),
            prop: pick("prop"),
          }}
        />
      </main>
      <Footer dict={{ footer: dict.footer }} lang={lang} />
    </div>
  );
}
