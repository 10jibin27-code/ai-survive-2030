import { describe, expect, it } from 'vitest'
import { inputsFromSearch, inputsToQuery, presetInputs, shareText, shareUrl, DEFAULT_INPUTS } from './share'
import { simulate } from './engine'
import type { Inputs } from './types'

const INPUT: Inputs = {
  job: 'fin',
  tenure: 't3',
  repeat: 70,
  income: 450,
  save: 150,
  netWorth: 8000,
  asset: 'etf',
  debt: true,
}

describe('공유 링크', () => {
  it('입력값을 쿼리로 만들고 그대로 복원한다', () => {
    const query = inputsToQuery(INPUT)
    expect(inputsFromSearch(query)).toEqual(INPUT)
  })

  it('소득·순자산을 비우면 null로 복원된다', () => {
    const restored = inputsFromSearch(inputsToQuery({ ...INPUT, income: 0, netWorth: null }))
    expect(restored.income).toBe(0)
    expect(restored.netWorth).toBeNull()
  })

  it('이상한 값은 기본값으로 되돌린다', () => {
    const restored = inputsFromSearch('j=hacker&t=zz&r=9999&s=-40&a=doge&d=maybe&i=abc&w=x')
    expect(restored.job).toBe(DEFAULT_INPUTS.job)
    expect(restored.tenure).toBe(DEFAULT_INPUTS.tenure)
    expect(restored.asset).toBe(DEFAULT_INPUTS.asset)
    expect(restored.repeat).toBe(100)
    expect(restored.save).toBe(0)
    expect(restored.debt).toBe(false)
    expect(restored.netWorth).toBeNull()
  })

  it('빈 검색어는 기본 입력이 된다', () => {
    expect(inputsFromSearch('')).toEqual({ ...DEFAULT_INPUTS })
  })

  it('프리셋은 모두 유효한 입력으로 변환된다', () => {
    for (const id of ['marketer3', 'dev7', 'owner10', 'designer5']) {
      const preset = presetInputs(id)
      expect(preset).not.toBeNull()
      expect(preset!.income).toBe(0)
      expect(preset!.netWorth).toBeNull()
    }
    expect(presetInputs('nope')).toBeNull()
  })
})

describe('공유 문구', () => {
  const sim = simulate(INPUT)

  it('등급과 공유 링크가 문구에 들어간다', () => {
    for (let index = 0; index < 5; index += 1) {
      const text = shareText(sim, index)
      expect(text).toContain('https://survive.trendtopichub.com/result?')
      expect(text.length).toBeGreaterThan(30)
    }
    expect(shareText(sim, 0)).toContain(String(sim.score.pressure))
    expect(shareText(sim, 0)).toContain(sim.score.grade)
  })

  it('공유 URL은 결과 페이지를 가리킨다', () => {
    const url = shareUrl(INPUT)
    expect(url.startsWith('https://survive.trendtopichub.com/result?j=fin')).toBe(true)
  })
})
