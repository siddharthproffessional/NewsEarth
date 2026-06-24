import type { Metadata } from "next";
import { ReplayExplorer } from "@/components/ReplayExplorer";

export const metadata: Metadata = {
  title: "Earth Replay · NewsEarth",
  description: "Replay the world's news from the past week on a 3D globe.",
};

export default function ReplayPage() {
  return <ReplayExplorer />;
}
