import { useState, useEffect, useRef } from "react";

interface TypewriterTextProps {
  text: string;
  speed?: number;
}

export const TypewriterText = ({ text, speed = 30 }: TypewriterTextProps) => {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const prevTextRef = useRef("");

  // When `text` changes, decide whether to continue or reset
  useEffect(() => {
    const prevText = prevTextRef.current;
    if (text.startsWith(prevText)) {
      // Text was appended — continue from where we left off (no reset)
      setCurrentIndex(prevText.length);
      setDisplayedText(prevText);
    } else {
      // Text was fully replaced — reset and animate from scratch
      setDisplayedText("");
      setCurrentIndex(0);
    }
    prevTextRef.current = text;
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, speed);

      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text, speed]);

  return (
    <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
      {displayedText}
      {currentIndex < text.length && (
        <span className="inline-block w-0.5 h-5 bg-primary ml-1 animate-pulse" />
      )}
    </p>
  );
};
