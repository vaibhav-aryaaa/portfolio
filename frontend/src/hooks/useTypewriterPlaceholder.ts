import { useState, useEffect, useRef } from 'react';

export function useTypewriterPlaceholder(
  strings: string[],
  typingSpeed: number = 60,
  deletingSpeed: number = 30,
  delayBetween: number = 2500,
  isPaused: boolean = false
) {
  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Store strings in a ref so changes to the array reference don't reset the typing timer
  const stringsRef = useRef(strings);
  useEffect(() => {
    stringsRef.current = strings;
  }, [strings]);

  useEffect(() => {
    if (isPaused) return;

    let timer: ReturnType<typeof setTimeout>;
    const currentStrings = stringsRef.current;
    if (currentStrings.length === 0) return;

    const currentFullText = currentStrings[index % currentStrings.length];

    if (!isDeleting) {
      if (text === currentFullText) {
        // Fully typed: wait before deleting
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, delayBetween);
      } else {
        // Typing characters
        timer = setTimeout(() => {
          setText(currentFullText.substring(0, text.length + 1));
        }, typingSpeed);
      }
    } else {
      if (text === '') {
        // Fully deleted: switch to next string after slight pause
        timer = setTimeout(() => {
          setIsDeleting(false);
          setIndex((prev) => (prev + 1) % currentStrings.length);
        }, 300);
      } else {
        // Deleting characters
        timer = setTimeout(() => {
          setText(currentFullText.substring(0, text.length - 1));
        }, deletingSpeed);
      }
    }

    return () => clearTimeout(timer);
  }, [text, isDeleting, index, typingSpeed, deletingSpeed, delayBetween, isPaused]);

  return text;
}
