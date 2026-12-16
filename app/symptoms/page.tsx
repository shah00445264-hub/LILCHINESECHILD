import { SymptomsScreen } from "@/components/symptoms-screen";

type SymptomsPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function SymptomsPage({ searchParams }: SymptomsPageProps) {
  const { state } = await searchParams;
  const screenState = Array.isArray(state) ? state[0] : state;

  return <SymptomsScreen state={screenState ?? "ready"} />;
}
