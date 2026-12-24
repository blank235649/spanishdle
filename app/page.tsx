import Image from "next/image";
import Link from "next/link";
import { categories } from "./words";
import styles from "./topics.module.css";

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
            <Link className={styles.card} href={`/play/${category.slug}`} key={category.slug} aria-label={`Play ${category.name}`}>
              <div className={styles.cover}>
                <span className={styles.icon} aria-hidden="true">
                  {image
                    ? <Image className={styles.pixelIcon} src={image} alt="" width={64} height={64} unoptimized />
                    : category.emoji}
                </span>
                <h2>{category.name}</h2>
              </div>
              <div className={styles.details}>
                <span className={styles.play}>Play</span>
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
