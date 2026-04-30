import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('app-theme') || 'light';
  });

  const [accentColor, setAccentColorState] = useState(() => {
    return localStorage.getItem('app-accent') || 'blue';
  });

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Apply accent color as data-attribute on <html> so CSS can remap color vars
  useEffect(() => {
    localStorage.setItem('app-accent', accentColor);
    document.documentElement.setAttribute('data-accent', accentColor);
  }, [accentColor]);

  // Initialise accent attribute on mount (before any effect fires)
  useEffect(() => {
    const saved = localStorage.getItem('app-accent') || 'blue';
    document.documentElement.setAttribute('data-accent', saved);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setAccentColor = (color) => setAccentColorState(color);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accentColor, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
