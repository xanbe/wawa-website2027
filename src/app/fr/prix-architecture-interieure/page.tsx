import { InteriorPricesPage, interiorPricesMetadata } from "@/components/templates/InteriorPricesPage";

export const metadata = interiorPricesMetadata("fr");

export default function Page() {
  return <InteriorPricesPage lang="fr" />;
}
