import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { categories, type Category } from "../../words";
import Game from "./game";
import styles from "./game.module.css";

async function RandomGame({ category }: { category: Category }) {
  await connection();
  const initialWordIndex = Math.floor(Math.random() * category.words.length);
  return <Game key={category.slug} category={category} initialWordIndex={initialWordIndex} />;
}

export default function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  return (
    <Suspense fallback={<div className={styles.shell} role="status">Loading game...</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return <RandomGame category={category} />;
}
