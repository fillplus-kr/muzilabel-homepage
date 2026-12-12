/*
 * 네이버 프리미엄 로그분석 + 전환 추적 (라벨친구 muzilabel.co.kr 공통)
 *
 * 근거: 네이버 공식 전환 추적 가이드(신규 wcs.trans 방식)
 *   https://naver.github.io/conversion-tracking/pages/01_script_guide_wcstrans/
 *   - 공통 스크립트(모든 페이지): wcslog.js 불러오기 → wcs_add["wa"]=공통키 → wcs.inflow(도메인) → wcs_do() (페이지뷰)
 *   - 전환 스크립트(행동이 일어날 때): var _conv={}; _conv.type="영문 유형 코드"; wcs.trans(_conv);
 *   - 유형 코드는 한글 이름이 아닌 영문 코드로 넣어야 함
 *
 * 이 사이트에서 쓰는 전환 유형 (가이드의 유형 목록 기준)
 *   lead    = 신청완료      → 견적·주문 문의 폼 접수 성공 (index.html에서 호출)
 *   custom001 = 전화 클릭 → tel: 링크 클릭
 *   custom002 = 메일 클릭 → mailto: 링크 클릭
 *   (call / inquiry 는 네이버 광고 보고서에 집계되지 않아 2026-12-12 맞춤 유형 custom001/002로 변경)
 *
 * 순서: 각 페이지 </body> 바로 앞에서 wcslog.js 다음에 이 파일을 불러옵니다.
 */
(function () {
  // ▼ 네이버 공통키(프리미엄 로그분석 설치 안내 메일의 na_account_id)를 여기 한 곳에만 넣으세요.
  var NAVER_WA_ID = "NAVER_WA_ID";

  // 공통키를 넣기 전에는 네이버로 아무것도 보내지 않고 콘솔에만 남깁니다.
  var READY = !!NAVER_WA_ID && NAVER_WA_ID !== "NAVER_WA_ID";

  function log(msg) {
    if (window.console && console.log) console.log("[네이버 전환] " + msg);
  }

  // 공통 스크립트 (가이드: wa 설정 → inflow → wcs_do)
  if (READY && window.wcs) {
    if (!window.wcs_add) window.wcs_add = {};
    window.wcs_add["wa"] = NAVER_WA_ID;
    window.wcs.inflow("muzilabel.co.kr");
    window.wcs_do();
  } else if (!READY) {
    log("공통키 미설정 — 페이지뷰·전환을 보내지 않습니다 (naver-wa.js의 NAVER_WA_ID를 바꾸세요)");
  } else {
    log("wcslog.js를 불러오지 못했습니다 (차단 또는 네트워크 오류)");
  }

  // 전환 스크립트: naverConv("lead" | "custom001" | "custom002")
  // 전환 추적이 실패해도 사이트 기능(문의 접수 등)에는 영향이 없도록 오류를 삼킵니다.
  window.naverConv = function (type) {
    try {
      if (!READY) { log(type + " (미전송: 공통키 미설정)"); return; }
      if (!window.wcs || !window.wcs.trans) { log(type + " (미전송: wcslog.js 없음)"); return; }
      var _conv = {};
      _conv.type = type;
      window.wcs.trans(_conv);
      log(type + " 전송");
    } catch (e) {
      log(type + " 오류: " + e);
    }
  };

  // tel: / mailto: 링크 클릭 → 전화 클릭(custom001) / 메일 클릭(custom002)
  // 가이드: 완료 시점을 알기 어려우면 행동 시작 시점(버튼 클릭)에 호출해도 됨
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href^="mailto:"]') : null;
    if (!a) return;
    window.naverConv(a.getAttribute("href").indexOf("tel:") === 0 ? "custom001" : "custom002");
  }, true);
})();
