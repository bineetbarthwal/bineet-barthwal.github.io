import SkyGame from "@/components/SkyGame";

export const metadata = {
  title: {
    absolute: "Fly · Bineet Barthwal",
  },
  description: "Hidden pixel sky flight mini-game inside Bineet Barthwal's portfolio.",
  robots: { index: false, follow: false },
};

export default function FlyPage() {
  return <SkyGame />;
}
