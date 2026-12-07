# AI 생존각 (ai-survive-2030)

> 2030년 내 직무·자산 생존 시뮬레이터 — `survive.trendtopichub.com`
> React 19 + TypeScript + Vite + Tailwind v4, 서버·유료 API 0원 (모든 계산은 클라이언트)

## 무엇을 하나

직무군·연차·업무 비중(반복/판단)·저축·자산 성향·부채 6개만 고르면

1. **AI 대체 압력 지수(0~100)** 와 **방어력 점수(0~100)**, **생존 등급 S~D**
2. **근거 3가지** + 직무별 **대체되는 업무 3 / 살아남는 업무 3**
3. **2026→2030 자산·월소득 3시나리오** (현상 유지 / AI 스킬업+부업 / 직무 전환+자동화)
4. **30일·90일·1년 생존 액션 체크리스트** (체크할수록 방어력·등급이 실시간 상승)
5. **9:16 · 1:1 결과 카드 PNG** + 공유 문구 5종

## 계산 모델 (클로드 프로 기획·검산 v1)

기획·계수·카피·바이럴 포인트는 `claude.ai` Claude Pro 세션에서 설계·검산했습니다.
세션: https://claude.ai/chat/e5346866-3a38-476c-8cc9-9f67b7d60cf1

```
R_eff      = 0.4 × 직군 기본 반복비중 + 0.6 × (입력 반복%)
pressure   = round(100 × clamp((0.45×exposure + 0.35×R_eff + 0.20×clamp(displace/0.4)) × 연차위험))
jobDef     = 0.6×(1−R_eff) + 0.4×clamp((augment−1)/0.4)
assetDef   = clamp(0.6×clamp(저축률/0.4) + 0.4×자산점수 − (부채 ? 0.10 : 0))
defense    = round(100 × clamp(0.45×jobDef + 0.20×연차점수 + 0.35×assetDef))
survival   = round(0.6×defense + 0.4×(100−pressure))   → S 75 / A 62 / B 48 / C 35 / D
```

시나리오(연 단위 2027~2030):

```
AI 확산 a(y) = logistic(k=0.9, 중심 2028) / logistic(2030)
shock(y)     = displace × (pressure/100) × (a(y) − a(y−1))
baseG        = 3.0% + 직군 wageAdj + 연차 bump
NW(y)        = NW(y−1)×(1+ret) + 연저축(y)×(1+ret/2)   // ret = 자산수익률 − 부채 1%p
실질값       = 명목값 / 1.02^(y−2026)
```

| 시나리오 | 본업 성장 | 부가수입 | 비용·공백 |
|---|---|---|---|
| A 현상 유지 | baseG − 0.8×shock | 0 | — |
| B 스킬업+부업 | baseG + 1.0%p − 0.8×0.4×shock | 15→70만 × sideMul | 120만(첫해) → 60만/년 |
| C 전환+자동화 | 2027년 −5% 재시작, 이후 baseG + 3.0%p − 0.8×0.2×shock | 0→30→80→130만 × sideMul | 공백 3개월 + 300만, 이후 36만/년 |

검산: 30세·7년차 개발자(실수령 400·저축 100·순자산 5,000·ETF·무부채·반복 50%) →
압력 68 · 방어 65 · 생존 52(B) / 2030 순자산 A 1억 2,000만 · B 1억 4,171만 · C 1억 2,901만,
2030 월소득 A 434.5 · B 579.8 · C 644.8. 테스트가 이 값을 그대로 검증합니다.

자산 수익률: 예금 2.8% · 주식/ETF 6.0% · 부동산 3.5% · 부업 병행 4.5% · 부채 −1.0%p

## 명령

```bash
npm install
npm run dev        # 개발
npm run build      # tsc -b && vite build
npm test           # vitest (엔진·공유 25개)
npm run preview -- --port 4181
node scripts/visual-check.cjs   # 실브라우저 검수(데스크톱 1440×900 · 모바일 375×812)
node scripts/og-shot.cjs        # public/og-cover.png 재생성 (public/_og.html 필요)
```

검수 스크립트는 Chromium(playwright-core)을 쓰며, 이 환경에서는 다음 라이브러리 경로가 필요합니다.

```bash
export LD_LIBRARY_PATH=/workspace/.tools/chromium/sysroot_extract/usr/lib/x86_64-linux-gnu:/workspace/.tools/chromium/xdbus/x/usr/lib/x86_64-linux-gnu
```

## 배포 준비 (승인 후)

- Vercel Hobby: `npm run build` → `dist`, `vercel.json` SPA rewrite 포함
- 가비아 DNS: `survive` CNAME → Vercel
- 배포 후: GSC·네이버 서치어드바이저 소유확인 메타/HTML 파일 추가, 사이트맵 제출,
  AdSense 슬롯(`ca-pub-2988340683154911`, `data-ad-slot="1577792542"` 재사용) 확인

## 구조

```
src/lib/engine.ts      점수·시나리오 계산 (순수 함수)
src/lib/constants.ts   직군 8 · 연차 4 · 자산 4 · 등급 컷 · 프리셋
src/lib/actions.ts     30/90/365 액션 (공통 3 + 직무 1)
src/lib/card.ts        9:16 · 1:1 PNG 카드 렌더
src/pages/             Home · Start · Result · About · Privacy · Terms
src/components/        Layout · ScenarioChart(SVG) · AdSlot · ui
```

## 고지

공개 통계(한국은행·OECD·WEF·맥킨지·고용노동부·Stanford)를 웹앱용으로 단순화한 모델이며
채용·재무·투자·법률 조언이 아닙니다. 입력값은 서버로 전송되지 않습니다.
