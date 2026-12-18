import { useContext } from "react";
import { ThemeContext } from "../contexts/ThemeContext.js";

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme deve ser utilizado dentro do ThemeProvider."
    );
  }

  return context;
}
