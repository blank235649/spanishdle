"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Category } from "../../words";
import styles from "./game.module.css";

type LetterStatus = "correct" | "present" | "absent";
const MAX_GUESSES = 6;

function normalizeLetters(value: string): string {
  return value.toUpperCase().normalize("NFC").replace(/[ÁÉÍÓÚÜ]/g, (letter) => letter.normalize("NFD").charAt(0));
}

function scoreGuess(guess: string, answer: string): LetterStatus[] {
  const target = Array.from(answer);
  const letters = Array.from(guess);
  const result: LetterStatus[] = letters.map(() => "absent");
  const remaining: Record<string, number> = {};

  letters.forEach((letter, index) => {
    if (letter === target[index]) result[index] = "correct";
    else remaining[target[index]] = (remaining[target[index]] || 0) + 1;
  });
  letters.forEach((letter, index) => {
    if (result[index] !== "correct" && remaining[letter] > 0) {
      result[index] = "present";
      remaining[letter]--;
    }
  });
  return result;
}

export default function Game({ category, initialWordIndex }: { category: Category; initialWordIndex: number }) {
  const [wordIndex, setWordIndex] = useState(initialWordIndex);
  const [remainingWordIndexes, setRemainingWordIndexes] = useState(() =>
    category.words.map((_, index) => index).filter((index) => index !== initialWordIndex),
  );
  const [guesses, setGuesses] = useState<string[]>([]);
  const [entry, setEntry] = useState("");
  const [message, setMessage] = useState("");
  const [incomplete, setIncomplete] = useState(false);
  const resultRef = useRef<HTMLDialogElement>(null);
  const word = category.words[wordIndex];
  const answer = normalizeLetters(word.spanish.replaceAll(" ", ""));
  const length = Array.from(answer).length;
  let wordEnd = 0;
  const wordBreaks = new Set(
    normalizeLetters(word.spanish).split(" ").filter(Boolean).slice(0, -1).map((part) => {
      wordEnd += Array.from(part).length;
      return wordEnd;
    }),
  );
  const gameStyle: CSSProperties & { "--letter-count": number; "--word-break-count": number } = {
    "--letter-count": length,
    "--word-break-count": wordBreaks.size,
  };
  const won = guesses[guesses.length - 1] === answer;
  const finished = won || guesses.length === MAX_GUESSES;
  const lastWord = remainingWordIndexes.length === 0;

  useEffect(() => {
    const dialog = resultRef.current;
    if (!dialog) return;
    if (finished && !dialog.open) dialog.showModal();
    else if (!finished && dialog.open) dialog.close();
  }, [finished]);

  function submitGuess(event: React.FormEvent) {
    event.preventDefault();
    if (finished) return;
    if (Array.from(entry).length !== length) {
      setMessage("");
      setIncomplete(true);
      return;
    }
    setIncomplete(false);
    const nextGuesses = [...guesses, entry];
    setGuesses(nextGuesses);
    setEntry("");
    setMessage(entry === answer ? "¡Muy bien! You got it!" : nextGuesses.length === MAX_GUESSES ? `The answer was ${word.spanish}. You’ve got the next one!` : "Not quite! Use the colors and try again.");
  }

  function nextWord() {
    resultRef.current?.close();
    const available = lastWord ? category.words.map((_, index) => index) : remainingWordIndexes;
    const candidates = lastWord && available.length > 1
      ? available.filter((index) => index !== wordIndex)
      : available;
    const nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
    setWordIndex(nextIndex);
    setRemainingWordIndexes(available.filter((index) => index !== nextIndex));
    setGuesses([]);
    setEntry("");
    setMessage("");
    setIncomplete(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (finished) return;
      const key = event.key.normalize("NFC");
      if (/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]$/.test(key)) {
        const letter = normalizeLetters(key);
        setEntry((current) => Array.from(current).length < length ? current + letter : current);
        setMessage("");
        setIncomplete(false);
      } else if (event.key === "Backspace") {
        setEntry((current) => Array.from(current).slice(0, -1).join(""));
        setIncomplete(false);
      } else if (event.key === "Enter") {
        if (Array.from(entry).length !== length) {
          setMessage("");
          setIncomplete(true);
          return;
        }
        setIncomplete(false);
        const nextGuesses = [...guesses, entry];
        setGuesses(nextGuesses);
        setEntry("");
        setMessage(entry === answer ? "¡Muy bien!" : nextGuesses.length === MAX_GUESSES ? `The answer was ${word.spanish}.` : "");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [answer, entry, finished, guesses, length, word.spanish]);

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];

  return (
    <div className={`game-shell ${styles.shell}`}>
      <main className={`game-main ${styles.main}`} style={gameStyle}>
        <div className="dark-clue" aria-label="Word clues">
          <div><strong>{word.english.toUpperCase()} / {word.czech.toUpperCase()}</strong></div>
        </div>
        <div className="dark-board" aria-label="Guess board">
          {Array.from({ length: MAX_GUESSES }, (_, row) => {
            const guess = guesses[row];
            const letters = Array.from(guess ?? (row === guesses.length ? entry : ""));
            const scores = guess ? scoreGuess(guess, answer) : [];
            return <div className={`board-row ${incomplete && row === guesses.length ? styles.incomplete : ""}`} key={row}>{Array.from({ length }, (_, col) => <div key={col} className={`tile ${wordBreaks.has(col) ? styles.wordStart : ""} ${scores[col] ?? ""} ${letters[col] && !guess ? "filled" : ""}`} aria-label={guess ? `${letters[col]}: ${scores[col]}` : undefined}>{letters[col]}</div>)}</div>;
          })}
        </div>
        {incomplete && <span className="sr-only" role="alert">Incomplete guess</span>}
        {!finished && message && <p className="dark-message" aria-live="polite">{message}</p>}
        <div className="dark-keyboard" aria-label="Keyboard">
          {keyboardRows.map((row, rowIndex) => (
            <div className={`keyboard-row keyboard-row-${rowIndex}`} key={rowIndex}>
              {row.map((key) => (
                <button
                  type="button"
                  key={key}
                  className={key === "ENTER" ? "keyboard-key enter-key" : key === "BACKSPACE" ? "keyboard-key backspace-key" : "keyboard-key"}
                  onClick={() => {
                    if (finished) return;
                    if (key === "ENTER") submitGuess({ preventDefault() {} } as React.FormEvent);
                    else {
                      setIncomplete(false);
                      if (key === "BACKSPACE") setEntry((current) => Array.from(current).slice(0, -1).join(""));
                      else if (Array.from(entry).length < length) setEntry(entry + key);
                    }
                  }}
                  aria-label={key === "BACKSPACE" ? "Backspace" : key}
                >
                  {key === "BACKSPACE" ? "⌫" : key}
                </button>
              ))}
            </div>
          ))}
        </div>
        <dialog
          className={styles.resultDialog}
          ref={resultRef}
          aria-labelledby="result-title"
          aria-describedby="result-word"
          onCancel={(event) => event.preventDefault()}
        >
          <h2 id="result-title">{won ? "¡Muy bien!" : "The word was"}</h2>
          <p id="result-word" className={styles.resultWord}>{word.spanish}</p>
          <button type="button" className={styles.resultButton} onClick={nextWord}>
            {lastWord ? "Play again" : "Next word"}
          </button>
        </dialog>
      </main>
    </div>
  );
}
