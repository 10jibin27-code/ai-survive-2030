import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ASSETS,
  DONATE_APPS,
  GRADES,
  JOBS,
  SCENARIOS,
  TENURES,
  INFLATION,
  WAGE_BASE,
} from '../lib/constants'
import { simulate } from '../lib/engine'
import { formatMan, shortMan } from '../lib/format'
import { inputsFromSearch, shareText, copyText, shareUrl } from '../lib/share'
import { JOB_GUIDE } from '../lib/copy'
import { renderCardCanvas, saveCard } from '../lib/card'
import type { ScenarioId } from '../lib/types'
import ScenarioChart, { type ChartMode } from '../components/ScenarioChart'
import AdSlot from '../components/AdSlot'
import { Pill, SectionHeading } from '../components/ui'

const STORAGE_KEY = 'survive.actions.v1'

function loadChecked(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export default function Result() {
  const [search] = useSearchParams()
  const input = useMemo(() => inputsFromSearch(search.toString()), [search])
  const sim = useMemo(() => simulate(input), [input])
  const job = JOBS[input.job]
  const tenure = TENURES[input.tenure]
  const asset = ASSETS[input.asset]
  const meta = GRADES.find((item) => item.grade === sim.score.grade)!

  const [mode, setMode] = useState<ChartMode>('asset')
  const [real, setReal] = useState(false)
  const [active, setActive] = useState<ScenarioId | null>('B')
  const [checked, setChecked] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [hookIndex, setHookIndex] = useState(0)
  const [preview, setPreview] = useState<{ story: string; square: string } | null>(null)
  const [cardBusy, setCardBusy] = useState<'' | 'story' | 'square'>('')

  const storageKey = `${STORAGE_KEY}:${input.job}`

  useEffect(() => {
    setChecked(loadChecked(storageKey))
  }, [storageKey])

  const persist = (next: string[]) => {
    setChecked(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* 저장 불가 시 무시 */
    }
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const story = renderCardCanvas(sim, 'story').toDataURL('image/png')
        const square = renderCardCanvas(sim, 'square').toDataURL('image/png')
        if (alive) setPreview({ story, square })
      } catch {
        /* 미리보기 실패 시 버튼만 */
      }
    })()
    return () => {
      alive = false
    }
  }, [sim])

  const totalItems = sim.actions.reduce((sum, stage) => sum + stage.items.length, 0)
  const checkedCount = checked.length
  const boost = sim.actions.reduce((sum, stage) => {
    const done = stage.items.filter((_, index) => checked.includes(`${stage.id}-${index}`)).length
    return sum + (stage.defenseGain * done) / stage.items.length
  }, 0)
  const defenseLive = Math.min(100, Math.round(sim.score.defense + boost))
  const survivalLive = Math.round(0.6 * defenseLive + 0.4 * (100 - sim.score.pressure))
  const gradeLive = GRADES.find((item) => survivalLive >= item.min)!.grade

  const a = sim.scenarios.A.at2030
  const b = sim.scenarios.B.at2030
  const c = sim.scenarios.C.at2030
  const gapBReal = b.realNetWorth - a.realNetWorth
  const gainCReal = c.realTotal - a.realTotal
  const realWageStuck = Math.abs(a.realTotal - sim.income) / sim.income < 0.03

  const toggle = (key: string) =>
    persist(checked.includes(key) ? checked.filter((item) => item !== key) : [...checked, key])

  const handleCopy = async () => {
    const ok = await copyText(shareText(sim, hookIndex))
    setCopied(ok)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    const text = shareText(sim, hookIndex)
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> }
    if (nav.share) {
      try {
        await nav.share({ title: 'AI 생존각', text, url: shareUrl(sim.input) })
        return
      } catch {
        /* 취소·미지원 → 복사로 폴백 */
      }
    }
    await handleCopy()
  }

  const handleCard = async (ratio: 'story' | 'square') => {
    setCardBusy(ratio)
    try {
      await saveCard(sim, ratio)
    } catch {
      /* 다운로드 실패는 조용히 */
    } finally {
      setCardBusy('')
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 pb-16 pt-7">
      {/* 상단 요약 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill tone="lime">
            {job.emoji} {job.label}
          </Pill>
          <Pill>{tenure.label}</Pill>
          <Pill>반복 {input.repeat}%</Pill>
          <Pill>저축 {input.save}만</Pill>
          <Pill>{asset.label}</Pill>
          {input.debt ? <Pill tone="hazard">부채 있음</Pill> : null}
        </div>
        <Link
          to={`/start?${search.toString()}`}
          className="text-[11.5px] font-black text-cream/50 hover:text-lime"
        >
          입력 수정 ↗
        </Link>
      </div>

      {/* 등급 히어로 */}
      <section className="mt-4 overflow-hidden rounded-[28px] border border-white/[0.09] bg-white/[0.03]">
        <div className="grid gap-0 sm:grid-cols-[300px_1fr]">
          <div
            className="relative flex flex-col items-center justify-center px-6 py-8"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${meta.color}22, transparent 68%)`,
            }}
          >
            <p className="text-[10.5px] font-black tracking-[0.2em] text-cream/45">
              AI 시대 생존 등급
            </p>
            <div
              className="relative mt-1 text-[112px] font-black leading-none tracking-[-0.06em]"
              style={{ color: meta.color, textShadow: `0 0 46px ${meta.color}55` }}
            >
              {sim.score.grade}
            </div>
            <span
              className="mt-2 rounded-full border px-3 py-1 text-[11px] font-black"
              style={{ color: meta.color, borderColor: `${meta.color}55`, background: `${meta.color}14` }}
            >
              {meta.badge}
            </span>
            <div className="mt-4 w-full">
              <div className="flex items-baseline justify-between text-[10.5px] font-bold text-cream/50">
                <span>생존지수</span>
                <span className="num text-[13px] font-black text-cream">{sim.score.survival}/100</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${sim.score.survival}%`, background: meta.color }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.07] px-6 py-6 sm:border-l sm:border-t-0">
            <p className="text-[14px] font-black leading-snug text-cream sm:text-[16px]">
              “{sim.score.gradeLine}”
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Stat label="AI 대체 압력" value={`${sim.score.pressure}`} color="#ffb648" unit="/100" />
              <Stat label="방어력" value={`${sim.score.defense}`} color="#c8ff4d" unit="/100" />
              <Stat
                label="직무 대체율"
                value={`${Math.round(sim.score.replaceRate * 100)}`}
                color="#ff6a55"
                unit="%"
              />
            </div>

            <div className="mt-4 space-y-2.5">
              <Meter label="AI 대체 압력" value={sim.score.pressure / 100} color="#ffb648" note="낮을수록 안전" />
              <Meter label="방어력" value={defenseLive / 100} color="#c8ff4d" note={defenseLive > sim.score.defense ? `체크 반영 ${defenseLive}` : '체크로 올리기'} />
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-dim">
              {job.label} · {tenure.label} · 반복 업무 실효 비중 {Math.round(sim.score.rEff * 100)}% ·
              월 실수령 {formatMan(sim.income)} · 순자산{' '}
              {sim.input.netWorth === null ? '자동 추정' : formatMan(sim.input.netWorth)}
            </p>
          </div>
        </div>

        {/* 근거 3 */}
        <div className="grid gap-px border-t border-white/[0.07] bg-white/[0.06] sm:grid-cols-3">
          {sim.score.reasons.map((reason, index) => (
            <div key={index} className="bg-[#0a1511] px-4 py-3.5">
              <p className="flex items-start gap-1.5 text-[11px] font-black text-cream/85">
                <span className={reason.sign === '+' ? 'text-lime' : 'text-hazard'}>
                  {reason.sign}
                </span>
                <span className="leading-snug">{reason.label}</span>
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-cream/45">{reason.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 업무 분해 */}
      <section className="mt-9">
        <SectionHeading
          eyebrow="내 직무 분해"
          title="AI가 가져갈 일 vs 내가 남길 일"
          desc={`${job.label} 기준 · 2030년까지 업무의 약 ${Math.round(sim.score.replaceRate * 100)}%가 AI·자동화로 넘어간다고 봤습니다.`}
        />
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-3xl border border-hazard/20 bg-hazard/[0.05] p-5">
            <p className="text-[11px] font-black tracking-[0.14em] text-hazard/90">대체되는 업무</p>
            <ul className="mt-3 space-y-2">
              {job.dies.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-cream/70">
                  <span className="mt-0.5 text-[11px] text-hazard/80">▼</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-lime/20 bg-lime/[0.05] p-5">
            <p className="text-[11px] font-black tracking-[0.14em] text-lime/90">살아남는 업무</p>
            <ul className="mt-3 space-y-2">
              {job.lives.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-cream/70">
                  <span className="mt-0.5 text-[11px] text-lime/80">▲</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5">
          <p className="text-[10.5px] font-black tracking-[0.14em] text-teal/80">2030년의 한 줄</p>
          <p className="mt-1 text-[13px] font-bold leading-relaxed text-cream/85">“{job.shift}”</p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream/45">{JOB_GUIDE[job.id]}</p>
        </div>
      </section>

      {/* 시나리오 */}
      <section className="mt-10">
        <SectionHeading
          eyebrow="2026 → 2030"
          title="버틸까, 올라탈까, 갈아탈까"
          desc="같은 출발점에서 3가지 선택을 4년간 굴린 결과입니다. 선을 눌러 연도별 값을 볼 수 있어요."
          right={
            <div className="flex flex-wrap gap-1.5">
              <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-0.5">
                {(
                  [
                    ['asset', '순자산'],
                    ['income', '월소득'],
                  ] as Array<[ChartMode, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMode(key)}
                    aria-pressed={mode === key}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-black transition ${
                      mode === key ? 'bg-lime text-void' : 'text-cream/55'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setReal((prev) => !prev)}
                aria-pressed={real}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-black transition ${
                  real ? 'border-teal/50 bg-teal/10 text-teal' : 'border-white/10 text-cream/55'
                }`}
              >
                {real ? '실질(물가 반영)' : '명목'}
              </button>
            </div>
          }
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActive(null)}
            className={`chip ${active === null ? 'border-cream/40 text-cream' : ''}`}
          >
            전체 보기
          </button>
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(active === id ? null : id)}
              aria-pressed={active === id}
              className={`chip ${active === id ? 'text-cream' : ''}`}
              style={
                active === id
                  ? { borderColor: `${SCENARIOS[id].color}66`, background: `${SCENARIOS[id].color}14` }
                  : undefined
              }
            >
              <i
                className="inline-block h-1.5 w-4 rounded-full"
                style={{ background: SCENARIOS[id].color }}
              />
              {SCENARIOS[id].name}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-3xl border border-white/[0.08] bg-white/[0.025] px-2 pb-1 pt-3 sm:px-4">
          <ScenarioChart
            scenarios={sim.scenarios}
            mode={mode}
            real={real}
            active={active}
            height={300}
          />
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const scenario = sim.scenarios[id]
            const metaS = SCENARIOS[id]
            const on = active === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActive(on ? null : id)}
                className={`rounded-3xl border p-4 text-left transition ${
                  on ? 'bg-white/[0.05]' : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.035]'
                }`}
                style={on ? { borderColor: `${metaS.color}55` } : undefined}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black" style={{ color: metaS.color }}>
                    {metaS.short}
                  </span>
                  <span className="text-[9.5px] font-bold text-cream/35">
                    {id === 'A' ? '기준선' : id === 'B' ? `유지 대비 +${shortMan(scenario.vsA)}` : `유지 대비 ${scenario.vsA >= 0 ? '+' : '−'}${shortMan(Math.abs(scenario.vsA))}`}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] font-black text-cream">{metaS.name}</p>
                <p className="mt-2 text-[10.5px] text-dim">2030 순자산</p>
                <p className="num text-[17px] font-black text-cream">
                  {formatMan(scenario.at2030.netWorth)}
                </p>
                <p className="mt-0.5 text-[10.5px] text-cream/45">
                  월소득 {formatMan(scenario.at2030.total)}
                  {mode === 'asset' && real ? ` · 실질 ${formatMan(scenario.at2030.realNetWorth)}` : ''}
                </p>
                {on ? (
                  <p className="mt-2.5 text-[11px] leading-relaxed text-cream/55">{metaS.desc}</p>
                ) : null}
              </button>
            )
          })}
        </div>

        <div className="mt-3 rounded-2xl border border-teal/20 bg-teal/[0.05] px-4 py-3.5">
          <p className="text-[12px] leading-relaxed text-cream/75">
            <b className="text-teal">한 줄 해석.</b>{' '}
            {realWageStuck
              ? `버티면 4년 뒤 실질 월급이 ${formatMan(a.realTotal)} 수준으로 지금과 거의 같습니다.`
              : `버티면 4년 뒤 실질 월급은 ${formatMan(a.realTotal)} 수준입니다.`}{' '}
            부업 하나 붙이면 순자산이 실질 기준 {gapBReal >= 0 ? '+' : '−'}
            {shortMan(Math.abs(gapBReal))}, 직무를 갈아타면 2030년 월소득이 실질 기준{' '}
            {gainCReal >= 0 ? '+' : '−'}
            {shortMan(Math.abs(gainCReal))}입니다.
          </p>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-dim">
          가정: 임금 상승 연 {(WAGE_BASE * 100).toFixed(1)}% + 직군·연차 보정 · 물가 연{' '}
          {(INFLATION * 100).toFixed(0)}% · 자산 수익률 연 {(asset.ret * 100).toFixed(1)}%
          {input.debt ? ' − 부채 1.0%p' : ''} · AI 확산은 2030년을 1.0으로 맞춘 S자 곡선.
        </p>
      </section>

      {/* 액션 플랜 */}
      <section className="mt-10">
        <SectionHeading
          eyebrow="생존 액션 플랜"
          title="30일 · 90일 · 1년 체크리스트"
          desc="체크할 때마다 방어력이 올라갑니다. 저장하지 않아도 이 브라우저에는 남습니다."
          right={
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-right">
              <p className="text-[9.5px] font-black tracking-[0.14em] text-dim">방어력</p>
              <p className="num text-[15px] font-black text-cream">
                {sim.score.defense}
                {defenseLive > sim.score.defense ? (
                  <span className="text-lime"> → {defenseLive}</span>
                ) : null}
              </p>
              <p className="whitespace-nowrap text-[10px] font-black text-cream/50">
                등급 {sim.score.grade}
                {gradeLive !== sim.score.grade ? <span className="text-lime"> → {gradeLive}</span> : null}
              </p>
            </div>
          }
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[10.5px] text-dim">
            {checkedCount}/{totalItems} 완료 · 예상 방어력 상승 +{Math.round(boost)}p
          </p>
          {checkedCount > 0 ? (
            <button
              type="button"
              onClick={() => persist([])}
              className="text-[10.5px] font-bold text-cream/40 hover:text-cream"
            >
              체크 초기화
            </button>
          ) : null}
        </div>

        <div className="mt-2.5 grid gap-2.5 lg:grid-cols-3">
          {sim.actions.map((stage) => {
            const done = stage.items.filter((_, index) => checked.includes(`${stage.id}-${index}`))
              .length
            return (
              <div
                key={stage.id}
                className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[10.5px] font-black tracking-[0.14em] text-lime/80">
                    {stage.label} · {stage.period}
                  </p>
                  <span className="text-[10px] font-bold text-cream/35">
                    방어 +{stage.defenseGain}p
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] font-black leading-snug text-cream">
                  {stage.headline}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {stage.items.map((item, index) => {
                    const key = `${stage.id}-${index}`
                    const on = checked.includes(key)
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => toggle(key)}
                          aria-pressed={on}
                          className="group flex w-full items-start gap-2.5 text-left"
                        >
                          <span
                            className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border text-[9px] transition ${
                              on
                                ? 'border-lime bg-lime text-void'
                                : 'border-white/25 text-transparent group-hover:border-lime/60'
                            }`}
                          >
                            ✓
                          </span>
                          <span>
                            <span
                              className={`block text-[11.5px] font-bold leading-snug transition ${
                                on ? 'text-cream/35 line-through' : 'text-cream/80'
                              }`}
                            >
                              {item.title}
                            </span>
                            {!on ? (
                              <span className="mt-0.5 block text-[10.5px] leading-relaxed text-cream/40">
                                {item.detail}
                              </span>
                            ) : null}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-lime transition-[width] duration-500"
                    style={{ width: `${(done / stage.items.length) * 100}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 공유 카드 */}
      <section className="mt-10">
        <SectionHeading
          eyebrow="공유 카드"
          title="내 등급 카드 저장하고 자랑하기"
          desc="9:16(스토리·릴스)과 1:1(피드) PNG로 바로 저장됩니다."
        />
        <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCard('story')}
                disabled={cardBusy !== ''}
                className="btn-ghost px-4 py-2.5 text-[12px] disabled:opacity-60"
              >
                {cardBusy === 'story' ? '만드는 중…' : '9:16 카드 저장'}
              </button>
              <button
                type="button"
                onClick={() => handleCard('square')}
                disabled={cardBusy !== ''}
                className="btn-ghost px-4 py-2.5 text-[12px] disabled:opacity-60"
              >
                {cardBusy === 'square' ? '만드는 중…' : '1:1 카드 저장'}
              </button>
              <button type="button" onClick={handleShare} className="btn-primary px-4 py-2.5 text-[12px]">
                공유하기
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[11.5px] font-black text-cream/55 hover:text-lime"
              >
                {copied ? '복사됨 ✓' : '공유 문구 복사'}
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#08120e] px-4 py-3.5">
              <p className="text-[10.5px] font-black tracking-[0.14em] text-dim">공유 문구</p>
              <p className="mt-1.5 break-all text-[12px] leading-relaxed text-cream/75">
                {shareText(sim, hookIndex)}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHookIndex((prev) => (prev + 1) % 5)}
                  className="rounded-full border border-white/12 px-2.5 py-1 text-[10px] font-bold text-cream/55 hover:text-cream"
                >
                  다른 문구 ↻
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyText(shareUrl(sim.input))
                    setCopied(ok)
                    window.setTimeout(() => setCopied(false), 2000)
                  }}
                  className="rounded-full border border-white/12 px-2.5 py-1 text-[10px] font-bold text-cream/55 hover:text-cream"
                >
                  결과 링크 복사
                </button>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 items-start justify-center gap-3 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-4">
            {preview ? (
              <>
                <img
                  src={preview.story}
                  alt="9:16 생존 등급 카드 미리보기"
                  className="w-[46%] rounded-xl border border-white/10"
                />
                <img
                  src={preview.square}
                  alt="1:1 생존 등급 카드 미리보기"
                  className="w-[46%] rounded-xl border border-white/10"
                />
              </>
            ) : (
              <p className="py-10 text-[11px] text-dim">카드 미리보기 생성 중…</p>
            )}
          </div>
        </div>
      </section>

      {/* 다음 단계 */}
      <section className="mt-10">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Link
            to={`/start?${search.toString()}`}
            className="rounded-3xl border border-lime/25 bg-lime/[0.06] p-5 transition hover:bg-lime/[0.09]"
          >
            <p className="text-[13px] font-black text-cream">조건을 바꿔 다시 계산</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">
              반복 업무 비중을 10%p만 낮춰도 압력이 몇 점 떨어지는지 바로 보입니다.
            </p>
          </Link>
          {DONATE_APPS.slice(0, 1).map((app) => (
            <a
              key={app.url}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:bg-white/[0.045]"
            >
              <p className="text-[13px] font-black text-cream">
                {app.emoji} {app.name}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">{app.desc}</p>
            </a>
          ))}
        </div>
        <AdSlot className="mt-4" />
      </section>

      <p className="mt-8 text-[10.5px] leading-relaxed text-dim">
        이 리포트는 공개 통계를 바탕으로 한 단순화 시뮬레이션이며 채용·재무·투자·법률 조언이
        아닙니다. 실제 결과는 개인·시장 상황에 따라 크게 달라질 수 있습니다.
      </p>
    </div>
  )
}

function Stat({
  label,
  value,
  unit,
  color,
}: {
  label: string
  value: string
  unit: string
  color: string
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
      <p className="text-[10px] font-bold text-cream/45">{label}</p>
      <p className="num mt-0.5 text-[20px] font-black leading-none" style={{ color }}>
        {value}
        <span className="text-[10.5px] font-bold text-cream/35">{unit}</span>
      </p>
    </div>
  )
}

function Meter({
  label,
  value,
  color,
  note,
}: {
  label: string
  value: number
  color: string
  note?: string
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[10.5px] font-bold text-cream/55">
        <span>{label}</span>
        <span className="text-[10px] text-cream/35">{note}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
        />
      </div>
    </div>
  )
}
