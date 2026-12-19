# CLAUDE.md

이 문서는 Claude Code(터미널)와 클라우드 스레드가 이 저장소에서 작업할 때 따르는 규칙입니다.

> 공개 저장소다. 비밀값·내부 계정·수익 정보·비공개 저장소 이름을 커밋하지 않는다.

## 0. 프로젝트
- 이름: AI 생존각 (`ai-survive-2030`)
- 한 줄 소개: 직무군·연차·업무 비중·저축·자산·부채 6개 입력으로 AI 대체 압력·방어력·생존 등급과 2026→2030 자산 3시나리오를 보여 주는 웹앱
- 형태: 웹앱 (정적 프론트엔드, 서버·유료 API 0원)
- 도메인: `https://survive.trendtopichub.com/`
- 스택: React 19 + TypeScript 5.9 + Vite 7 + Tailwind CSS 4 + react-router-dom 7 + vitest 3
- 배포: Vercel (`vercel.json`: SPA rewrite + 폰트 캐시 헤더)

## 1. 명령 (이것만 쓴다)
```bash
npm ci
npm run dev           # vite (127.0.0.1)
npm run build         # tsc -b && vite build
npm test              # vitest run (엔진·공유)
npm run preview -- --port 4181
node scripts/visual-check.cjs   # 실브라우저 검수 (1440×900 · 375×812)
node scripts/og-shot.cjs        # public/og-cover.png 재생성
```
- 커밋 전 필수: `npm run build` → `npm test`. 하나라도 실패하면 **커밋하지 않는다**.
- 배포: main 푸시 → Vercel 자동 배포.

## 2. 승인 경계 (위반 시 작업 중단)
스스로 해도 되는 것: 파일 읽기, 코드 수정, 로컬 빌드·테스트, 브랜치 생성, 커밋.
**먼저 물어야 하는 것**:
1. `main` 머지·푸시, 태그 푸시, `git push --force`
2. Vercel 프로덕션 배포·도메인/CNAME/DNS 변경
3. 유료 API·결제·외부 스크립트 추가
4. 파일 삭제, `ads.txt`·`robots.txt`·`sitemap.xml`·`vercel.json` 수정
5. 비밀키·토큰이 필요한 단계
- 비밀값은 절대 커밋하지 않는다. `dist/`·`node_modules/` 커밋 금지.

## 3. 작업 절차
1. 관련 파일을 먼저 읽고 현재 동작을 한 줄로 요약한다.
2. 계획을 **3줄 이내**로 먼저 쓰고(무엇을·왜·영향 범위), 그다음 코드를 고친다.
3. 변경은 **최소 diff**. 요청 밖 리팩터링·포맷팅·의존성 업그레이드를 섞지 않는다.
4. 빌드·테스트를 실제로 돌리고 출력을 그대로 붙인다. 못 돌렸으면 "못 돌림"이라고 쓴다.
5. 1커밋 = 1목적. 메시지는 `feat|fix|chore|refactor|docs(scope): 한국어 요약`.

## 4. 계산 모델 규칙 (중요)
- 공식·계수는 `src/lib/engine.ts`의 순수 함수에만 둔다. 컴포넌트에 계산식을 넣지 않는다.
- README의 계산 모델(압력·방어·생존·시나리오·실질값)과 `src/lib/engine.ts`, `src/lib/engine.test.ts`의 검증값은 **한 세트**다.
  계수·공식을 바꾸면 README 표와 테스트 기대값을 같은 커밋에서 갱신하고, 변경 이유를 커밋 메시지에 적는다.
- 검산 기준값(30세·7년차 개발자 예시): 압력 68 · 방어 65 · 생존 52(B) / 2030 순자산 A 1억 2,000만 · B 1억 4,171만 · C 1억 2,901만.
- 직군·연차·자산 프리셋과 등급 컷은 `src/lib/constants.ts`, 30/90/365 액션은 `src/lib/actions.ts`.

## 5. 코드 규칙
- TypeScript `strict`. `any`·`@ts-ignore` 금지(불가피하면 `unknown` + 타입 가드).
- 스타일은 Tailwind 4 유틸만. 인라인 `style`·임의 색상값 남발 금지. 다크 배경 기본.
- 문구는 한국어, 버튼은 동사형("내 생존각 보기"). 모바일 360px 가로 스크롤 0, 터치 타깃 44px 이상.
- 결과 카드 PNG(9:16 1080×1920, 1:1 1080×1080)는 `src/lib/card.ts`에서 `document.fonts.ready` 뒤 Canvas로 렌더한다.
- 문구에 확정 수익·보장·투자 조언 표현 금지. "추정·참고용" 고지를 유지하고, 입력값을 서버로 보내지 않는다.

## 6. AdSense·개인정보 (필수)
- `public/ads.txt`(pub-2988340683154911)를 지우거나 도메인을 바꾸지 않는다.
- AdSense 로더는 실서비스 도메인(`*.trendtopichub.com`)에서만 동적으로 로드한다(프리뷰 가드).
- 광고 슬롯 ID는 `src/lib/constants.ts`의 `ADSENSE_SLOT`(`5711512048`) 한 곳에서만 읽는다. 컴포넌트에 하드코딩 금지.
- 개인정보처리방침 `/privacy`(`src/pages/Privacy.tsx`), 약관 `/terms`(`src/pages/Terms.tsx`), `/about` 푸터 링크 유지.
- 광고가 선택지·버튼을 가리지 않게 모바일에서 확인한다. 실제 광고 ID로 자체 클릭 금지.

## 7. 배포·검증 점검 (푸시 후)
| # | 항목 | 확인 |
|---|---|---|
| 1 | 빌드 | `tsc -b && vite build` 통과, 경고 0 |
| 2 | 테스트 | `vitest run` 전부 통과 |
| 3 | 도메인 | `https://survive.trendtopichub.com/` HTTP 200, 콘솔 에러 0 |
| 4 | 광고·방침 | `/ads.txt` 200, `/privacy`·`/about`·`/terms`·404 폴백 정상 |
| 5 | 플로우 | 6개 입력 → 결과 → 시나리오 차트 → 카드 PNG 저장 |
| 6 | 모바일 | 390px 가로 스크롤 0, 세로 화면에서 차트·표 읽힘 |

## 8. 커밋·PR
```bash
npm run build && npm test
git add -A && git commit -m "fix(engine): 변경 요약"
git push origin <branch>
```
- PR 본문: ①무엇을 ②왜 ③검증(명령 출력) ④사용자 영향 ⑤롤백 방법.

## 9. 응답 형식
1. 결론 1줄
2. 변경 파일 목록(경로 + 한 줄 설명)
3. 실행한 명령과 결과 요약(실패는 그대로)
4. 다음에 운영자가 할 일(있다면 번호로)
5. 승인이 필요한 항목이 있으면 맨 끝에 `승인 필요: …` 한 줄

## 10. 하지 말 것
- 요청 없는 의존성 추가·메이저 업그레이드
- 승인 없는 프로덕션 배포·결제 연동·광고 슬롯 변경
- 확인 없이 "배포 완료"라고 쓰기
- 사용자 데이터·키를 로그에 출력
- 광고 클릭 유도 문구, 실제 광고 ID로 자체 테스트

---

<!-- 초안 생성 2026-12-20 · documents/coding-setup/CLAUDE_AGENTS_PATCH_PLAN.md · 승인 후 커밋 -->
