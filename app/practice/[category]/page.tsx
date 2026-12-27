import { notFound } from "next/navigation";
import { categories } from "../../words";
import Flashcard from "./flashcard";

export default async function PracticePage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return <Flashcard key={category.slug} category={category} />;
}
