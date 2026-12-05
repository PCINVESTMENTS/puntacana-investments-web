"use client";

import dynamic from "next/dynamic";
import { useCompare } from "./CompareContext";

const PropertyComparator = dynamic(() => import("./PropertyComparator"), { ssr: false });

export default function PropertyComparatorWrapper({ lang }: { lang: string }) {
  const { selectedProperties } = useCompare();
  if (!selectedProperties || selectedProperties.length === 0) return null;
  return <PropertyComparator lang={lang} />;
}
