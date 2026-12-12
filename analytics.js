// Amplitude 분석 (모든 페이지 <head>에서 로드). 이벤트 목록은 README 참고.
// 다른 스크립트에서는 track("이벤트", { 속성 }) 만 호출. SDK 로드 전 호출은 큐에 쌓였다가 전송됨
(() => {
  const SDK = "https://cdn.amplitude.com/libs/analytics-browser-2.55.0-min.js.gz";
  const KEY = {
    prod: "98e5875f0de5d30bbd95a79e8b913bb9",
    dev: "b5c605ec734b23042e85da9eb5401e1a",
  };
  // 로컬·파일·사설 IP·Cloudflare 미리보기(<hash>.<project>.pages.dev)는 개발 프로젝트로
  const h = location.hostname;
  const dev = !h || h === "localhost" || /^(127\.|10\.|192\.168\.)/.test(h) || /^[^.]+\.[^.]+\.pages\.dev$/.test(h);

  const queue = [];
  window.track = (name, props) => {
    if (window.amplitude?.track) window.amplitude.track(name, props);
    else queue.push([name, props]);
  };

  const s = document.createElement("script");
  s.src = SDK;
  s.async = true;
  s.onload = () => {
    window.amplitude.init(dev ? KEY.dev : KEY.prod, {
      transport: "beacon", // 링크 클릭 직후 페이지가 넘어가도 이벤트가 유실되지 않게
      autocapture: {
        attribution: true, // 유입 경로(referrer, UTM)
        sessions: true,
        pageViews: false, // 아래 page_view로 직접 기록 (/notify, /notify.html 경로 차이 통일)
        elementInteractions: false,
        frustrationInteractions: false,
        formInteractions: false,
        fileDownloads: false,
        webVitals: false,
        networkTracking: false,
      },
    });
    queue.splice(0).forEach(([n, p]) => window.amplitude.track(n, p));
  };
  document.head.append(s);

  // 현재 페이지 이름: main / notify / terms / privacy
  const page = location.pathname.split("/").pop().replace(/\.html$/, "") || "main";
  const PAGE = page === "index" ? "main" : page;
  track("page_view", { page: PAGE });

  // 클릭 이벤트 (헤더·푸터는 layout.js가 나중에 그리므로 위임 방식)
  document.addEventListener("click", (e) => {
    const t = e.target;
    const cta = t.closest('a.btn-notify[href="notify.html"]');
    if (cta) {
      const where = cta.closest("site-header") ? "header" : cta.closest(".section6") ? "bottom" : "hero";
      return track("notify_cta_click", { location: where, page: PAGE });
    }
    if (t.closest(".f-insta")) return track("instagram_click", { page: PAGE });
    const link = t.closest(".f-links a[href]");
    if (link) return track("footer_link_click", { link: link.getAttribute("href").replace(".html", ""), page: PAGE });
    if (t.closest(".notify-agree button")) return track("consent_view");
  });

  document.addEventListener("DOMContentLoaded", () => {
    // 알림 신청 폼: 첫 입력, 동의 체크 (결과 notify_submit은 script.js에서)
    const form = document.getElementById("notify");
    if (form) {
      form.elements.email.addEventListener("input", () => track("email_input_start"), { once: true });
      form.elements.agree.addEventListener("change", (e) => e.target.checked && track("consent_check"));
    }

    // 스크롤 도달률: 메인 각 섹션 윗부분이 화면 가운데에 닿으면 1회 기록
    const sections = { section2: "problem", section3: "mate", section4: "schedule", section5: "record", section6: "cta" };
    const io = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        track("section_view", { section: sections[target.classList[0]] });
      }
    }, { rootMargin: "0px 0px -50% 0px" });
    Object.keys(sections).forEach((c) => document.querySelectorAll(`.${c}`).forEach((el) => io.observe(el)));
  });
})();
