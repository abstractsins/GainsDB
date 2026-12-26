import { useEffect, useRef, useState } from "react";

/**
 * Full screen for one element. Put the ref on it, and style it to cover the
 * page while isFullscreen is true: iPhones can't make an element full screen,
 * so there the styling does all the work.
 */
export function useFullscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // The browser can leave full screen by itself, such as with Esc
  useEffect(() => {
    const handleChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;

    // The browser only handles Esc in its own full screen
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden"; // no scrolling behind it
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      if (document.fullscreenElement) await document.exitFullscreen();
      return;
    }

    setIsFullscreen(true);
    try {
      await ref.current?.requestFullscreen?.();
    } catch {
      // Refused by the browser: it still covers the page
    }
  };

  return { ref, isFullscreen, toggleFullscreen };
}
