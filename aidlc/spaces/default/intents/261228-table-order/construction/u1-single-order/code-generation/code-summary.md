# 만든 코드: 한 개 주문

메뉴를 보고 "바로 주문"을 누르면 주문이 저장되고 관리자 화면에 보이는, 처음부터 끝까지 동작하는 가장 얇은 앱을 만들었다.

## 실행 방법

| 명령 | 하는 일 |
|---|---|
| `bun install` | 라이브러리 설치. 처음 한 번 |
| `bun run dev` | 서버와 화면을 함께 켠다. `http://localhost:5173/table/3`, `http://localhost:5173/admin` |
| `bun run build` 다음 `bun run start` | 화면을 빌드하고 서버 하나로 실행한다. `http://localhost:3000/table/3`, `http://localhost:3000/admin` |
| `bun run verify` | 타입 검사, ESLint, Prettier 확인, 빌드, 전체 테스트 |

Ctrl+C로 끈다. 주문은 `data/table-order.sqlite`에 남는다.

## 파일

| 위치 | 내용 |
|---|---|
| `src/shared/types.ts` | 서버와 화면이 함께 쓰는 데이터 형태 |
| `src/server/database.ts` | 저장소 열기, 테이블 세 개 만들기 |
| `src/server/menu-catalog.ts` | 초기 메뉴 넣기, 메뉴 목록 |
| `src/server/order-management.ts` | 주문 확인, 총액 계산, 저장, 최신순 목록 |
| `src/server/app.ts`, `index.ts` | API 세 개와 오류 응답, 서버 시작 |
| `src/server/dev.ts` | `bun run dev`에서 서버와 화면을 함께 켜고 끈다 |
| `src/client/` | 손님 화면, 관리자 화면, 없는 주소 화면 |
| `tests/u1-single-order/`, `tests/e2e/` | 테스트 |
| 루트의 설정 파일 | `package.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `bunfig.toml`, `index.html` |
| `.gitignore` | `node_modules/`, `dist/`, `data/` 세 줄 추가 |

## 구현하면서 정한 것

- 서버는 테이블 번호, 항목, 수량, 메뉴, 중복 순서로 확인하고 처음 어긋난 이유로 거절한다.
- 너무 크거나 읽을 수 없는 요청 본문도 400과 `{ message }`로 답한다.
- 화면은 주문 성공 응답의 본문을 읽지 않는다. 이미 저장된 주문이 실패처럼 보이는 일을 막는다.
- 새 주문을 보내는 순간 앞의 결과 문구를 지운다. 같은 메뉴를 연달아 주문해도 새 결과임을 알 수 있다.
- 주문 시각은 `2026-12-28 14:05` 형태로 보여준다.
- 서버와 개발 화면은 `127.0.0.1`에서만 열린다.

## 테스트 결과

| 확인 | 결과 |
|---|---|
| 이 단위의 테스트(`unit-test-instructions.md`의 명령) | 13개 통과, 0개 실패 |
| 빌드한 앱을 실제로 켜는 테스트 | 1개 통과, 0개 실패 |
| 타입 검사, ESLint(경고 0), Prettier, 빌드 | 통과 |
| 화면 없이 띄운 Edge에서 주문하고 관리자 화면 새로고침 | 주문이 보임. 버튼을 연달아 세 번 눌러도 요청은 한 번 |
| Ctrl+C로 끄기(`dev`, `start`) | 남은 프로세스와 열린 포트 없음 |

커버리지 목표는 정해 두지 않았고 재지 않았다.

## 승인 때 고친 것

- `.gitignore`의 새 줄을 `/dist/`, `/data/`로 바꿔 루트의 폴더만 무시한다.
- 주문 결과 문구가 비어 있을 때 그 자리가 밑의 버튼을 가리지 않게 했다.
- `/table/%E0`처럼 깨진 주소도 서버 오류 대신 화면을 열어 안내 문구를 보여준다. 실제 서버를 켜는 테스트에 이 주소를 더했다.

고친 뒤 `bun run verify`가 통과했고, Edge에서 화면을 내린 상태의 주문과 깨진 주소를 다시 확인했다.

## 확인하지 않은 것

- 파일을 고쳤을 때 `bun run dev`가 자동으로 다시 불러오는지. 개발 편의 기능이라 요구사항에는 없다.
- 줄 끝이 CRLF로 바뀐 상태의 `format:check`. `.prettierrc`에 `endOfLine: auto`만 넣었다.

작성했지만 실행하지 않은 테스트는 없다.

## 계획과 다른 점

- `src/server/dev.ts`를 더했다. 처음 쓴 `bun run --parallel`은 Windows에서 Ctrl+C를 눌러도 끝나지 않고 서버가 남았다. 새로 설치한 라이브러리는 없다.
- 관리자 화면 위에 설계에 없던 제목 "주문 목록"을 넣었다.
