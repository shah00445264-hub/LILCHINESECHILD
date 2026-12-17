import { SymptomsScreen } from "@/components/symptoms-screen";
import { CabinetScreen } from "@/components/cabinet-screen";

type SymptomsPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function SymptomsPage({ searchParams }: SymptomsPageProps) {
  const { state } = await searchParams;
  const screenState = Array.isArray(state) ? state[0] : state;

  if (screenState && ["ready", "success", "error"].includes(screenState)) {
    return <SymptomsScreen state={screenState} />;
  }
  return <CabinetScreen startBooking />;
}
