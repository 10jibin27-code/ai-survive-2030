import { formatMan, shortMan } from './format'
import type { Simulation } from './types'
import { GRADES, JOBS, TENURES } from './constants'

export type CardRatio = 'story' | 'square'

const W = 1080
const H: Record<CardRatio, number> = { story: 1920, square: 1080 }

let fontsPromise: Promise<void> | null = null

export function ensureCardFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve()
  if (fontsPromise) return fontsPromise
  fontsPromise = (async () => {
    const loads = ['400 40px Pretendard', '700 40px Pretendard', '900 40px Pretendard'].map(
      (font) => document.fonts.load(font).catch(() => [] as FontFace[]),
    )
    try {
      await Promise.all(loads)
      await document.fonts.ready
    } catch {
      /* 시스템 폰트로 계속 */
    }
  })()
  return fontsPromise
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function background(ctx: CanvasRenderingContext2D, ratio: CardRatio) {
  const h = H[ratio]
  const base = ctx.createLinearGradient(0, 0, W, h)
  base.addColorStop(0, '#06100c')
  base.addColorStop(0.5, '#0a1712')
  base.addColorStop(1, '#050c09')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, h)

  const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, h)
    ctx.globalAlpha = 1
  }
  glow(W * 0.1, h * 0.02, W * 0.9, '#c8ff4d', 0.2)
  glow(W * 0.95, h * 0.3, W * 0.8, '#4ee8c4', 0.16)
  glow(W * 0.4, h * 1.02, W * 0.9, '#ffb648', 0.1)

  ctx.strokeStyle = 'rgba(200,255,77,0.05)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 72) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += 72) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
}

function brand(ctx: CanvasRenderingContext2D, y: number) {
  ctx.fillStyle = 'rgba(241,247,239,0.88)'
  ctx.font = '900 30px Pretendard'
  ctx.textAlign = 'left'
  if ('letterSpacing' in ctx) {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px'
  }
  ctx.fillText('AI 생존각', 84, y)
  if ('letterSpacing' in ctx) {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'
  }
  ctx.fillStyle = 'rgba(156,175,159,0.8)'
  ctx.font = '700 22px Pretendard'
  ctx.fillText('2030 직무·자산 생존 시뮬레이터', 84, y + 32)
}

export function drawCard(ctx: CanvasRenderingContext2D, sim: Simulation, ratio: CardRatio) {
  background(ctx, ratio)
  const meta = GRADES.find((item) => item.grade === sim.score.grade)!
  const color = meta.color
  const cream = '#f1f7ef'
  const mist = 'rgba(156,175,159,0.92)'
  const job = JOBS[sim.input.job]
  const tenure = TENURES[sim.input.tenure]
  const a = sim.scenarios.A.at2030
  const b = sim.scenarios.B.at2030
  const c = sim.scenarios.C.at2030
  const gainB = b.netWorth - a.netWorth
  const gainC = c.total - a.total

  if (ratio === 'story') {
    brand(ctx, 104)
    ctx.textAlign = 'right'
    ctx.fillStyle = mist
    ctx.font = '700 24px Pretendard'
    ctx.fillText(`${job.emoji} ${job.label}`, W - 84, 104)
    ctx.fillText(tenure.label, W - 84, 136)
    ctx.textAlign = 'left'

    // 등급 라벨
    ctx.fillStyle = mist
    ctx.font = '700 30px Pretendard'
    ctx.fillText('AI 시대 생존 등급', 84, 300)

    // 큰 등급 글자
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 60
    ctx.fillStyle = color
    ctx.font = '900 300px Pretendard'
    ctx.fillText(sim.score.grade, 72, 600)
    ctx.restore()

    // 배지
    roundRect(ctx, 400, 400, 300, 78, 39)
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    ctx.fill()
    ctx.strokeStyle = `${color}66`
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = '900 34px Pretendard'
    ctx.fillText(meta.badge, 432, 452)

    ctx.fillStyle = 'rgba(241,247,239,0.72)'
    ctx.font = '700 30px Pretendard'
    ctx.fillText(`생존지수 ${sim.score.survival} / 100`, 400, 528)

    // 등급 카피
    ctx.font = '400 36px Pretendard'
    ctx.fillStyle = cream
    const lines = wrapLines(ctx, meta.line, W - 168).slice(0, 3)
    lines.forEach((line, i) => ctx.fillText(line, 84, 712 + i * 54))

    ctx.fillStyle = 'rgba(156,175,159,0.7)'
    ctx.font = '700 26px Pretendard'
    ctx.fillText(
      `${tenure.label} · 실효 반복 업무 ${Math.round(sim.score.rEff * 100)}% · 월 실수령 ${formatMan(sim.income)}`,
      84,
      852,
    )

    // 구분선
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.beginPath()
    ctx.moveTo(84, 916)
    ctx.lineTo(W - 84, 880)
    ctx.stroke()

    // 3 지표
    const stats = [
      { label: 'AI 대체 압력', value: `${sim.score.pressure}`, color: '#ffb648' },
      { label: '방어력', value: `${sim.score.defense}`, color: '#c8ff4d' },
      { label: '업무 대체율', value: `${Math.round(sim.score.replaceRate * 100)}%`, color: '#ff6a55' },
    ]
    const sw = (W - 168 - 24 * 2) / 3
    stats.forEach((stat, i) => {
      const x = 84 + i * (sw + 24)
      roundRect(ctx, x, 930, sw, 190, 26)
      ctx.fillStyle = 'rgba(255,255,255,0.055)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'
      ctx.stroke()
      ctx.fillStyle = mist
      ctx.font = '700 24px Pretendard'
      ctx.fillText(stat.label, x + 26, 980)
      ctx.fillStyle = stat.color
      ctx.font = '900 66px Pretendard'
      ctx.fillText(stat.value, x + 26, 1064)
    })

    // 2030 패널
    roundRect(ctx, 84, 1180, W - 168, 470, 34)
    const panel = ctx.createLinearGradient(84, 1180, W - 84, 1650)
    panel.addColorStop(0, 'rgba(200,255,77,0.12)')
    panel.addColorStop(1, 'rgba(78,232,196,0.1)')
    ctx.fillStyle = panel
    ctx.fill()
    ctx.strokeStyle = 'rgba(200,255,77,0.28)'
    ctx.stroke()

    ctx.fillStyle = mist
    ctx.font = '700 28px Pretendard'
    ctx.fillText('2030년 순자산 · 월소득', 120, 1250)

    const rows = [
      { name: '버티면 (현상 유지)', value: formatMan(a.netWorth), sub: `월 ${formatMan(a.total)}`, tint: 'rgba(241,247,239,0.78)' },
      { name: 'AI 스킬업 + 부업 1개', value: formatMan(b.netWorth), sub: `월 ${formatMan(b.total)}`, tint: color },
      { name: '직무 전환 + 자동화', value: formatMan(c.netWorth), sub: `월 ${formatMan(c.total)}`, tint: '#8fa8ff' },
    ]
    rows.forEach((row, i) => {
      const y = 1320 + i * 96
      ctx.fillStyle = 'rgba(241,247,239,0.62)'
      ctx.font = '700 29px Pretendard'
      ctx.fillText(row.name, 120, y)
      ctx.textAlign = 'right'
      ctx.fillStyle = row.tint
      ctx.font = '900 34px Pretendard'
      ctx.fillText(row.value, W - 120, y)
      ctx.fillStyle = 'rgba(241,247,239,0.45)'
      ctx.font = '400 24px Pretendard'
      ctx.fillText(row.sub, W - 120, y + 30)
      ctx.textAlign = 'left'
    })

    ctx.fillStyle = color
    ctx.font = '900 32px Pretendard'
    ctx.fillText(
      `스킬업하면 순자산 +${shortMan(gainB)} · 갈아타면 월 +${shortMan(gainC)}`,
      120,
      1600,
    )

    // 직무 한 줄
    ctx.fillStyle = 'rgba(241,247,239,0.55)'
    ctx.font = '400 28px Pretendard'
    wrapLines(ctx, `“${job.shift}”`, W - 168)
      .slice(0, 2)
      .forEach((line, i) => ctx.fillText(line, 84, 1720 + i * 40))

    // 하단
    ctx.fillStyle = cream
    ctx.font = '900 40px Pretendard'
    ctx.fillText('내 생존 등급은?', 84, 1840)

    ctx.fillStyle = '#c8ff4d'
    ctx.font = '900 34px Pretendard'
    ctx.fillText('survive.trendtopichub.com', 380, 1840)

    ctx.fillStyle = 'rgba(156,175,159,0.5)'
    ctx.font = '400 20px Pretendard'
    ctx.fillText('공개 통계 기반 단순화 시뮬레이션 · 투자·커리어 조언 아님', 84, 1888)
  } else {
    brand(ctx, 92)
    ctx.textAlign = 'right'
    ctx.fillStyle = mist
    ctx.font = '700 22px Pretendard'
    ctx.fillText(`${job.emoji} ${job.label} · ${tenure.label}`, W - 72, 92)
    ctx.textAlign = 'left'

    ctx.fillStyle = mist
    ctx.font = '700 24px Pretendard'
    ctx.fillText('AI 시대 생존 등급', 72, 230)

    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 44
    ctx.fillStyle = color
    ctx.font = '900 210px Pretendard'
    ctx.fillText(sim.score.grade, 60, 440)
    ctx.restore()

    roundRect(ctx, 290, 300, 260, 64, 32)
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    ctx.fill()
    ctx.strokeStyle = `${color}66`
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = '900 28px Pretendard'
    ctx.fillText(meta.badge, 318, 343)

    ctx.fillStyle = 'rgba(241,247,239,0.7)'
    ctx.font = '700 26px Pretendard'
    ctx.fillText(`생존지수 ${sim.score.survival}`, 292, 410)

    ctx.fillStyle = cream
    ctx.font = '400 28px Pretendard'
    wrapLines(ctx, meta.line, W - 144)
      .slice(0, 2)
      .forEach((line, i) => ctx.fillText(line, 72, 528 + i * 40))

    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.beginPath()
    ctx.moveTo(72, 636)
    ctx.lineTo(W - 72, 636)
    ctx.stroke()

    const stats = [
      { label: '압력', value: `${sim.score.pressure}` },
      { label: '방어력', value: `${sim.score.defense}` },
      { label: '대체율', value: `${Math.round(sim.score.replaceRate * 100)}%` },
    ]
    stats.forEach((stat, i) => {
      const x = 72 + i * 316
      ctx.fillStyle = mist
      ctx.font = '700 22px Pretendard'
      ctx.fillText(stat.label, x, 690)
      ctx.fillStyle = cream
      ctx.font = '900 52px Pretendard'
      ctx.fillText(stat.value, x, 750)
    })

    ctx.fillStyle = mist
    ctx.font = '700 22px Pretendard'
    ctx.fillText('2030 순자산 (현상 유지 → 스킬업+부업)', 72, 832)
    ctx.fillStyle = cream
    ctx.font = '900 46px Pretendard'
    ctx.fillText(`${shortMan(a.netWorth)} → ${shortMan(b.netWorth)}`, 72, 890)

    ctx.fillStyle = color
    ctx.font = '700 26px Pretendard'
    ctx.fillText(`+${shortMan(gainB)} · 갈아타면 월 +${shortMan(gainC)}`, 72, 936)

    ctx.fillStyle = '#c8ff4d'
    ctx.font = '900 26px Pretendard'
    ctx.fillText('survive.trendtopichub.com', 72, 1022)
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(156,175,159,0.5)'
    ctx.font = '400 18px Pretendard'
    ctx.fillText('시뮬레이션 · 조언 아님', W - 72, 1022)
    ctx.textAlign = 'left'
  }
}

export function cardFileName(ratio: CardRatio): string {
  return `ai-survive-${ratio === 'story' ? 'story-9x16' : 'feed-1x1'}.png`
}

export function renderCardCanvas(sim: Simulation, ratio: CardRatio): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H[ratio]
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  drawCard(ctx, sim, ratio)
  return canvas
}

export async function renderCardBlob(sim: Simulation, ratio: CardRatio): Promise<Blob> {
  await ensureCardFonts()
  const canvas = renderCardCanvas(sim, ratio)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((value) => resolve(value), 'image/png'),
  )
  if (!blob) throw new Error('png-encode-failed')
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function saveCard(sim: Simulation, ratio: CardRatio): Promise<void> {
  const blob = await renderCardBlob(sim, ratio)
  downloadBlob(blob, cardFileName(ratio))
}

export async function shareCard(
  sim: Simulation,
  ratio: CardRatio,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderCardBlob(sim, ratio)
  const file = new File([blob], cardFileName(ratio), { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean
    share?: (data?: ShareData) => Promise<void>
  }
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({ files: [file], title: 'AI 생존각 — 2030 내 직무 생존 등급' })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      downloadBlob(blob, cardFileName(ratio))
      return 'downloaded'
    }
  }
  downloadBlob(blob, cardFileName(ratio))
  return 'downloaded'
}
