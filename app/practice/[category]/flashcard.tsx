"use client";

import Link from "next/link";
import { useState } from "react";
import type { Category } from "../../words";
import topicColors from "../../topic-colors.module.css";
import styles from "./practice.module.css";

export default function Flashcard({ category }: { category: Category }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const word = category.words[index];

  function moveCard(direction: number) {
    setIndex((current) => (current + direction + category.words.length) % category.words.length);
    setRevealed(false);
  }

  return (
    <main className={styles.page}>
      <Link className={styles.back} href="/">← All topics</Link>
      <h1>Practice {category.name}</h1>
      <p className={styles.progress}>Card {index + 1} of {category.words.length}</p>
      <button
        type="button"
        className={`${styles.card} ${topicColors[category.slug] ?? ""}`}
        onClick={() => setRevealed((current) => !current)}
        aria-label={revealed ? `${word.spanish}. Show English and Czech` : `${word.english}, ${word.czech}. Show Spanish`}
      >
        <span className={`${styles.cardInner} ${revealed ? styles.flipped : ""}`} aria-hidden="true">
          <span className={styles.cardFace}>
            <span lang="en">{word.english}</span>
            <span lang="cs">{word.czech}</span>
          </span>
          <span className={`${styles.cardFace} ${styles.cardBack}`}>
            <span lang="es">{word.spanish}</span>
          </span>
        </span>
      </button>
      <div className={styles.controls}>
        <button type="button" onClick={() => moveCard(-1)}>Previous</button>
        <button type="button" onClick={() => moveCard(1)}>Next</button>
      </div>
    </main>
  );
}
