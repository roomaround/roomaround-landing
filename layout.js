// 모든 페이지 공통 헤더·푸터. 문구는 여기서만 고치면 됨.
// <head>에서 동기 로드 → 태그가 파싱되는 즉시 채워져 깜빡임 없음
const arrow = (src, size) => `<img src="img/${src}" alt="" width="${size}" height="${size}">`;

customElements.define("site-header", class extends HTMLElement {
  connectedCallback() {
    const cta = /\/notify(\.html)?$/.test(location.pathname) ? "" // 알림 페이지엔 버튼 없음
      : `<a class="btn-notify" href="notify.html"><span><span class="pc-only">서비스 </span>출시 알림 받기</span>${arrow("arrow-m.svg", 27)}</a>`;
    this.innerHTML = `<header class="header">
      <a class="logo" href="index.html">
        <img src="img/favicon.svg" alt="" height="40">
        <img src="img/roomaround.svg" alt="roomaround" height="23">
      </a>${cta}
    </header>`;
  }
});

customElements.define("site-footer", class extends HTMLElement {
  connectedCallback() {
    const contact = "문의 roomaround.kr@gmail.com";
    this.innerHTML = `<footer class="footer">
      <div class="f-left">
        <img src="img/roomaround.svg" alt="roomaround" height="35">
        <p>Copyright © 2026 방방곳곳. All rights reserved.</p>
        <p class="pc-only">${contact}</p>
      </div>
      <nav class="f-links">
        <a>회사소개</a>
        <a href="terms.html">이용약관</a>
        <a href="privacy.html">개인정보 처리방침</a>
        <a>쿠키 설정</a>
        <a>이메일수집거부</a>
      </nav>
      <p class="m-only f-tel">${contact}</p>
      <a class="f-insta" href="https://www.instagram.com/roomaround.kr" target="_blank" rel="noopener" aria-label="Instagram"><picture><source media="(max-width: 768px)" srcset="img/instagram-m.svg"><img src="img/instagram.png" alt="" width="82" height="82"></picture><span class="pc-only">Instagram</span></a>
    </footer>`;
  }
});
