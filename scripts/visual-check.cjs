const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const PORT = 4181
const BASE = `http://127.0.0.1:${PORT}`
const OUT = path.resolve(__dirname, '../screenshots')
fs.mkdirSync(OUT, { recursive: true })

const NODE_BIN = '/workspace/.tools/node-v22.14.0-linux-x64/bin'
const CHROME =
  '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitForServer(url, timeout = 30000) {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await sleep(400)
  }
  throw new Error('preview server did not start')
}

function pngSize(file) {
  const buf = fs.readFileSync(file)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

async function runFlow(browser, label, viewport, isMobile) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: 'ko-KR',
    isMobile,
    hasTouch: isMobile,
    acceptDownloads: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 300))
  })
  page.on('pageerror', (error) => errors.push(`PAGEERROR ${error.message.slice(0, 300)}`))

  const shot = async (name) => page.screenshot({ path: `${OUT}/${label}-${name}.png` })

  // 1. 홈
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await sleep(400)
  await shot('01-home')
  await page.screenshot({ path: `${OUT}/${label}-01b-home-full.png`, fullPage: true })

  const homeOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  // 2. 프리셋 → 결과
  await page.getByRole('link', { name: /7년차 개발자/ }).first().click()
  await page.waitForURL(/\/result/)
  await page.waitForTimeout(1600)
  await shot('02-result-top')

  const gradeText = await page.locator('main').innerText()
  const hasGradeB = /생존 등급[\s\S]{0,20}B/.test(gradeText) || gradeText.includes('반반 승부')

  // 3. 시나리오 차트
  const chart = page.getByText('버틸까, 올라탈까, 갈아탈까')
  await chart.scrollIntoViewIfNeeded()
  await sleep(500)
  await shot('03-result-chart')

  const chartBox = await page.locator('svg[role="img"]').boundingBox()
  if (chartBox) {
    await page.mouse.move(chartBox.x + chartBox.width * 0.55, chartBox.y + chartBox.height * 0.5)
    await sleep(400)
  }
  await shot('03b-result-chart-hover')

  await page.getByRole('button', { name: '월소득', exact: true }).click()
  await sleep(500)
  await shot('04-result-chart-income')

  // 실질 토글
  await page.getByRole('button', { name: /^(명목|실질)/ }).first().click()
  await sleep(400)
  await shot('05-result-chart-real')

  // 4. 액션 플랜 + 체크 반응
  const actions = page.getByText('30일 · 90일 · 1년 체크리스트')
  await actions.scrollIntoViewIfNeeded()
  await sleep(400)
  await shot('06-result-actions')
  const firstCheck = page.locator('button[aria-pressed="false"]', { hasText: '업무 20개' }).first()
  if (await firstCheck.count()) {
    await firstCheck.click()
    await sleep(500)
  }
  await shot('07-result-actions-checked')

  // 5. 공유 카드
  const share = page.getByText('내 등급 카드 저장하고 자랑하기')
  await share.scrollIntoViewIfNeeded()
  await sleep(900)
  await shot('08-result-share')

  const d1 = page.waitForEvent('download', { timeout: 25000 })
  await page.getByRole('button', { name: /9:16 카드 저장/ }).click()
  const cardStory = `${OUT}/${label}-09-card-story.png`
  await (await d1).saveAs(cardStory)

  const d2 = page.waitForEvent('download', { timeout: 25000 })
  await page.getByRole('button', { name: /1:1 카드 저장/ }).click()
  const cardSquare = `${OUT}/${label}-10-card-square.png`
  await (await d2).saveAs(cardSquare)

  // 6. 전체 페이지
  await page.screenshot({ path: `${OUT}/${label}-11-result-full.png`, fullPage: true })

  const resultOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  // 7. 진단 페이지
  // 6b. 공유 링크 직접 열기
  await page.goto(
    `${BASE}/result?j=fin&t=t3&r=70&s=150&a=etf&d=0&i=450&w=8000`,
    { waitUntil: 'networkidle' },
  )
  await page.waitForTimeout(1400)
  await shot('11b-result-shared-link')
  const sharedText = await page.locator('main').innerText()
  const sharedOk = sharedText.includes('회계/재무/법무') && sharedText.includes('8~12년차')

  await page.goto(`${BASE}/start?a=1`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  await shot('12-start')

  await page.getByRole('button', { name: '마케팅/콘텐츠' }).click()
  await page.getByRole('button', { name: '1~3년차' }).click()
  await page.getByRole('button', { name: '대부분' }).click()
  await page.getByRole('button', { name: '70만' }).click()
  await page.getByRole('button', { name: '현금·예금 위주' }).click()
  await sleep(400)
  await shot('13-start-filled')

  await page.getByRole('button', { name: '결과 보기' }).click()
  await page.waitForURL(/\/result/)
  await page.waitForTimeout(1200)
  await shot('14-result-junior-mkt')

  const startOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  // 8. 정보 페이지
  await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' })
  await shot('15-about')
  await page.goto(`${BASE}/privacy`, { waitUntil: 'networkidle' })
  await shot('16-privacy')
  await page.goto(`${BASE}/terms`, { waitUntil: 'networkidle' })
  await shot('17-terms')
  await page.goto(`${BASE}/nope`, { waitUntil: 'networkidle' })
  await shot('18-404')

  await context.close()
  return {
    errors,
    hasGradeB,
    sharedOk,
    overflow: { home: homeOverflow, result: resultOverflow, start: startOverflow },
    cards: { story: pngSize(cardStory), square: pngSize(cardSquare) },
  }
}

;(async () => {
  const server = spawn(
    `${NODE_BIN}/npm`,
    ['run', 'preview', '--', '--port', String(PORT), '--host', '127.0.0.1'],
    {
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, PATH: `${NODE_BIN}:${process.env.PATH}` },
      stdio: 'ignore',
    },
  )

  const report = {}
  try {
    await waitForServer(`${BASE}/`)
    const browser = await chromium.launch({
      executablePath: CHROME,
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--hide-scrollbars',
        '--force-color-profile=srgb',
      ],
    })

    report.desktop = await runFlow(browser, 'desktop', { width: 1440, height: 900 }, false)
    report.mobile = await runFlow(browser, 'mobile', { width: 375, height: 812 }, true)

    await browser.close()
    console.log(JSON.stringify(report, null, 2))
  } finally {
    server.kill('SIGTERM')
  }
})().catch((error) => {
  console.error('CHECK FAILED', error)
  process.exit(1)
})
