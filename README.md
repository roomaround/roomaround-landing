# 방방곳곳 (roomaround) 랜딩 페이지

방탈출 서비스 "방방곳곳"의 소개 및 출시 알림 신청 랜딩 페이지. 빌드 도구와 의존성이 없는 정적 사이트입니다.

## 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 메인 소개 페이지 |
| `notify.html` | 출시 알림 이메일 신청 (개인정보 동의 팝업 포함) |
| `terms.html`, `privacy.html` | 이용약관, 개인정보 처리방침 |
| `style.css` | 전체 스타일 (모바일은 파일 하단 미디어 쿼리) |
| `script.js` | 히어로 캐릭터 겹침 처리, 스크롤 등장 애니메이션, 알림 신청 폼 |
| `img/`, `fonts/` | 이미지(SVG 위주), Pretendard 폰트 |

## 실행

정적 파일이라 아무 서버로 열면 됩니다. 로고 링크가 `/`라서 파일을 직접 열기보다 서버를 권장합니다.

```bash
npx serve .
```

## 알림 신청 동작

`notify.html`의 폼이 Google Apps Script 웹 앱(`script.js`의 URL)으로 `email`, `agree`를 POST합니다.

- 응답 JSON의 `status`가 `duplicate`면 "이미 신청" 안내, `error`면 실패 안내
- HTTP 오류나 JSON이 아닌 응답도 실패로 처리
- 개인정보 동의 체크 전에는 제출 버튼이 비활성화

Apps Script 쪽 코드는 이 저장소에 없습니다. 응답 형식을 바꾸면 `script.js`의 `submit` 핸들러도 함께 수정해야 합니다.

## 수정 시 주의

- 헤더와 푸터는 각 HTML에 복사되어 있어 문구(문의처 등)를 바꿀 때 모든 페이지를 확인해야 합니다.
