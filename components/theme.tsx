"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggle: () => {},
});

const STORAGE_KEY = "fraudster-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") setTheme(stored);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, theme);
    document.body.dataset.theme = theme;
    document.body.style.backgroundColor = theme === "dark" ? "#1f1e1b" : "#faf9f5";
    document.body.style.color = theme === "dark" ? "#f5f3ee" : "#141413";
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggle: () => setTheme((value) => (value === "light" ? "dark" : "light")),
      }}
    >
      <div className="desk-root flex h-full min-h-0 flex-col" data-theme={theme}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      className={`desk-theme${className ? ` ${className}` : ""}`}
      aria-label={theme === "light" ? "Switch to dark" : "Switch to light"}
      onClick={toggle}
    >
      {theme === "light" ? <Moon size={14} strokeWidth={1.6} aria-hidden /> : <Sun size={14} strokeWidth={1.6} aria-hidden />}
    </button>
  );
}
