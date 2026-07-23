import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyPoint } from '@/store/selectors'
import { formatNumber } from '@/lib/format'
import { ChartTooltip } from './ChartTooltip'

const AXIS_PROPS = {
  stroke: 'var(--text-muted)',
  tickLine: false,
  axisLine: false,
  fontSize: 12,
} as const

interface LitersChartProps {
  data: MonthlyPoint[]
  height?: number
  variant?: 'bar' | 'area'
}

export function LitersChart({
  data,
  height = 320,
  variant = 'bar',
}: LitersChartProps) {
  const tooltip = (
    <Tooltip
      cursor={{ fill: 'var(--surface-hover)', radius: 8 }}
      content={
        <ChartTooltip
          formatter={(value) => `${formatNumber(value)} litros`}
        />
      }
    />
  )

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        {variant === 'area' ? (
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
          >
            <defs>
              <linearGradient id="litersFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--brand-500)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="100%"
                  stopColor="var(--brand-500)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis dataKey="month" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} width={48} />
            {tooltip}
            <Area
              type="monotone"
              dataKey="liters"
              name="Litros"
              stroke="var(--brand-500)"
              strokeWidth={2.5}
              fill="url(#litersFill)"
            />
          </AreaChart>
        ) : (
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis dataKey="month" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} width={48} />
            {tooltip}
            <Bar
              dataKey="liters"
              name="Litros"
              fill="var(--brand-500)"
              radius={[8, 8, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
