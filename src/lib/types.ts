export type JobId = 'dev' | 'mkt' | 'design' | 'fin' | 'sales' | 'field' | 'edu' | 'self'
export type TenureId = 't1' | 't2' | 't3' | 't4'
export type AssetId = 'cash' | 'etf' | 'estate' | 'side'
export type ScenarioId = 'A' | 'B' | 'C'
export type Grade = 'S' | 'A' | 'B' | 'C' | 'D'

export interface Inputs {
  job: JobId
  tenure: TenureId
  /** 반복·정형 업무 비중 0~100 */
  repeat: number
  /** 월 실수령 (만원). 0이면 직군·연차 추정값 */
  income: number
  /** 월 저축·투자액 (만원) */
  save: number
  /** 현재 순자산 (만원, 부채 차감). 음수 가능. null이면 추정 */
  netWorth: number | null
  asset: AssetId
  debt: boolean
}

export interface YearPoint {
  year: number
  /** 월 본업 소득 (만원) */
  income: number
  /** 월 부가수입 (만원) */
  side: number
  /** 월 합산 소득 (만원) */
  total: number
  /** 명목 순자산 (만원) */
  netWorth: number
  /** 2026년 화폐가치 실질 순자산 (만원) */
  realNetWorth: number
  /** 그해 실질 월소득 (만원) */
  realTotal: number
  /** 그해 AI 대체 충격 (%p) */
  shock: number
  /** AI 확산도 0~1 */
  diffusion: number
}

export interface ScenarioResult {
  id: ScenarioId
  name: string
  short: string
  tagline: string
  desc: string
  color: string
  series: YearPoint[]
  at2030: YearPoint
  /** A 대비 2030 명목 순자산 차이 (만원) */
  vsA: number
}

export interface Reason {
  sign: '+' | '−'
  label: string
  detail: string
  /** 생존지수 기여 (점) */
  weight: number
}

export interface ScoreResult {
  /** AI 대체 압력 지수 0~100 (높을수록 위험) */
  pressure: number
  /** 방어력 점수 0~100 */
  defense: number
  /** 생존지수 0~100 */
  survival: number
  grade: Grade
  gradeLine: string
  /** 2030년 이 직무 업무 중 AI로 넘어가는 비율 0~1 */
  replaceRate: number
  /** 실효 반복비중 0~1 */
  rEff: number
  jobDef: number
  assetDef: number
  saveRate: number
  reasons: Reason[]
}

export interface ActionItem {
  title: string
  detail: string
}

export interface ActionStage {
  id: 'd30' | 'd90' | 'd365'
  label: string
  period: string
  headline: string
  defenseGain: number
  items: ActionItem[]
}

export interface Simulation {
  input: Inputs
  income: number
  score: ScoreResult
  scenarios: Record<ScenarioId, ScenarioResult>
  /** B − A 2030 순자산 (만원) */
  leverageGap: number
  /** C − A 2030 순소득 (만원) */
  switchGain: number
  actions: ActionStage[]
}
