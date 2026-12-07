import { CONTACT_EMAIL, SITE_NAME } from '../lib/constants'

export default function Terms() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">TERMS</p>
      <h1 className="mt-2 text-[28px] font-black tracking-[-0.04em] text-cream">이용약관</h1>
      <p className="mt-2 text-[12px] text-dim">시행일: 2026년 12월 7일</p>

      <div className="mt-7 space-y-7 text-[12.5px] leading-relaxed text-cream/65">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 서비스의 성격</h2>
          <p className="mt-2">
            {SITE_NAME}은 직무·자산 관련 공개 통계를 단순화해 미래 시나리오를 계산해 보여주는 무료
            정보 제공 서비스입니다. 채용·재무·투자·법률·세무 자문이 아니며, 계산 결과는 실제
            소득·자산·고용을 예측하거나 보장하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 결과의 한계</h2>
          <p className="mt-2">
            모든 결과는 입력값과 공개 자료에 기반한 가정의 산물입니다. 직군·연차·업무 비중·저축·
            자산 성향을 바꾸면 결과도 달라집니다. 중요한 결정을 내릴 때는 반드시 전문가와 상담하고
            본인의 판단으로 결정해 주세요.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 금지 행위</h2>
          <p className="mt-2">
            서비스의 정상 운영을 방해하는 행위, 자동화된 대량 요청, 결과물을 사실로 오인하게 만드는
            허위 표시·유포는 금지됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 지식재산권</h2>
          <p className="mt-2">
            서비스의 화면·문구·계산 모델에 대한 권리는 운영자에게 있습니다. 결과 카드 이미지는
            개인적인 공유 목적으로 자유롭게 사용할 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 책임의 제한</h2>
          <p className="mt-2">
            운영자는 서비스 이용으로 발생한 직접·간접 손해에 대해 법령이 허용하는 범위에서 책임을
            지지 않습니다. 서비스는 사전 고지 없이 변경되거나 중단될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 문의</h2>
          <p className="mt-2">약관 관련 문의: {CONTACT_EMAIL}</p>
        </section>
      </div>
    </div>
  )
}
