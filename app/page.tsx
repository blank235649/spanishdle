import Image from "next/image";
import Link from "next/link";
import { categories } from "./words";
import styles from "./topics.module.css";
import topicColors from "./topic-colors.module.css";

const topicImages: Record<string, string> = {
  animals: "/beaver.png",
  family: "/house.png",
  objects: "/ring.png",
  actions: "/thunder.png",
  food: "/cookie.png",
  nature: "/flower.png",
};

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.grid} id="topics" aria-label="Choose a topic">
        {categories.map((category) => {
          const image = topicImages[category.slug];
          return (
            <div className={`${styles.card} ${topicColors[category.slug] ?? ""}`} key={category.slug}>
              <Link className={styles.cover} href={`/play/${category.slug}`} aria-label={`Play ${category.name}`}>
                <span className={styles.icon} aria-hidden="true">
                  {image
                    ? <Image className={styles.pixelIcon} src={image} alt="" width={64} height={64} unoptimized />
                    : category.emoji}
                </span>
                <h2>{category.name}</h2>
              </Link>
              <div className={styles.details}>
                <Link className={styles.play} href={`/play/${category.slug}`} aria-label={`Play ${category.name}`}>Play</Link>
                <Link className={styles.play} href={`/practice/${category.slug}`} aria-label={`Practice ${category.name}`}>Practice</Link>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
