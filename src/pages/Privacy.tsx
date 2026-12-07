import { CONTACT_EMAIL } from '../lib/constants'

export default function Privacy() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">PRIVACY</p>
      <h1 className="mt-2 text-[28px] font-black tracking-[-0.04em] text-cream">개인정보처리방침</h1>
      <p className="mt-2 text-[12px] text-dim">시행일: 2026년 12월 7일</p>

      <div className="mt-7 space-y-7 text-[12.5px] leading-relaxed text-cream/65">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 수집하는 개인정보</h2>
          <p className="mt-2">
            AI 생존각은 회원가입이 없고, 이름·연락처·주민등록번호·계좌번호처럼 개인을 식별할 수
            있는 정보를 수집하지 않습니다. 진단에 입력하는 직무군·연차·반복 업무 비중·월 저축액·
            자산 성향·부채 여부, 선택 입력한 월 실수령액·순자산은 모두 이용자의 브라우저 안에서만
            계산에 쓰이며 서버로 전송되거나 저장되지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 공유 링크에 담기는 정보</h2>
          <p className="mt-2">
            결과 화면의 링크에는 결과를 다시 계산하기 위한 값(직군 코드, 연차 구간, 반복 업무 비중,
            저축 구간, 자산 성향, 부채 여부, 선택 입력한 소득·순자산)만 주소에 담깁니다. 이름이나
            연락처는 담기지 않으며, 링크를 공유하면 그 값도 함께 보입니다. 원하지 않으면 링크를
            공유하지 않으면 됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 브라우저에 남는 정보</h2>
          <p className="mt-2">
            체크리스트(30일·90일·1년) 완료 표시만 이용자의 브라우저 저장소(localStorage)에 남습니다.
            서버로 전송되지 않으며 브라우저 저장소를 비우면 삭제됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 쿠키와 광고</h2>
          <p className="mt-2">
            본 웹앱은 Google AdSense를 통해 광고를 게재할 수 있습니다. Google 및 제3자 광고
            사업자는 쿠키를 사용해 이용자의 이전 방문 기록에 기반한 광고를 제공할 수 있습니다.
            Google의 광고 쿠키 사용에 대한 자세한 내용과 거부 방법은 Google 광고 설정
            (adssettings.google.com)에서 확인할 수 있습니다. 브라우저에서 쿠키를 차단해도
            시뮬레이션 기능은 정상 동작합니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 제3자 제공</h2>
          <p className="mt-2">
            이용자의 개인정보를 제3자에게 판매하거나 제공하지 않습니다. 광고 게재 과정에서 Google이
            처리하는 정보는 Google의 개인정보처리방침을 따릅니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 문의</h2>
          <p className="mt-2">
            개인정보 관련 문의는 {CONTACT_EMAIL} 로 보내주세요. 확인 후 7일 이내에 답변드립니다.
          </p>
        </section>
      </div>
    </div>
  )
}
