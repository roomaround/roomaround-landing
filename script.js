// 인터랙션 스크립트 (index.html, notify.html에서 로드).
// 1) 히어로 character1 겹침 시 숨김  2) 스크롤 등장 애니메이션  3) 알림 이메일 신청 폼 전송(Google Apps Script)
// character1이 hero 안의 다른 요소와 겹치면 숨김
const c = document.querySelector(".character1");
const hit = (a, b) => b.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const check = () => {
  const r = c.getBoundingClientRect();
  // 이미지의 투명 여백 제외한 실제 그림 영역 (character1.png: x 243~602 / 849, y 40~503 / 503)
  const a = { left: r.left + r.width * 0.286, right: r.left + r.width * 0.709, top: r.top + r.height * 0.08, bottom: r.bottom };
  const others = [...c.closest(".hero").children].filter(e => e !== c.parentElement && !e.matches(".star1"));
  c.classList.toggle("hide", others.some(e => hit(a, e.getBoundingClientRect())));
};
addEventListener("resize", check);
addEventListener("load", check);

// 스크롤로 화면에 들어오면 등장. 끝나면 reveal 클래스를 떼서 호버 transition에 지연이 남지 않게 함
const show = (el, d) => {
  io.unobserve(el);
  if (d !== undefined) el.style.setProperty("--d", `${d}s`);
  el.classList.add("in");
  el.addEventListener("transitionend", (e) => {
    if (e.target === el) el.classList.remove("reveal", "in");
  }, { once: true });
};
const boxItems = ".post, .bubble, .search";
// 그라데이션과 확대 일정표는 둘 중 하나만 보여도 함께 시작
const zoom = [...document.querySelectorAll(".spread, .schedule-e, .character2")];
const io = new IntersectionObserver((entries) => {
  let n = 0; // 같이 들어온 박스끼리 순서 매김
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    if (zoom.includes(target)) zoom.forEach((el) => show(el));
    else if (target.matches(".section2 h2")) { // 제목과 발자국은 함께
      show(target);
      show(target.querySelector(".footprint"));
    } else if (target.matches(".box")) {
      // 박스(제목 포함) → 내용 항목 순서
      const d = n++ * 0.5;
      show(target, d);
      target.querySelectorAll(boxItems).forEach((el, j) => show(el, d + 0.5 + j * 0.3));
    } else show(target);
  }
}, { threshold: 0.15, rootMargin: "0px 0px -20% 0px" }); // 화면 아래 20%를 지나야 시작: 시선이 닿은 뒤에 재생
document.querySelectorAll(`${boxItems}, .footprint`).forEach((el) => el.classList.add("reveal"));
document.querySelectorAll(
  ".section2 h2, .box, .section3 h2, .s3-title, .s3-desc, .party, .s4-imgs, .record-row, .spread, .schedule-e, .character2, .section6 h2, .section6 .btn-lg"
).forEach((el) => { el.classList.add("reveal"); io.observe(el); });

// 출시 알림 이메일 → Google Apps Script
const form = document.getElementById("notify");
const popup = document.getElementById("popup");
// 성공: 확인 버튼(메인으로 이동) / 실패: 버튼 없이 2초 뒤 자동으로 닫힘
const showPopup = (msg, ok) => {
  popup.querySelector("p").textContent = msg;
  popup.querySelector("a").style.display = ok ? "" : "none";
  popup.showModal();
  if (!ok) setTimeout(() => popup.close(), 2000);
};
// 동의 체크 전에는 알림 받기 버튼 비활성 (새로고침 시 브라우저가 체크를 복원하므로 바로 한 번 동기화)
const btn = document.querySelector('button[form="notify"]');
const agree = form?.elements.agree;
const sync = () => { btn.disabled = !agree.checked; };
if (form) { agree.addEventListener("change", sync); sync(); }
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  btn.disabled = true;
  try {
    // 헤더 없는 form 인코딩 POST라 프리플라이트 없이 응답(JSON)을 읽을 수 있음
    const res = await fetch("https://script.google.com/macros/s/AKfycbxCUFmK9p5D5oM1kYmnoIeu7jBMFnvidi22-iRyC2DCmsxeaQfyeP5QKvkui26T9suIxw/exec", {
      method: "POST",
      body: new URLSearchParams(new FormData(form)),
    });
    // HTTP 오류, JSON 아님(스크립트 오류 페이지), status가 error면 모두 실패 처리 → catch
    const { status } = await res.json();
    if (!res.ok || status === "error") throw new Error(status);
    track("notify_submit", { result: status === "duplicate" ? "duplicate" : "success" });
    showPopup(status === "duplicate" ? "이미 알림을 신청한 이메일이에요." : "알림 신청이 완료되었어요!", true);
    form.reset();
  } catch {
    track("notify_submit", { result: "fail" });
    showPopup("전송에 실패했어요. 잠시 후 다시 시도해주세요.", false);
  }
  sync();
});

document.querySelector(".notify-agree button")?.addEventListener("click", () => {
  const d = document.getElementById("consent");
  d.showModal();
  d.scrollTop = 0; // showModal이 맨 아래 확인 버튼에 포커스를 줘서 아래로 스크롤되는 것 방지
});
