import { Link } from 'react-router-dom'
import { ASSETS, CONTACT_EMAIL, JOBS, TENURES, SITE_URL } from '../lib/constants'

const METHODS = [
  ['기준 시점', '2026년 12월 = 시작점. 2027~2030년을 한 해씩 네 번 굴립니다.'],
  ['AI 대체 압력', '(0.45×직군 노출도 + 0.35×실효 반복비중 + 0.20×대체율/0.4) × 연차 위험계수'],
  ['방어력', '0.45×직무 방어 + 0.20×경력 + 0.35×자산 방어 (저축률·자산 성향·부채)'],
  ['생존지수·등급', '0.6×방어력 + 0.4×(100−압력) → S/A/B/C/D'],
  ['임금·물가', '명목임금 연 3.0% + 직군 보정 + 연차 보정, 물가 연 2.0%'],
  ['자산 수익률', '예금 2.8% · 주식/ETF 6.0% · 부동산 3.5% · 부업 병행 4.5%, 부채 −1.0%p'],
  ['AI 확산', '2030년을 1.0으로 맞춘 로지스틱 곡선(k=0.9, 중심 2028)'],
  ['시나리오', '현상 유지 / AI 스킬업+부업 1개 / 직무 전환+자동화 레버리지'],
]

export default function About() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">ABOUT</p>
      <h1 className="mt-2 text-[29px] font-black leading-tight tracking-[-0.04em] text-cream sm:text-[34px]">
        2030년에도 내 일은 남아 있을까,<br className="hidden sm:block" /> 숫자로 먼저 확인하는 곳
      </h1>
      <p className="mt-4 text-[13.5px] leading-relaxed text-mist">
        AI 생존각은 직무군·연차·업무 비중·저축·자산 성향 몇 가지로 AI 대체 압력과 방어력, 2030년
        자산·소득 시나리오를 계산하는 무료 웹앱입니다. 로그인도 결제도 서버 저장도 없고, 입력한
        값은 지금 쓰는 브라우저 안에서만 계산됩니다.
      </p>

      <section className="mt-9">
        <h2 className="text-[18px] font-black text-cream">왜 만들었나</h2>
        <p className="mt-2.5 text-[13px] leading-relaxed text-mist">
          “AI 때문에 내 직무가 사라질까”는 질문은 막연해서 검색만 하다 끝납니다. 그런데 같은
          질문도 내 연차와 반복 업무 비중, 저축 습관을 넣으면 숫자가 됩니다. 재미로 끝나지 않도록
          어떤 가정으로 계산했는지, 어디까지 믿을 수 있는지도 화면에 함께 적었습니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">계산 방식</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {METHODS.map(([label, desc]) => (
            <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">
              <p className="text-[11px] font-black text-lime/80">{label}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream/60">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">직군 8종 · 연차 4구간 · 자산 성향 4종</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.values(JOBS).map((job) => (
            <span key={job.id} className="chip">
              {job.emoji} {job.label}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.values(TENURES).map((item) => (
            <span key={item.id} className="chip">
              {item.label}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.values(ASSETS).map((item) => (
            <span key={item.id} className="chip">
              {item.emoji} {item.label}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">참고한 공개 자료</h2>
        <ul className="mt-2.5 space-y-2 text-[12.5px] leading-relaxed text-mist">
          <li>· 한국은행 「AI 노출도」 분석 — 고학력·고소득·전문직일수록 AI 노출이 크고 대면서비스는 작음</li>
          <li>· McKinsey — 2030년 중간 도입 시나리오에서 현재 업무시간 최대 30% 자동화 가능</li>
          <li>· WEF Future of Jobs 2025 — 2025~2030년 일자리 구조 재편과 스킬 변화</li>
          <li>· OECD — 자동화 고위험 직업 비중과 숙련도별 위험 차이</li>
          <li>· 고용노동부 사업체노동력조사 — 임금 상승률 기준</li>
          <li>· Stanford(2025·2026) — AI 노출 직업의 초기 경력(22~25세) 고용 감소</li>
        </ul>
        <p className="mt-3 text-[11.5px] leading-relaxed text-dim">
          이 수치들을 웹앱용으로 단순화해 직군별 계수로 매핑했습니다. 개인이나 특정 회사의 고용을
          예측하는 도구가 아니라, 선택지별 방향과 크기를 비교하는 도구입니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">개인정보와 광고</h2>
        <p className="mt-2.5 text-[13px] leading-relaxed text-mist">
          입력값은 서버로 전송되지 않고 저장되지 않습니다. 공유 링크에는 결과를 다시 계산하기 위한
          값만 주소에 담깁니다. 광고는 Google AdSense로 게재될 수 있으며, 자세한 내용은{' '}
          <Link to="/privacy" className="text-lime hover:underline">
            개인정보처리방침
          </Link>
          에 있습니다.
        </p>
      </section>

      <div className="mt-9 flex flex-wrap gap-2">
        <Link to="/start" className="btn-primary px-5 py-3 text-[13.5px]">
          내 생존 등급 보기
        </Link>
        <a className="btn-ghost px-4 py-3 text-[12.5px]" href={`mailto:${CONTACT_EMAIL}`}>
          문의하기
        </a>
      </div>

      <p className="mt-8 text-[11px] text-dim">{SITE_URL}</p>
    </div>
  )
}
