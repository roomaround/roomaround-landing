# 방방곳곳 (roomaround) 랜딩 페이지

방탈출 서비스 "방방곳곳"의 소개 및 출시 알림 신청 랜딩 페이지. 빌드 도구와 의존성이 없는 정적 사이트입니다.

## 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 메인 소개 페이지 |
| `notify.html` | 출시 알림 이메일 신청 (개인정보 동의 팝업 포함) |
| `terms.html`, `privacy.html` | 이용약관, 개인정보 처리방침 |
| `style.css` | 전체 스타일 (모바일은 파일 하단 미디어 쿼리) |
| `layout.js` | 모든 페이지 공통 헤더·푸터 (`<site-header>`, `<site-footer>`) |
| `analytics.js` | Amplitude 초기화와 이벤트 기록 (아래 "분석" 참고) |
| `script.js` | 히어로 캐릭터 겹침 처리, 스크롤 등장 애니메이션, 알림 신청 폼 |
| `img/`, `fonts/` | 이미지(SVG 위주), Pretendard 폰트 |

## 실행

정적 파일이라 HTML을 바로 열거나 아무 서버로 열면 됩니다.

```bash
npx serve .
```

## 알림 신청 동작

`notify.html`의 폼이 Google Apps Script 웹 앱(`script.js`의 URL)으로 `email`, `agree`를 POST합니다.

- 응답 JSON의 `status`가 `duplicate`면 "이미 신청" 안내, `error`면 실패 안내
- HTTP 오류나 JSON이 아닌 응답도 실패로 처리
- 개인정보 동의 체크 전에는 제출 버튼이 비활성화

Apps Script 쪽 코드는 이 저장소에 없습니다. 응답 형식을 바꾸면 `script.js`의 `submit` 핸들러도 함께 수정해야 합니다.

## 분석 (Amplitude)

`analytics.js`가 Amplitude Browser SDK를 CDN에서 불러와 초기화합니다. 세션 리플레이와 요소 클릭 자동 수집은 꺼져 있고, 세션·유입 경로(referrer, UTM)만 자동 수집합니다.

- **프로젝트 분리:** `localhost`, 사설 IP, Cloudflare 미리보기 주소(`<hash>.<project>.pages.dev`)는 개발 프로젝트 키로, 그 외는 운영 키로 보냅니다.
- **이벤트 호출:** 다른 스크립트에서는 전역 `track("이벤트", { 속성 })`만 씁니다. SDK가 로드되기 전 호출은 큐에 쌓였다가 전송됩니다.
- **개인정보:** 신청 이메일은 Amplitude로 보내지 않습니다.

| 이벤트 | 시점 | 속성 |
|---|---|---|
| `page_view` | 모든 페이지 로드 | `page`: `main` / `notify` / `terms` / `privacy` |
| `notify_cta_click` | "출시 알림 받기" 링크 클릭 | `location`: `header` / `hero` / `bottom`, `page` |
| `email_input_start` | 이메일 칸 첫 입력 | |
| `consent_view` | 개인정보 동의 "보기" 클릭 | |
| `consent_check` | 동의 체크 | |
| `notify_submit` | 신청 결과 응답 (`script.js`) | `result`: `success` / `duplicate` / `fail` |
| `instagram_click` | 푸터 인스타그램 클릭 | `page` |
| `footer_link_click` | 푸터 약관·처리방침 링크 클릭 | `link`: `terms` / `privacy`, `page` |
| `section_view` | 메인 섹션 윗부분이 화면 가운데에 처음 닿을 때 | `section`: `problem` / `mate` / `schedule` / `record` / `cta` |

## 수정 시 주의

- 헤더와 푸터 문구(문의처 등)는 `layout.js` 한 곳에서만 고칩니다. 새 페이지에는 `<head>`에 `<script src="layout.js"></script>`와 `<script src="analytics.js"></script>`를 넣고 `<site-header>`, `<site-footer>` 태그를 씁니다.
