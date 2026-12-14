import type { AssetId, Grade, JobId, ScenarioId, TenureId } from './types'

export const SITE_URL = 'https://survive.trendtopichub.com'
export const SITE_NAME = 'AI 생존각'
export const SITE_TAGLINE = '2030 내 직무·자산 생존 시뮬레이터'
export const CONTACT_EMAIL = '10jibin27@gmail.com'
export const BASE_YEAR = 2026
export const END_YEAR = 2030
/** 애드센스 광고 단위 `survive-feed` (2026-12-15 생성). */
export const ADSENSE_SLOT = '5711512048'

/** 물가상승률 (한국은행 물가안정목표 2%) */
export const INFLATION = 0.02
/** 명목임금 기본 상승률 (고용부 사업체노동력조사 2025 상반기 3.5%·2.9%, 2026 2분기 2.1%의 중간값) */
export const WAGE_BASE = 0.03
/** 부채 보유 시 수익률에서 깎는 값 (대출이자·원금 상환 부담) */
export const DEBT_DRAG = 0.01
/** AI 확산 로지스틱: k=0.9, 중심 2028, 2030=1.0 정규화 */
export const DIFFUSION_K = 0.9
export const DIFFUSION_CENTER = 2028
/** 대체 충격이 임금에 반영되는 비율 (조정은 채용 축소로 먼저 나타남) */
export const SHOCK_TO_WAGE = 0.8

export interface Job {
  id: JobId
  label: string
  emoji: string
  examples: string
  /** 업무 중 AI가 수행 가능한 비중 0~1 */
  exposure: number
  /** 직무 고유 반복업무 기본 비중 0~1 */
  routine: number
  /** 방치 시 2030까지 AI·자동화로 넘어가는 업무 비중 */
  displace: number
  /** AI를 쓸 때 산출 배수 */
  augment: number
  /** 기본 임금상승률에 더하는 값 (%p) */
  wageAdj: number
  /** 부업·자동화 수익 잠재 배수 */
  sideMul: number
  /** 실수령 미입력 시 소득 추정 배수 */
  incomeMul: number
  /** 대체되는 업무 3 */
  dies: string[]
  /** 살아남는 업무 3 */
  lives: string[]
  /** 2030 변화 한 줄 */
  shift: string
}

export const JOBS: Record<JobId, Job> = {
  dev: {
    id: 'dev',
    label: '개발/IT',
    emoji: '💻',
    examples: '백엔드·프론트, 데이터, QA, 인프라',
    exposure: 0.8,
    routine: 0.45,
    displace: 0.3,
    augment: 1.35,
    wageAdj: 0.01,
    sideMul: 1.3,
    incomeMul: 1.1,
    dies: ['보일러플레이트·CRUD 코딩', '단위 테스트·문서 작성', '단순 버그 수정·코드 변환'],
    lives: ['시스템 설계·아키텍처 판단', 'AI 에이전트 오케스트레이션·검증', '문제 정의·이해관계자 조율'],
    shift: '코드를 "치는" 사람에서 AI가 짠 코드를 "설계·검수·책임지는" 사람으로',
  },
  mkt: {
    id: 'mkt',
    label: '마케팅/콘텐츠',
    emoji: '📣',
    examples: '퍼포먼스·브랜드, 카피, 콘텐츠·SNS',
    exposure: 0.75,
    routine: 0.5,
    displace: 0.32,
    augment: 1.3,
    wageAdj: 0,
    sideMul: 1.4,
    incomeMul: 0.95,
    dies: ['카피·배너 초안 대량 제작', '성과 리포트 집계', '키워드·경쟁사 기초 조사'],
    lives: ['브랜드 전략·포지셔닝', '실험 설계·데이터 해석', '크리에이터·파트너 관계'],
    shift: '제작자 10명의 일을 AI 파이프라인 1개로 — "기획+검증" 1인이 팀이 된다',
  },
  design: {
    id: 'design',
    label: '디자인/크리에이티브',
    emoji: '🎨',
    examples: 'UI/UX, 그래픽·영상, 아트디렉션',
    exposure: 0.7,
    routine: 0.45,
    displace: 0.3,
    augment: 1.25,
    wageAdj: -0.005,
    sideMul: 1.3,
    incomeMul: 0.9,
    dies: ['배리에이션·리사이즈', '스톡·목업 제작', '단순 리터칭·누끼'],
    lives: ['크리에이티브 디렉션', '브랜드 시스템 설계', '클라이언트 설득·취향 큐레이션'],
    shift: '손으로 그리는 시간은 줄고 "무엇이 좋은가"를 고르는 안목이 몸값이 된다',
  },
  fin: {
    id: 'fin',
    label: '회계/재무/법무',
    emoji: '🧾',
    examples: '회계·세무, 재무·IR, 법무·컴플라이언스',
    exposure: 0.85,
    routine: 0.6,
    displace: 0.38,
    augment: 1.2,
    wageAdj: 0.005,
    sideMul: 0.8,
    incomeMul: 1.05,
    dies: ['전표·증빙 입력·대사', '계약서 1차 검토·서식', '규정·판례 기초 리서치'],
    lives: ['리스크 판단·최종 책임 서명', '세무·법률 전략 자문', '감사 대응·협상'],
    shift: '입력·검토 실무는 자동화되고, "판단하고 책임지는" 자격자만 남는다',
  },
  sales: {
    id: 'sales',
    label: '영업/CS',
    emoji: '📞',
    examples: 'B2B 영업, 고객상담, 매장 관리',
    exposure: 0.6,
    routine: 0.55,
    displace: 0.35,
    augment: 1.15,
    wageAdj: -0.005,
    sideMul: 1.0,
    incomeMul: 0.9,
    dies: ['FAQ·1차 문의 응대', '견적·제안서 초안', 'CRM 입력·통화 요약'],
    lives: ['고액·복잡 거래 클로징', 'VIP·불만 고객 회복', '현장 니즈 발굴·업셀'],
    shift: '1차 응대는 AI 상담원이, 사람은 "신뢰가 필요한 순간"에만 등판한다',
  },
  field: {
    id: 'field',
    label: '현장/제조/물류',
    emoji: '🛠️',
    examples: '제조·건설·설비, 물류·운송, 품질',
    exposure: 0.35,
    routine: 0.65,
    displace: 0.22,
    augment: 1.1,
    wageAdj: 0,
    sideMul: 0.7,
    incomeMul: 0.95,
    dies: ['재고·검수 기록', '경로·배차 계획', '육안 품질 검사'],
    lives: ['설비 정비·이상 대응', '안전 관리·현장 판단', '자동화 설비 운영·교육'],
    shift: 'AI 노출은 낮지만 로봇·비전 자동화가 반복 공정을 흡수 — "설비를 다루는 사람"이 이긴다',
  },
  edu: {
    id: 'edu',
    label: '교육/연구',
    emoji: '📚',
    examples: '교사·강사, 교수, 연구원',
    exposure: 0.65,
    routine: 0.35,
    displace: 0.18,
    augment: 1.25,
    wageAdj: 0,
    sideMul: 1.1,
    incomeMul: 0.95,
    dies: ['문제·자료 제작', '채점·피드백 초안', '문헌 조사·데이터 정리'],
    lives: ['동기 부여·코칭', '연구 질문 설정·해석', '평가 설계·윤리 판단'],
    shift: '지식 전달은 AI 튜터로, "질문을 만들고 사람을 움직이는" 역할로',
  },
  self: {
    id: 'self',
    label: '자영업/프리랜서',
    emoji: '🏪',
    examples: '소상공인, 1인 사업자, 프리랜서',
    exposure: 0.55,
    routine: 0.45,
    displace: 0.2,
    augment: 1.4,
    wageAdj: -0.01,
    sideMul: 1.5,
    incomeMul: 0.9,
    dies: ['홍보물·SNS 콘텐츠 제작', '예약·문의 응대', '장부·세금 정리'],
    lives: ['단골 관계·현장 경험', '상품·서비스 기획', '가격·입지 결정'],
    shift: '경쟁자도 AI를 쓴다 — 자동화로 1인 운영비를 낮춘 쪽이 가격과 마진을 함께 가져간다',
  },
}

export interface Tenure {
  id: TenureId
  label: string
  short: string
  years: number
  /** 대체 위험 배수 */
  risk: number
  /** 방어력 중 경력 점수 0~1 */
  score: number
  /** 기본 임금상승률에 더하는 값 (%p) */
  bump: number
  /** 실수령 미입력 시 기준 소득 (만원) */
  baseIncome: number
}

export const TENURES: Record<TenureId, Tenure> = {
  t1: { id: 't1', label: '1~3년차', short: '신입~3년', years: 2, risk: 1.15, score: 0.4, bump: 0.02, baseIncome: 270 },
  t2: { id: 't2', label: '4~7년차', short: '주니어~미들', years: 6, risk: 1.0, score: 0.6, bump: 0.015, baseIncome: 350 },
  t3: { id: 't3', label: '8~12년차', short: '시니어', years: 10, risk: 0.9, score: 0.8, bump: 0.008, baseIncome: 430 },
  t4: { id: 't4', label: '13년차 이상', short: '리드~임원', years: 16, risk: 0.95, score: 0.85, bump: 0.003, baseIncome: 500 },
}

export interface AssetProfile {
  id: AssetId
  label: string
  emoji: string
  note: string
  /** 기대 명목 수익률 */
  ret: number
  /** 방어력 중 자산 점수 0~1 */
  score: number
}

export const ASSETS: Record<AssetId, AssetProfile> = {
  cash: { id: 'cash', label: '현금·예금 위주', emoji: '🏦', note: '안전하지만 물가에 잠식', ret: 0.028, score: 0.45 },
  etf: { id: 'etf', label: '주식·ETF 위주', emoji: '📈', note: '변동성 대신 장기 복리', ret: 0.06, score: 0.75 },
  estate: { id: 'estate', label: '부동산 위주', emoji: '🏠', note: '실거주·임대 자산', ret: 0.035, score: 0.6 },
  side: { id: 'side', label: '부업·사이드 병행', emoji: '🧰', note: '소득 파이프라인이 하나 더', ret: 0.045, score: 0.9 },
}

export interface GradeMeta {
  grade: Grade
  min: number
  line: string
  badge: string
  color: string
}

export const GRADES: GradeMeta[] = [
  {
    grade: 'S',
    min: 75,
    line: 'AI가 오히려 당신의 부하직원. 2030년에 몸값이 오르는 쪽입니다.',
    badge: '생존 설계자',
    color: '#c8ff4d',
  },
  {
    grade: 'A',
    min: 62,
    line: '안전권. 단, 지금 속도면 "버티는" 거지 "올라타는" 건 아닙니다.',
    badge: '안전권',
    color: '#4ee8c4',
  },
  {
    grade: 'B',
    min: 48,
    line: '반반 승부. 앞으로 12개월의 선택이 2030 계급을 가릅니다.',
    badge: '반반 승부',
    color: '#ffb648',
  },
  {
    grade: 'C',
    min: 35,
    line: '업무 절반이 AI 사정권. 지금 안 바꾸면 2028년에 체감합니다.',
    badge: '사정권',
    color: '#ff8a5c',
  },
  {
    grade: 'D',
    min: 0,
    line: '경보 단계. 직무 갈아타기와 현금흐름 다변화가 동시에 필요합니다.',
    badge: '경보',
    color: '#ff6a55',
  },
]

export interface ScenarioMeta {
  id: ScenarioId
  name: string
  short: string
  tagline: string
  desc: string
  color: string
}

export const SCENARIOS: Record<ScenarioId, ScenarioMeta> = {
  A: {
    id: 'A',
    name: '현상 유지',
    short: '유지',
    tagline: '지금 페이스 그대로',
    desc: 'AI 활용도와 부업 없이 지금의 소득·저축·자산 성향을 그대로 두고 2030년까지 흘러가게 한 기준선입니다.',
    color: '#8fa8ff',
  },
  B: {
    id: 'B',
    name: 'AI 스킬업 + 파이프라인 1개',
    short: '스킬업',
    tagline: '내 일에 AI를 붙이고 부업 하나',
    desc: '본업에 AI를 붙여 대체 충격을 60% 흡수하고, 2027년부터 부업 파이프라인을 하나 굴리는 경우입니다.',
    color: '#c8ff4d',
  },
  C: {
    id: 'C',
    name: '직무 전환 + 자동화 레버리지',
    short: '전환',
    tagline: '갈아타고 자동화로 증폭',
    desc: '2027년 3개월 공백과 전환비용을 감수하고 성장 직무로 옮긴 뒤, 자동화 수익을 2030년까지 키우는 경우입니다.',
    color: '#ffb648',
  },
}

export interface Preset {
  id: string
  title: string
  subtitle: string
  emoji: string
  input: {
    job: JobId
    tenure: TenureId
    repeat: number
    save: number
    asset: AssetId
    debt: boolean
  }
}

export const PRESETS: Preset[] = [
  {
    id: 'marketer3',
    title: '3년차 마케터',
    subtitle: '현금 위주 · 저축 50만',
    emoji: '📣',
    input: { job: 'mkt', tenure: 't1', repeat: 70, save: 50, asset: 'cash', debt: false },
  },
  {
    id: 'dev7',
    title: '7년차 개발자',
    subtitle: '미국주식+ETF · 부업 병행',
    emoji: '💻',
    input: { job: 'dev', tenure: 't2', repeat: 45, save: 100, asset: 'side', debt: false },
  },
  {
    id: 'owner10',
    title: '자영업 10년',
    subtitle: '대출 보유 · 현금 위주',
    emoji: '🏪',
    input: { job: 'self', tenure: 't3', repeat: 50, save: 70, asset: 'cash', debt: true },
  },
  {
    id: 'designer5',
    title: '5년차 디자이너',
    subtitle: '프리랜서 겸업 · 주식',
    emoji: '🎨',
    input: { job: 'design', tenure: 't2', repeat: 55, save: 50, asset: 'etf', debt: false },
  },
]

export const DONATE_APPS = [
  {
    name: '2030 미래의 나',
    emoji: '🔮',
    tag: '미래',
    desc: '같은 입력으로 2030년 순자산·연봉·칭호를 한 번 더 뽑아봅니다.',
    url: 'https://future.trendtopichub.com',
  },
  {
    name: '퇴사각? 버텨?',
    emoji: '🧾',
    tag: '직장',
    desc: '지금 회사를 계속 다닐지, 이직할지 손익으로 판독합니다.',
    url: 'https://quit.trendtopichub.com',
  },
  {
    name: '새는 돈 찾기',
    emoji: '🕳️',
    tag: '고정비',
    desc: '구독·통신·멤버십에서 새는 돈을 연간 금액으로 보여줍니다.',
    url: 'https://leak.trendtopichub.com',
  },
]
