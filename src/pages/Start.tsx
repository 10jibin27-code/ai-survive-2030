import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ASSETS, GRADES, JOBS, TENURES } from '../lib/constants'
import { scoreOf } from '../lib/engine'
import { inputsFromSearch, inputsToQuery } from '../lib/share'
import type { AssetId, Inputs, JobId, TenureId } from '../lib/types'

const JOB_LIST = Object.values(JOBS)
const TENURE_LIST = Object.values(TENURES)
const ASSET_LIST = Object.values(ASSETS)

export default function Start() {
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const [input, setInput] = useState<Inputs>(() => inputsFromSearch(search.toString()))
  const [incomeText, setIncomeText] = useState(input.income > 0 ? String(input.income) : '')
  const [netWorthText, setNetWorthText] = useState(
    input.netWorth === null ? '' : String(input.netWorth),
  )

  const patch = (next: Partial<Inputs>) => setInput((prev) => ({ ...prev, ...next }))

  const score = useMemo(() => scoreOf(input), [input])
  const meta = GRADES.find((item) => item.grade === score.grade)!

  const submit = () => {
    navigate(`/result?${inputsToQuery(input)}`)
  }

  const job = JOBS[input.job]

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-36 pt-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="label-xs">30초 진단</p>
          <h1 className="mt-1.5 text-[26px] font-black tracking-[-0.04em] text-cream sm:text-[30px]">
            내 조건 6개만 고르면 끝
          </h1>
        </div>
        <Link to="/" className="text-[11.5px] font-bold text-cream/40 hover:text-cream">
          처음으로
        </Link>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-mist">
        타이핑 없이 눌러서 고르세요. 계산은 이 브라우저 안에서만 이루어집니다.
      </p>

      {/* 1 직무군 */}
      <section className="mt-7">
        <StepLabel index="1" title="현재 직무군" hint="가장 가까운 것 하나" />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {JOB_LIST.map((item) => {
            const on = input.job === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => patch({ job: item.id as JobId, repeat: Math.round(item.routine * 100) })}
                className={`opt flex-col items-start gap-1 px-3.5 py-3 ${on ? 'opt-on' : ''}`}
              >
                <span className="text-[17px]">{item.emoji}</span>
                <span className="text-[12px] font-black leading-tight text-cream">{item.label}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[11px] text-dim">{job.examples}</p>
      </section>

      {/* 2 연차 */}
      <section className="mt-7">
        <StepLabel index="2" title="연차" hint="경력 구간" />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TENURE_LIST.map((item) => {
            const on = input.tenure === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => patch({ tenure: item.id as TenureId })}
                className={`opt flex-col items-start gap-0.5 px-3.5 py-3 ${on ? 'opt-on' : ''}`}
              >
                <span className="text-[12.5px] font-black text-cream">{item.label}</span>
                <span className="text-[10.5px] text-dim">{item.short}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3 반복 업무 비중 */}
      <section className="mt-7">
        <StepLabel
          index="3"
          title="업무 중 반복·정형 업무 비중"
          hint={`${input.repeat}%`}
          hintStrong
        />
        <div className="mt-3 rounded-3xl border border-white/[0.08] bg-white/[0.025] px-5 py-4">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={input.repeat}
            onChange={(event) => patch({ repeat: Number(event.target.value) })}
            aria-label="반복·정형 업무 비중"
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/[0.1] accent-[#c8ff4d]"
            style={{
              background: `linear-gradient(90deg,#c8ff4d ${input.repeat}%, rgba(255,255,255,0.1) ${input.repeat}%)`,
            }}
          />
          <div className="mt-1.5 flex justify-between text-[10px] font-bold text-dim">
            <span>0% 판단·대인</span>
            <span>50%</span>
            <span>100% 반복</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { label: '거의 없음', value: 20 },
              { label: '절반쯤', value: 50 },
              { label: '대부분', value: 80 },
            ].map((quick) => (
              <button
                key={quick.label}
                type="button"
                onClick={() => patch({ repeat: quick.value })}
                className={`chip ${input.repeat === quick.value ? 'border-lime/50 text-lime' : ''}`}
              >
                {quick.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-dim">
          보고서·정산·응대처럼 매번 비슷하게 반복되는 일이 차지하는 비중입니다. 판단·대인 업무가
          많을수록 방어력이 올라갑니다.
        </p>
      </section>

      {/* 4 저축 */}
      <section className="mt-7">
        <StepLabel index="4" title="월 저축·투자액" hint="본업 소득에서" />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[0, 30, 50, 70, 100, 150, 200, 300].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={input.save === value}
              onClick={() => patch({ save: value })}
              className={`chip ${input.save === value ? 'border-lime/50 bg-lime/10 text-lime' : ''}`}
            >
              {value === 0 ? '거의 못 함' : `${value}만`}
            </button>
          ))}
        </div>
      </section>

      {/* 5 자산 성향 */}
      <section className="mt-7">
        <StepLabel index="5" title="자산 성향" hint="여윳돈이 있는 곳" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {ASSET_LIST.map((item) => {
            const on = input.asset === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => patch({ asset: item.id as AssetId })}
                className={`opt flex-col items-start gap-0.5 px-3.5 py-3 ${on ? 'opt-on' : ''}`}
              >
                <span className="text-[15px]">{item.emoji}</span>
                <span className="text-[12px] font-black text-cream">{item.label}</span>
                <span className="text-[10.5px] text-dim">{item.note}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 6 부채 */}
      <section className="mt-7">
        <StepLabel index="6" title="부채" hint="대출·카드 할부 포함" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { label: '없음', value: false },
            { label: '있음', value: true },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={input.debt === item.value}
              onClick={() => patch({ debt: item.value })}
              className={`opt justify-center py-3.5 text-[13px] font-black ${
                input.debt === item.value ? 'opt-on' : 'text-cream/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* 선택 입력 */}
      <details className="mt-7 rounded-3xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-black text-cream/80">
          더 정확하게 (선택) — 월 실수령·현재 순자산
          <span className="text-[11px] font-bold text-dim">비우면 자동 추정</span>
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-bold text-mist">월 실수령 (만원)</span>
            <input
              inputMode="numeric"
              value={incomeText}
              onChange={(event) => {
                const text = event.target.value.replace(/[^0-9]/g, '').slice(0, 4)
                setIncomeText(text)
                patch({ income: text ? Number(text) : 0 })
              }}
              placeholder="예: 400"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-bold text-cream outline-none placeholder:text-dim/70 focus:border-lime/50"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-mist">현재 순자산 (만원, 부채 차감)</span>
            <input
              inputMode="numeric"
              value={netWorthText}
              onChange={(event) => {
                const raw = event.target.value.replace(/[^0-9-]/g, '').slice(0, 8)
                setNetWorthText(raw)
                patch({ netWorth: raw === '' || raw === '-' ? null : Number(raw) })
              }}
              placeholder="예: 5000 (빚이 많으면 -1000)"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-bold text-cream outline-none placeholder:text-dim/70 focus:border-lime/50"
            />
          </label>
        </div>
      </details>

      <p className="mt-5 text-[11px] leading-relaxed text-dim">
        입력값은 서버로 전송되지 않아요. 결과 링크를 공유하면 결과를 다시 계산하기 위한 값(직군·연차·
        반복 비중·저축·자산 성향·부채, 선택 입력한 소득·순자산)이 주소에 함께 담깁니다.
      </p>

      {/* 스티키 결과 바 */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-void/85 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[760px] items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-[22px] font-black leading-none"
              style={{
                color: meta.color,
                borderColor: `${meta.color}55`,
                background: `${meta.color}14`,
              }}
            >
              {score.grade}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-black text-cream">
                예상 등급 {score.grade} · 압력 {score.pressure} · 방어 {score.defense}
              </p>
              <p className="truncate text-[10.5px] text-dim">
                AI 대체율 {Math.round(score.replaceRate * 100)}% · 생존지수 {score.survival}
              </p>
            </div>
          </div>
          <button type="button" onClick={submit} className="btn-primary shrink-0 px-5 py-3 text-[13.5px]">
            결과 보기
          </button>
        </div>
      </div>
    </div>
  )
}

function StepLabel({
  index,
  title,
  hint,
  hintStrong,
}: {
  index: string
  title: string
  hint?: string
  hintStrong?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <p className="text-[13px] font-black text-cream">
        <span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-md bg-lime/15 text-[10.5px] text-lime">
          {index}
        </span>
        {title}
      </p>
      {hint ? (
        <span className={`text-[11px] ${hintStrong ? 'font-black text-lime' : 'text-dim'}`}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}
