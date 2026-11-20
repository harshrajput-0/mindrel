"use client"

import { useEffect, useState } from "react"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"

// Minimal theme toggle — no next-themes dependency required.
// Reads/writes the `dark` class on <html> (matches globals.css's
// `.dark { ... }` block) and persists the choice in localStorage.
// Swap for next-themes's useTheme() later if you add that package —
// the markup/props here would stay the same.
export function ThemeToggle({ className }: { className?: string }) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("theme")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    const dark = stored ? stored === "dark" : prefersDark
    document.documentElement.classList.toggle("dark", dark)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(dark)
  }, [])

  function toggle() {
    const next = !isDark
    document.documentElement.classList.toggle("dark", next)
    localStorage.setItem("theme", next ? "dark" : "light")
    setIsDark(next)
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={className}
      onClick={toggle}
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  )
}