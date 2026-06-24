import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TerminalShell } from "@/components/terminal/TerminalShell";
import { CATEGORIES, categoryById } from "@/lib/types";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.id }));
}

// Next.js 15: route params are async.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryById(slug);
  return {
    title: cat ? `${cat.label} · NewsEarth` : "NewsEarth",
    description: cat
      ? `Explore ${cat.label.toLowerCase()} from around the world on a live 3D globe.`
      : undefined,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = categoryById(slug);
  if (!cat) notFound();

  return <TerminalShell initialCategory={cat.id} />;
}
