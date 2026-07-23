import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/store/useTheme'
import { Button } from './Button'

interface ThemeToggleProps {
  variant?: 'ghost' | 'secondary'
}

export function ThemeToggle({ variant = 'ghost' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <Button
      variant={variant}
      size="sm"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={isDark ? 'Tema claro' : 'Tema oscuro'}
      icon={isDark ? <Sun size={17} /> : <Moon size={17} />}
    />
  )
}
