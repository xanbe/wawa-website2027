import { StandPricesPage, standPricesMetadata } from "@/components/templates/StandPricesPage";

export const metadata = standPricesMetadata("fr");

export default function Page() {
  return <StandPricesPage lang="fr" />;
}
