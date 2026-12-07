import { useEffect, useMemo, useRef, useState } from 'react'
import { SCENARIOS } from '../lib/constants'
import { shortMan } from '../lib/format'
import type { ScenarioId, ScenarioResult } from '../lib/types'

export type ChartMode = 'asset' | 'income'

const ORDER: ScenarioId[] = ['A', 'B', 'C']
const PAD = { left: 46, right: 18, top: 18, bottom: 30 }

export default function ScenarioChart({
  scenarios,
  mode,
  real,
  active,
  height = 280,
}: {
  scenarios: Record<ScenarioId, ScenarioResult>
  mode: ChartMode
  real: boolean
  active: ScenarioId | null
  height?: number
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const update = () => setWidth(el.clientWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const years = scenarios.A.series.map((point) => point.year)

  const value = (point: ScenarioResult['series'][number]) =>
    mode === 'asset'
      ? real
        ? point.realNetWorth
        : point.netWorth
      : real
        ? point.realTotal
        : point.total

  const { yMin, yMax, tickValues } = useMemo(() => {
    let min = 0
    let max = 1
    for (const id of ORDER) {
      for (const point of scenarios[id].series) {
        const v = value(point)
        min = Math.min(min, v)
        max = Math.max(max, v)
      }
    }
    const rough = (max - min) / 4 || 1
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
    const norm = rough / magnitude
    const stepMagnitude =
      magnitude * (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10)
    const niceMin = Math.floor(min / stepMagnitude) * stepMagnitude
    const niceMax = Math.ceil((max * 1.04) / stepMagnitude) * stepMagnitude
    const ticks: number[] = []
    for (let value = niceMin; value <= niceMax + 0.001; value += stepMagnitude) {
      ticks.push(Math.round(value))
    }
    return { yMin: niceMin, yMax: niceMax, tickValues: ticks }
  }, [scenarios, mode, real])

  const plotW = Math.max(120, width - PAD.left - PAD.right)
  const plotH = height - PAD.top - PAD.bottom

  const x = (index: number) => PAD.left + (plotW * index) / (years.length - 1)
  const y = (v: number) => PAD.top + plotH * (1 - (v - yMin) / (yMax - yMin || 1))

  const handleMove = (clientX: number, target: SVGSVGElement) => {
    const rect = target.getBoundingClientRect()
    const px = clientX - rect.left
    const ratio = (px - PAD.left) / plotW
    const index = Math.round(ratio * (years.length - 1))
    setHover(Math.min(years.length - 1, Math.max(0, index)))
  }

  const tooltipLeft = hover === null ? 0 : x(hover)
  const tooltipAlign = tooltipLeft > width * 0.58 ? 'right' : 'left'

  return (
    <div ref={wrapRef} className="relative w-full select-none">
      <svg
        role="img"
        aria-label={`2026~2030 ${mode === 'asset' ? '순자산' : '월소득'} 3가지 시나리오 차트`}
        width={width}
        height={height}
        className="block touch-pan-y"
        onPointerMove={(event) => handleMove(event.clientX, event.currentTarget)}
        onPointerDown={(event) => handleMove(event.clientX, event.currentTarget)}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          {ORDER.map((id) => (
            <linearGradient key={id} id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SCENARIOS[id].color} stopOpacity="0.24" />
              <stop offset="100%" stopColor={SCENARIOS[id].color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {tickValues.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray={tick === 0 ? undefined : '3 5'}
            />
            <text x={PAD.left - 8} y={y(tick) + 3.5} textAnchor="end" fontSize="10" fill="#6b7f72">
              {tick === 0 ? '0' : shortMan(tick)}
            </text>
          </g>
        ))}

        {years.map((year, index) => (
          <text
            key={year}
            x={x(index)}
            y={height - 8}
            textAnchor={index === 0 ? 'start' : index === years.length - 1 ? 'end' : 'middle'}
            fontSize="10.5"
            fill={hover === index ? '#f1f7ef' : '#6b7f72'}
            fontWeight="700"
          >
            {year}
          </text>
        ))}

        {ORDER.map((id) => {
          const points = scenarios[id].series.map((point, index) => [
            x(index),
            y(value(point)),
          ])
          const line = points.map(([px, py]) => `${px},${py}`).join(' ')
          const area = `${PAD.left},${y(Math.max(0, yMin))} ${line} ${width - PAD.right},${y(Math.max(0, yMin))}`
          const dim = active !== null && active !== id
          return (
            <g key={id} opacity={dim ? 0.28 : 1}>
              {(active === id || active === null) && (
                <polygon points={area} fill={`url(#fill-${id})`} />
              )}
              <polyline
                points={line}
                fill="none"
                stroke={SCENARIOS[id].color}
                strokeWidth={active === id ? 3.4 : 2.4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {scenarios[id].series.map((point, index) => (
                <circle
                  key={`${id}-${point.year}`}
                  cx={x(index)}
                  cy={y(value(point))}
                  r={hover === index ? 4.6 : 2.6}
                  fill="#06100c"
                  stroke={SCENARIOS[id].color}
                  strokeWidth="2"
                />
              ))}
            </g>
          )
        })}

        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={PAD.top}
            y2={height - PAD.bottom}
            stroke="rgba(241,247,239,0.28)"
            strokeDasharray="4 4"
          />
        )}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-[132px] rounded-xl border border-white/10 bg-[#0b1612]/95 px-3 py-2 shadow-xl backdrop-blur"
          style={
            tooltipAlign === 'left'
              ? { left: Math.min(tooltipLeft + 10, width - 150) }
              : { right: Math.max(10, width - tooltipLeft + 10) }
          }
        >
          <p className="text-[10.5px] font-black text-cream/50">{years[hover]}년</p>
          {ORDER.map((id) => (
            <div key={id} className="mt-1 flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-cream/70">
                <i
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: SCENARIOS[id].color }}
                />
                {SCENARIOS[id].short}
              </span>
              <span className="num text-[11.5px] font-black text-cream">
                {shortMan(value(scenarios[id].series[hover]))}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
