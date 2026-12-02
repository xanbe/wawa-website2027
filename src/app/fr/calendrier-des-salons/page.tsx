import { FairCalendarPage, fairCalendarMetadata } from "@/components/templates/FairCalendarPage";

export const metadata = fairCalendarMetadata("fr");

export default function Page() {
  return <FairCalendarPage lang="fr" />;
}
