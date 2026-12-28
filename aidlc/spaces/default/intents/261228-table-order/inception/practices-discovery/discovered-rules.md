# 확인된 규칙

## Mandated

- ALWAYS 테이블 주문 웹 앱은 Bun 런타임, Express REST API, `bun:sqlite` 저장소, React(Vite) 프론트엔드 앱 하나로 구현한다. (`IDEA.md` "기술과 실행 환경")
- ALWAYS 기능 줄기 1을 화면부터 저장소, 관리자 화면까지 동작하게 만들어 확인한 뒤 기능 줄기 2와 3을 구현한다. (`IDEA.md` "기능과 구현 순서")
- ALWAYS 테스트는 `bun test`를 사용하는 `minimal` 전략으로 핵심 흐름을 검증한다. (`IDEA.md` "검증과 완료 기준")

## Forbidden

- NEVER `IDEA.md` 기준 구현에 배포, 인프라 설계, CI 파이프라인을 포함한다. 실행은 로컬에서만 한다. (`IDEA.md` "만들지 않는 것", "기술과 실행 환경")
- NEVER `IDEA.md` 기준 구현에 "만들지 않는 것" 목록의 나머지 항목(로그인·인증, 메뉴 관리, 결제, 실시간 갱신 등)을 포함한다. (`IDEA.md` "만들지 않는 것")
