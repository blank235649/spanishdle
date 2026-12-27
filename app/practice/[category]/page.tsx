import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categories } from "../../words";
import Flashcard from "./flashcard";
import styles from "./practice.module.css";

export default function PracticePage({ params }: { params: Promise<{ category: string }> }) {
  return (
    <Suspense fallback={<main className={styles.page} role="status">Loading practice...</main>}>
      <PracticeContent params={params} />
    </Suspense>
  );
}

async function PracticeContent({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return <Flashcard key={category.slug} category={category} />;
}
