import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center px-5 pb-20 pt-24 text-center">
      <span className="text-[40px]">🧭</span>
      <h1 className="mt-4 text-[24px] font-black text-cream">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-mist">
        주소가 바뀌었거나 잘못 입력된 것 같습니다. 진단은 홈에서 바로 시작할 수 있어요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary px-5 py-3 text-[13px]">
          홈으로
        </Link>
        <Link to="/start" className="btn-ghost px-4 py-3 text-[12.5px]">
          생존 등급 진단
        </Link>
      </div>
    </div>
  )
}
