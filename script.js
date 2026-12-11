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
