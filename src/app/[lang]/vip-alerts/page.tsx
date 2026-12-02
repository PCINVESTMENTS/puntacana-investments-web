import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getDictionary } from "@/dictionaries/get-dictionary";
import VipAlertsClient from "@/components/vip/VipAlertsClient";

export const dynamic = "force-dynamic";

export default async function VipAlertsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang as "en" | "es" | "fr");

  return (
    <main className="min-h-screen bg-primary-black text-white">
      <Navbar dict={dict.nav} lang={lang} />
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <VipAlertsClient lang={lang} />
      </Suspense>
      <Footer dict={dict} lang={lang} />
    </main>
  );
}
