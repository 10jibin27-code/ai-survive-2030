import { describe, expect, it } from 'vitest'
import { diffusion, gradeOf, scoreOf, simulate } from './engine'
import type { Inputs } from './types'

const DEV: Inputs = {
  job: 'dev',
  tenure: 't2',
  repeat: 50,
  income: 400,
  save: 100,
  netWorth: 5000,
  asset: 'etf',
  debt: false,
}

describe('AI 확산 곡선', () => {
  it('2030년이 1.0이고 2026~2030 값이 기획 문서와 같다', () => {
    expect(diffusion(2026)).toBeCloseTo(0.165, 2)
    expect(diffusion(2027)).toBeCloseTo(0.337, 2)
    expect(diffusion(2028)).toBeCloseTo(0.583, 2)
    expect(diffusion(2029)).toBeCloseTo(0.828, 2)
    expect(diffusion(2030)).toBeCloseTo(1.0, 5)
  })
})

describe('점수 계산 (클로드 프로 검산값 재현)', () => {
  it('30세 7년차 개발자: 압력 68 · 방어 65 · 생존 52 = B', () => {
    const score = scoreOf(DEV)
    expect(score.pressure).toBe(68)
    expect(score.defense).toBe(65)
    expect(score.survival).toBe(52)
    expect(score.grade).toBe('B')
  })

  it('실효 반복비중은 직무 기본값 40% + 입력 60%로 섞인다', () => {
    const score = scoreOf(DEV)
    expect(score.rEff).toBeCloseTo(0.4 * 0.45 + 0.6 * 0.5, 5)
  })

  it('반복 업무가 많을수록 압력이 오르고 방어력이 내린다', () => {
    const low = scoreOf({ ...DEV, repeat: 10 })
    const high = scoreOf({ ...DEV, repeat: 90 })
    expect(high.pressure).toBeGreaterThan(low.pressure)
    expect(high.defense).toBeLessThan(low.defense)
  })

  it('저축이 많고 자산 성향이 분산될수록 방어력이 오른다', () => {
    const poor = scoreOf({ ...DEV, save: 10, asset: 'cash', debt: true })
    const rich = scoreOf({ ...DEV, save: 160, asset: 'side', debt: false })
    expect(rich.defense).toBeGreaterThan(poor.defense)
    expect(rich.assetDef).toBeGreaterThan(poor.assetDef)
  })

  it('신입은 같은 조건의 4~7년차보다 압력이 높다', () => {
    const junior = scoreOf({ ...DEV, tenure: 't1' })
    expect(junior.pressure).toBeGreaterThan(scoreOf(DEV).pressure)
  })

  it('점수는 0~100을 벗어나지 않는다', () => {
    const rows: Inputs[] = [
      { ...DEV, repeat: 0, save: 0, netWorth: -5000, debt: true, asset: 'cash' },
      { ...DEV, repeat: 100, save: 1000, netWorth: 100000, asset: 'side' },
    ]
    for (const row of rows) {
      const score = scoreOf(row)
      for (const value of [score.pressure, score.defense, score.survival]) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      }
    }
  })

  it('등급 컷오프가 문서와 같다', () => {
    expect(gradeOf(75)).toBe('S')
    expect(gradeOf(74)).toBe('A')
    expect(gradeOf(62)).toBe('A')
    expect(gradeOf(61)).toBe('B')
    expect(gradeOf(48)).toBe('B')
    expect(gradeOf(47)).toBe('C')
    expect(gradeOf(35)).toBe('C')
    expect(gradeOf(34)).toBe('D')
  })

  it('근거는 항상 3개다', () => {
    expect(scoreOf(DEV).reasons).toHaveLength(3)
    for (const reason of scoreOf(DEV).reasons) {
      expect(reason.label.length).toBeGreaterThan(3)
      expect(['+', '−']).toContain(reason.sign)
    }
  })
})

describe('2026→2030 시나리오 (클로드 프로 검산값 재현)', () => {
  const sim = simulate(DEV)

  it('2027년 A: 소득 410.8 · 순자산 6,569', () => {
    const p = sim.scenarios.A.series[1]
    expect(p.year).toBe(2027)
    expect(p.income).toBeCloseTo(410.8, 0)
    expect(p.netWorth).toBeCloseTo(6569, -1)
  })

  it('2030년 A: 소득 434.5 · 순자산 12,000 · 실질 11,086', () => {
    const p = sim.scenarios.A.at2030
    expect(p.income).toBeCloseTo(434.5, 0)
    expect(p.netWorth).toBeCloseTo(12000, -1)
    expect(p.realNetWorth).toBeCloseTo(11086, -1)
  })

  it('2030년 B: 월소득 579.8 · 순자산 14,171', () => {
    const p = sim.scenarios.B.at2030
    expect(p.total).toBeCloseTo(579.8, 0)
    expect(p.netWorth).toBeCloseTo(14171, -1)
  })

  it('2030년 C: 월소득 644.8 · 순자산 12,901 (2027년 J커브)', () => {
    const p = sim.scenarios.C.at2030
    expect(p.total).toBeCloseTo(644.8, 0)
    expect(p.netWorth).toBeCloseTo(12901, -1)
    expect(sim.scenarios.C.series[1].netWorth).toBeLessThan(5000)
  })

  it('B가 자산 1등, C가 2030 소득 1등이다', () => {
    expect(sim.scenarios.B.at2030.netWorth).toBeGreaterThan(sim.scenarios.C.at2030.netWorth)
    expect(sim.scenarios.C.at2030.total).toBeGreaterThan(sim.scenarios.B.at2030.total)
  })

  it('모든 시나리오는 2026~2030 5개 연도를 가진다', () => {
    for (const key of ['A', 'B', 'C'] as const) {
      const series = sim.scenarios[key].series
      expect(series.map((p) => p.year)).toEqual([2026, 2027, 2028, 2029, 2030])
    }
  })

  it('부채가 있으면 순자산이 더 낮다', () => {
    const withDebt = simulate({ ...DEV, debt: true })
    expect(withDebt.scenarios.A.at2030.netWorth).toBeLessThan(sim.scenarios.A.at2030.netWorth)
  })

  it('소득·순자산 미입력 시 직군·연차로 추정한다', () => {
    const guessed = simulate({ ...DEV, income: 0, netWorth: null })
    expect(guessed.income).toBe(385)
    expect(guessed.scenarios.A.series[0].netWorth).toBeCloseTo(guessed.income * 12 * 1.2, 0)
  })

  it('액션 플랜은 3단계 × 4개(공통 3 + 직무 1)이고 직무 항목이 포함된다', () => {
    expect(sim.actions).toHaveLength(3)
    for (const stage of sim.actions) {
      expect(stage.items).toHaveLength(4)
      expect(stage.defenseGain).toBeGreaterThan(0)
    }
    expect(sim.actions[0].items[3].title).toContain('AI 코딩 에이전트')
  })
})
