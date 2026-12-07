import { ASSETS, JOBS, PRESETS, SITE_URL, TENURES } from './constants'
import { formatMan, shortMan } from './format'
import type { AssetId, Inputs, JobId, Simulation, TenureId } from './types'
import { SHARE_HOOKS } from './copy'

const JOB_IDS = Object.keys(JOBS) as JobId[]
const TENURE_IDS = Object.keys(TENURES) as TenureId[]
const ASSET_IDS = Object.keys(ASSETS) as AssetId[]

export const DEFAULT_INPUTS: Inputs = {
  job: 'mkt',
  tenure: 't2',
  repeat: 55,
  income: 0,
  save: 70,
  netWorth: null,
  asset: 'cash',
  debt: false,
}

export function presetInputs(id: string): Inputs | null {
  const preset = PRESETS.find((item) => item.id === id)
  if (!preset) return null
  return { ...preset.input, income: 0, netWorth: null }
}

export function inputsToQuery(input: Inputs): string {
  const params = new URLSearchParams()
  params.set('j', input.job)
  params.set('t', input.tenure)
  params.set('r', String(Math.round(input.repeat)))
  params.set('s', String(Math.round(input.save)))
  params.set('a', input.asset)
  params.set('d', input.debt ? '1' : '0')
  if (input.income > 0) params.set('i', String(Math.round(input.income)))
  if (input.netWorth !== null) params.set('w', String(Math.round(input.netWorth)))
  return params.toString()
}

function readNumber(
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = params.get(key)
  if (raw === null || raw.trim() === '') return fallback
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

/** 공유 링크 값을 복원한다. 이상한 값은 기본값으로. */
export function inputsFromSearch(search: string): Inputs {
  const params = new URLSearchParams(search)
  const job = params.get('j')
  const tenure = params.get('t')
  const asset = params.get('a')
  const netWorthRaw = params.get('w')
  return {
    job: JOB_IDS.includes(job as JobId) ? (job as JobId) : DEFAULT_INPUTS.job,
    tenure: TENURE_IDS.includes(tenure as TenureId) ? (tenure as TenureId) : DEFAULT_INPUTS.tenure,
    repeat: Math.round(readNumber(params, 'r', DEFAULT_INPUTS.repeat, 0, 100)),
    income: Math.round(readNumber(params, 'i', 0, 0, 3000)),
    save: Math.round(readNumber(params, 's', DEFAULT_INPUTS.save, 0, 2000)),
    netWorth:
      netWorthRaw === null || netWorthRaw.trim() === '' || !Number.isFinite(Number(netWorthRaw))
        ? null
        : Math.round(Math.min(500000, Math.max(-200000, Number(netWorthRaw)))),
    asset: ASSET_IDS.includes(asset as AssetId) ? (asset as AssetId) : DEFAULT_INPUTS.asset,
    debt: params.get('d') === '1',
  }
}

export function hasInputParams(search: string): boolean {
  return new URLSearchParams(search).has('j')
}

export function resultUrl(input: Inputs): string {
  return `/result?${inputsToQuery(input)}`
}

export function shareUrl(input: Inputs): string {
  return `${SITE_URL}${resultUrl(input)}`
}

export function shareText(sim: Simulation, index = 0): string {
  const b = sim.scenarios.B.at2030.netWorth - sim.scenarios.A.at2030.netWorth
  const c = sim.scenarios.C.at2030.total - sim.scenarios.A.at2030.total
  const values: Record<string, string> = {
    pressure: String(sim.score.pressure),
    grade: sim.score.grade,
    badge: `${sim.score.grade}등급`,
    job: JOBS[sim.input.job].label,
    tenure: TENURES[sim.input.tenure].short,
    shift: JOBS[sim.input.job].shift,
    gap: `${shortMan(b)}`,
    gain: `${formatMan(c)}`,
    url: shareUrl(sim.input),
  }
  const hook = SHARE_HOOKS[index % SHARE_HOOKS.length]
  return hook(values)
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 폴백 */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}
