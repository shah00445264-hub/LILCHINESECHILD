import { HomeScreen } from "@/components/home-screen";

type HomePageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { state } = await searchParams;
  const screenState = Array.isArray(state) ? state[0] : state;

  return <HomeScreen state={screenState ?? "success"} />;
}
