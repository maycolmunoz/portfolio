import { ref } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'portfolio-theme'
const theme = ref<Theme>(document.documentElement.classList.contains('dark') ? 'dark' : 'light')

export function useTheme() {
  const toggle = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme.value === 'dark')
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch {
      // Storage can be unavailable in private mode; the toggle still works.
    }
  }

  return { theme, toggle }
}
