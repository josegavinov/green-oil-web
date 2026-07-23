import type { TooltipProps } from 'recharts'
import styles from './ChartFrame.module.css'

/**
 * Tooltip propio: el de Recharts trae estilos fijos que ignoran
 * los tokens y se ve mal en tema oscuro.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
}: TooltipProps<number, string> & {
  formatter?: (value: number, name: string) => string
}) {
  if (!active || !payload?.length) return null

  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey as string} className={styles.tooltipRow}>
          <span
            className={styles.tooltipDot}
            style={{ background: item.color }}
            aria-hidden
          />
          {formatter
            ? formatter(Number(item.value), String(item.name))
            : `${item.name}: ${item.value}`}
        </p>
      ))}
    </div>
  )
}

export const chartStyles = styles
