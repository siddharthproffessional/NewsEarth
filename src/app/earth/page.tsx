import type { Metadata } from "next";
import { EarthShowcase } from "@/components/earth/EarthShowcase";

export const metadata: Metadata = {
  title: "Realistic Earth · NewsEarth",
  description: "A realistic 3D Earth: clouds, atmosphere glow, night lights, rotation and zoom.",
};

export default function EarthPage() {
  return <EarthShowcase />;
}
