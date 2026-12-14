import { Link } from 'react-router-dom'
import { JOBS, PRESETS, DONATE_APPS, SITE_NAME } from '../lib/constants'
import { scoreOf } from '../lib/engine'
import { FAQ, LANDING } from '../lib/copy'
import { inputsToQuery } from '../lib/share'
import type { Inputs } from '../lib/types'
import { SectionHeading } from '../components/ui'
import AdSlot from '../components/AdSlot'

const PRESET_INPUTS: Inputs = {
  job: 'dev',
  tenure: 't2',
  repeat: 45,
  income: 0,
  save: 100,
  netWorth: null,
  asset: 'side',
  debt: false,
}

function gradeOfPreset(input: Omit<Inputs, 'income' | 'netWorth'>) {
  return scoreOf({ ...input, income: 0, netWorth: null })
}

export default function Home() {
  const jobRows = Object.values(JOBS).map((job) => {
    const score = gradeOfPreset({
      job: job.id,
      tenure: 't2',
      repeat: Math.round(job.routine * 100),
      save: 70,
      asset: 'cash',
      debt: false,
    })
    return { job, score }
  })

  const sample = scoreOf(PRESET_INPUTS)

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden px-5 pb-10 pt-12 sm:pt-16">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] grid-floor opacity-40" />
        <div className="relative mx-auto w-full max-w-[1080px]">
          <div className="rise inline-flex flex-wrap items-center gap-2 rounded-full border border-lime/25 bg-lime/[0.07] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            <span className="text-[10.5px] font-black tracking-[0.16em] text-lime/90">
              {LANDING.eyebrow}
            </span>
          </div>

          <h1 className="rise mt-5 max-w-[860px] text-[33px] font-black leading-[1.08] tracking-[-0.055em] text-cream sm:text-[62px] sm:leading-[1.06]">
            {LANDING.headline[0]}
            <br className="hidden sm:block" />
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">{LANDING.headline[1]}</span>
              <span className="absolute inset-x-0 bottom-1.5 z-0 h-3 bg-lime/25 sm:h-4" />
            </span>
          </h1>

          <p className="rise mt-5 max-w-[560px] text-[13.5px] leading-relaxed text-mist sm:text-[15px]">
            {LANDING.sub}
          </p>

          <div className="rise mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link to="/start" className="btn-primary w-full sm:w-auto">
              {LANDING.cta}
              <span aria-hidden>→</span>
            </Link>
            <a href="#presets" className="btn-ghost w-full sm:w-auto">
              {LANDING.subCta}
            </a>
          </div>

          {/* 샘플 등급 카드 */}
          <div className="rise mt-10 rounded-3xl border border-white/[0.09] bg-white/[0.03] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div
                  className="grid h-16 w-16 place-items-center rounded-2xl border text-[40px] font-black leading-none"
                  style={{
                    color: '#ffb648',
                    borderColor: 'rgba(255,182,72,0.35)',
                    background: 'rgba(255,182,72,0.1)',
                  }}
                >
                  {sample.grade}
                </div>
                <div>
                  <p className="text-[10.5px] font-black tracking-[0.16em] text-dim">
                    예시 · 7년차 개발자 · 반복 45%
                  </p>
                  <p className="mt-1 text-[15px] font-black text-cream sm:text-[17px]">
                    AI 대체 압력 {sample.pressure} · 방어력 {sample.defense} · 생존지수{' '}
                    {sample.survival}
                  </p>
                  <p className="mt-1 text-[12px] text-mist">“{sample.gradeLine}”</p>
                </div>
              </div>
              <Link
                to={`/result?${inputsToQuery(PRESET_INPUTS)}`}
                className="text-[12px] font-black text-lime hover:underline"
              >
                이 결과 자세히 보기 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PRESETS */}
      <section id="presets" className="scroll-mt-20 px-5 py-8">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading
            eyebrow="3초 체험"
            title="입력 없이, 나와 비슷한 프리셋부터"
            desc="프리셋을 누르면 바로 결과가 나옵니다. 마음에 안 들면 그 자리에서 고치면 돼요."
          />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {PRESETS.map((preset) => {
              const score = gradeOfPreset(preset.input)
              return (
                <Link
                  key={preset.id}
                  to={`/result?${inputsToQuery({ ...preset.input, income: 0, netWorth: null })}`}
                  className="group flex flex-col justify-between gap-4 rounded-3xl border border-white/[0.09] bg-white/[0.03] p-5 transition hover:-translate-y-0.5 hover:border-lime/40 hover:bg-white/[0.05]"
                >
                  <div>
                    <span className="text-[26px]">{preset.emoji}</span>
                    <p className="mt-2 text-[15px] font-black text-cream">{preset.title}</p>
                    <p className="mt-0.5 text-[11.5px] text-dim">{preset.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10.5px] font-bold text-cream/60">
                      예상 등급{' '}
                      <b className="text-[11.5px] text-cream">{score.grade}</b>
                    </span>
                    <span className="text-[11px] font-bold text-cream/35 transition group-hover:text-lime">
                      결과 보기 →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* AD — mid */}
      <section className="px-5 pt-2">
        <div className="mx-auto w-full max-w-[1080px]">
          <AdSlot />
        </div>
      </section>

      {/* HOW */}
      <section className="px-5 py-10">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading
            eyebrow="계산 방식"
            title="점수 두 개와 시나리오 세 개"
            desc="재미로 끝나지 않도록, 어떤 가정으로 계산했는지 화면에 그대로 적어 둡니다."
          />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {[
              {
                icon: '⚠️',
                title: 'AI 대체 압력',
                desc: '직군 노출도 45% + 실효 반복 업무 비중 35% + 2030 대체율 20%, 여기에 연차 위험계수를 곱합니다.',
                tone: 'text-amber',
              },
              {
                icon: '🛡️',
                title: '방어력 점수',
                desc: '직무 방어 45% + 경력 20% + 자산 35%. 저축률·자산 성향·부채가 이 점수를 움직입니다.',
                tone: 'text-lime',
              },
              {
                icon: '📈',
                title: '2026→2030 시나리오',
                desc: '현상 유지 / AI 스킬업+부업 / 직무 전환+자동화. 임금·물가·수익률·AI 확산 곡선을 매년 굴립니다.',
                tone: 'text-teal',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5"
              >
                <span className="text-[22px]">{item.icon}</span>
                <p className={`mt-2 text-[14px] font-black ${item.tone}`}>{item.title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-cream/60">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* JOB TABLE */}
      <section className="px-5 py-8">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading
            eyebrow="직군별 2030"
            title="어느 직군이 가장 먼저 흔들리나"
            desc="4~7년차 · 반복 업무 비중은 직군 기본값 · 저축 70만 · 현금형 기준입니다."
          />
          <div className="mt-4 overflow-hidden rounded-3xl border border-white/[0.08]">
            {jobRows.map(({ job, score }, index) => (
              <Link
                key={job.id}
                to={`/result?${inputsToQuery({
                  job: job.id,
                  tenure: 't2',
                  repeat: Math.round(job.routine * 100),
                  income: 0,
                  save: 70,
                  netWorth: null,
                  asset: 'cash',
                  debt: false,
                })}`}
                className={`flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-white/[0.04] ${
                  index % 2 === 0 ? 'bg-white/[0.015]' : ''
                }`}
              >
                <span className="w-5 shrink-0 text-[16px]">{job.emoji}</span>
                <span className="w-[104px] shrink-0 truncate text-[12.5px] font-black text-cream sm:w-[130px]">
                  {job.label}
                </span>
                <span className="hidden flex-1 truncate text-[11px] text-dim sm:block">
                  {job.examples}
                </span>
                <span className="flex w-[130px] shrink-0 items-center justify-end gap-2 sm:w-[150px]">
                  <span className="h-1.5 w-full max-w-[104px] overflow-hidden rounded-full bg-white/[0.08]">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${Math.round(score.replaceRate * 100)}%`,
                        background: 'linear-gradient(90deg,#ffb648,#ff6a55)',
                      }}
                    />
                  </span>
                  <span className="num w-8 text-right text-[11.5px] font-black text-amber">
                    {Math.round(score.replaceRate * 100)}%
                  </span>
                </span>
                <span className="hidden w-[46px] shrink-0 text-right text-[11px] font-bold text-cream/45 sm:block">
                  등급 {score.grade}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-dim">
            숫자는 “2030년까지 이 직무 업무의 몇 %가 AI·자동화로 넘어가는가”의 추정치입니다. 연차와
            반복 업무 비중을 바꾸면 크게 달라집니다.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-10">
        <div className="mx-auto w-full max-w-[760px]">
          <SectionHeading eyebrow="FAQ" title="자주 묻는 질문" />
          <div className="mt-4 divide-y divide-white/[0.07] overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02]">
            {FAQ.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-black text-cream/90">
                  {item.q}
                  <span className="text-[16px] text-dim transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2.5 text-[12px] leading-relaxed text-cream/60">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section className="px-5 pb-4 pt-2">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading eyebrow="같이 쓰면 좋은" title="트렌드토픽허브 무료 웹앱" />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {DONATE_APPS.map((app) => (
              <a
                key={app.url}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-teal/35 hover:bg-white/[0.045]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[22px]">{app.emoji}</span>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold text-cream/45">
                    {app.tag}
                  </span>
                </div>
                <p className="mt-2.5 text-[14px] font-black text-cream">{app.name}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">{app.desc}</p>
                <p className="mt-3 text-[11px] font-bold text-teal/70 group-hover:text-teal">
                  열어보기 ↗
                </p>
              </a>
            ))}
          </div>
          <AdSlot className="mt-5" />
          <p className="mt-6 text-center text-[11px] text-dim">
            {SITE_NAME} · 서버 저장 없이 브라우저에서만 계산합니다.
          </p>
        </div>
      </section>
    </div>
  )
}
