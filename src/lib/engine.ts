import {
  ASSETS,
  BASE_YEAR,
  DEBT_DRAG,
  DIFFUSION_CENTER,
  DIFFUSION_K,
  END_YEAR,
  GRADES,
  INFLATION,
  JOBS,
  SCENARIOS,
  SHOCK_TO_WAGE,
  TENURES,
  WAGE_BASE,
} from './constants'
import type {
  Grade,
  Inputs,
  Reason,
  ScenarioId,
  ScenarioResult,
  ScoreResult,
  Simulation,
  YearPoint,
} from './types'
import { actionsFor } from './actions'

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/** AI 확산도: 2030년을 1.0으로 맞춘 로지스틱 곡선 (k=0.9, 중심 2028) */
export function diffusion(year: number): number {
  const logistic = (y: number) => 1 / (1 + Math.exp(-DIFFUSION_K * (y - DIFFUSION_CENTER)))
  return logistic(year) / logistic(END_YEAR)
}

/** 실질환산 배수 (2026년 화폐가치) */
export function priceLevel(year: number): number {
  return Math.pow(1 + INFLATION, year - BASE_YEAR)
}

export function estimatedIncome(input: Inputs): number {
  if (input.income > 0) return input.income
  const job = JOBS[input.job]
  const tenure = TENURES[input.tenure]
  return Math.round(tenure.baseIncome * job.incomeMul)
}

/** 순자산 미입력 시: 연 실수령 × 1.2 수준으로 추정 */
export function estimatedNetWorth(income: number): number {
  return Math.round(income * 12 * 1.2)
}

/**
 * AI 대체 압력 지수와 방어력 점수.
 * 압력 = (0.45·노출 + 0.35·실효반복 + 0.20·대체율/0.4) × 연차위험
 * 방어 = 0.45·직무방어 + 0.20·경력 + 0.35·자산방어
 * 생존지수 = 0.6·방어 + 0.4·(100 − 압력)
 */
export function scoreOf(input: Inputs): ScoreResult {
  const job = JOBS[input.job]
  const tenure = TENURES[input.tenure]
  const asset = ASSETS[input.asset]
  const income = estimatedIncome(input)
  const saveRate = income > 0 ? input.save / income : 0
  const rEff = clamp(0.4 * job.routine + 0.6 * (input.repeat / 100))

  const pressure = Math.round(
    100 * clamp((0.45 * job.exposure + 0.35 * rEff + 0.2 * clamp(job.displace / 0.4)) * tenure.risk),
  )

  const jobDef = 0.6 * (1 - rEff) + 0.4 * clamp((job.augment - 1) / 0.4)
  const assetDef = clamp(0.6 * clamp(saveRate / 0.4) + 0.4 * asset.score - (input.debt ? 0.1 : 0))
  const defense = Math.round(100 * clamp(0.45 * jobDef + 0.2 * tenure.score + 0.35 * assetDef))
  const survival = Math.round(0.6 * defense + 0.4 * (100 - pressure))

  const grade = gradeOf(survival)
  const meta = GRADES.find((item) => item.grade === grade)!

  const replaceRate = clamp(job.displace * (0.55 + 0.6 * rEff) * tenure.risk, 0.05, 0.62)

  const reasons = buildReasons(input, rEff, saveRate, pressure, defense)

  return {
    pressure,
    defense,
    survival,
    grade,
    gradeLine: meta.line,
    replaceRate,
    rEff,
    jobDef,
    assetDef,
    saveRate,
    reasons,
  }
}

export function gradeOf(survival: number): Grade {
  const hit = GRADES.find((item) => survival >= item.min)
  return (hit?.grade ?? 'D') as Grade
}

interface Factor {
  key: string
  weight: number
  label: string
  up: string
  down: string
}

function buildReasons(
  input: Inputs,
  rEff: number,
  saveRate: number,
  pressure: number,
  defense: number,
): Reason[] {
  const job = JOBS[input.job]
  const tenure = TENURES[input.tenure]
  const asset = ASSETS[input.asset]

  const factors: Factor[] = [
    {
      key: 'exposure',
      weight: -(job.exposure - 0.6) * 18,
      label: `직무 AI 노출도 ${Math.round(job.exposure * 100)}% (8개 직군 평균 66%)`,
      up: 'AI가 바로 닿는 업무가 많은 직군입니다',
      down: '대면·현장 중심이라 AI가 닿기 어려운 직군입니다',
    },
    {
      key: 'routine',
      weight: -(rEff - 0.5) * 30.2,
      label: `실효 반복 업무 비중 ${Math.round(rEff * 100)}%`,
      up: '반복·정형 업무가 많아 AI가 가장 먼저 가져가는 영역입니다',
      down: '판단·대인 업무가 많아 대체하기 어려운 영역이 큽니다',
    },
    {
      key: 'tenure',
      weight: -(tenure.risk - 1) * 28 + (tenure.score - 0.6) * 12,
      label: `경력 ${tenure.label}`,
      up: '연차 대비 판단 업무가 적어 위험 배수가 높습니다',
      down: '경력이 쌓인 만큼 판단·책임 업무로 방어됩니다',
    },
    {
      key: 'save',
      weight: ((saveRate - 0.25) / 0.4) * 12.6,
      label: `저축률 ${Math.round(saveRate * 100)}% (월 실수령 대비)`,
      up: '현금흐름이 버텨 주는 시간이 깁니다',
      down: '소득 공백이 생기면 버틸 시간이 짧습니다',
    },
    {
      key: 'asset',
      weight: (asset.score - 0.6) * 8.4,
      label: `자산 성향 ${asset.label}`,
      up: '소득원과 수익원이 분산돼 있습니다',
      down: '자산이 물가 상승을 따라가지 못합니다',
    },
    {
      key: 'augment',
      weight: ((job.augment - 1.25) / 0.4) * 10.8,
      label: `AI 증강계수 ${job.augment.toFixed(2)}× — AI를 쓰면 산출이 늘어나는 직군`,
      up: 'AI를 붙이면 같은 시간에 더 많이 내는 직군입니다',
      down: 'AI 이득이 상대적으로 작아 스킬업이 필수입니다',
    },
  ]
  if (input.debt) {
    factors.push({
      key: 'debt',
      weight: -2.1,
      label: '부채 보유 (원리금 상환 부담)',
      up: '부채가 없어 위기 시 버틸 여력이 있습니다',
      down: '부채가 있어 소득 공백에 취약합니다',
    })
  }

  const good = factors.filter((item) => item.weight >= 1).sort((a, b) => b.weight - a.weight)[0]
  const bad = factors
    .filter((item) => item.weight <= -1)
    .sort((a, b) => a.weight - b.weight)
    .slice(0, 2)

  const picked: Factor[] = []
  if (bad[0]) picked.push(bad[0])
  if (bad[1]) picked.push(bad[1])
  if (good) picked.push(good)
  if (picked.length < 3) {
    const rest = factors
      .filter((item) => !picked.includes(item))
      .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    while (picked.length < 3 && rest.length) picked.push(rest.shift()!)
  }

  void pressure
  void defense

  return picked.slice(0, 3).map((item) => ({
    sign: item.weight >= 0 ? '+' : '−',
    label: item.label,
    detail: item.weight >= 0 ? item.up : item.down,
    weight: Math.round(item.weight * 10) / 10,
  }))
}

export function scoreLabel(score: number): string {
  if (score >= 75) return '매우 높음'
  if (score >= 55) return '높음'
  if (score >= 35) return '보통'
  return '낮음'
}

const SIDE_B = [15, 35, 55, 70]
const SIDE_C = [0, 30, 80, 130]

function buildScenario(
  id: ScenarioId,
  input: Inputs,
  income0: number,
  netWorth0: number,
  save0: number,
  score: ScoreResult,
): ScenarioResult {
  const job = JOBS[input.job]
  const tenure = TENURES[input.tenure]
  const asset = ASSETS[input.asset]
  const meta = SCENARIOS[id]

  const ret = asset.ret - (input.debt ? DEBT_DRAG : 0)
  const baseG = WAGE_BASE + job.wageAdj + tenure.bump
  const sideMul = job.sideMul * (input.asset === 'side' ? 1.3 : 1)

  const series: YearPoint[] = [
    {
      year: BASE_YEAR,
      income: income0,
      side: 0,
      total: income0,
      netWorth: netWorth0,
      realNetWorth: netWorth0,
      realTotal: income0,
      shock: 0,
      diffusion: diffusion(BASE_YEAR),
    },
  ]

  let netWorth = netWorth0
  let prevIncome = income0

  for (let year = BASE_YEAR + 1; year <= END_YEAR; year += 1) {
    const step = year - BASE_YEAR
    const shock = job.displace * (score.pressure / 100) * (diffusion(year) - diffusion(year - 1))
    let income: number
    let side = 0
    let annualSave: number

    if (id === 'A') {
      income = prevIncome * (1 + baseG - SHOCK_TO_WAGE * shock)
      annualSave = 12 * save0 * (income / income0)
    } else if (id === 'B') {
      income = prevIncome * (1 + baseG + 0.01 - SHOCK_TO_WAGE * 0.4 * shock)
      side = SIDE_B[step - 1] * sideMul
      const cost = step === 1 ? 120 : 60
      annualSave = 12 * save0 * (income / income0) + 12 * 0.7 * side - cost
    } else {
      if (step === 1) {
        income = income0 * 0.95
        annualSave = 9 * (save0 * 0.95) - 3 * (income0 - save0) - 300
      } else {
        income = prevIncome * (1 + baseG + 0.03 - SHOCK_TO_WAGE * 0.2 * shock)
        side = SIDE_C[step - 1] * sideMul
        annualSave = 12 * save0 * (income / income0) + 12 * 0.7 * side - 36
      }
    }

    netWorth = netWorth * (1 + ret) + annualSave * (1 + ret / 2)
    const price = priceLevel(year)

    series.push({
      year,
      income,
      side,
      total: income + side,
      netWorth,
      realNetWorth: netWorth / price,
      realTotal: (income + side) / price,
      shock: shock * 100,
      diffusion: diffusion(year),
    })
    prevIncome = income
  }

  const at2030 = series[series.length - 1]

  return {
    id,
    name: meta.name,
    short: meta.short,
    tagline: meta.tagline,
    desc: meta.desc,
    color: meta.color,
    series,
    at2030,
    vsA: 0,
  }
}

export function simulate(input: Inputs): Simulation {
  const income = estimatedIncome(input)
  const netWorth0 =
    input.netWorth === null || !Number.isFinite(input.netWorth)
      ? estimatedNetWorth(income)
      : input.netWorth
  const score = scoreOf({ ...input, income })

  const scenarios = {
    A: buildScenario('A', input, income, netWorth0, input.save, score),
    B: buildScenario('B', input, income, netWorth0, input.save, score),
    C: buildScenario('C', input, income, netWorth0, input.save, score),
  }

  const baseNW = scenarios.A.at2030.netWorth
  scenarios.B.vsA = scenarios.B.at2030.netWorth - baseNW
  scenarios.C.vsA = scenarios.C.at2030.netWorth - baseNW

  return {
    input: { ...input, income },
    income,
    score,
    scenarios,
    leverageGap: scenarios.B.vsA,
    switchGain: scenarios.C.at2030.total - scenarios.A.at2030.total,
    actions: actionsFor({ ...input, income }),
  }
}
