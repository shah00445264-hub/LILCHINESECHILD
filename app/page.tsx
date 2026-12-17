import { HomeScreen } from "@/components/home-screen";
import { CabinetScreen } from "@/components/cabinet-screen";

type HomePageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { state } = await searchParams;
  const screenState = Array.isArray(state) ? state[0] : state;

  if (screenState && ["success", "loading", "empty", "error"].includes(screenState)) {
    return <HomeScreen state={screenState} />;
  }
  return <CabinetScreen />;
}
