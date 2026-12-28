# 코드 계획: 한 개 주문

## Summary

- Builds: 메뉴를 보고 한 개를 바로 주문하면 관리자 화면에 보이는, 처음부터 끝까지 동작하는 가장 얇은 앱
- Touches: 새 폴더 `src/server`, `src/client`, `src/shared`, `tests`와 루트의 설정 파일. 원래 있던 파일은 `.gitignore`에 세 줄만 더한다
- Tests: `bun test` 14개(저장과 규칙 6개, API 4개, 화면 3개, 실제 서버를 켜는 확인 1개)

## 설계 검토에서 나온 4건

검토는 통과했고 아래처럼 보완한다. 이 계획이 승인되면 코드를 만들기 전에 설계 문서에도 같은 내용을 적는다.

| 심각도 | 지적 | 보완 |
|---|---|---|
| Major | 저장할 테이블과 열 이름이 설계에 없다 | Step 3의 이름으로 정하고 `entities.md`에 적는다 |
| Minor | 초기 메뉴를 넣다가 실패하면 일부만 남을 수 있다 | 전부 저장하거나 전혀 저장하지 않는다(BR1.1) |
| Minor | 서버가 지나치게 큰 테이블 번호를 받을 수 있다 | 화면과 같이 정확히 다룰 수 있는 정수까지만 받는다(BR2.3). 수량과 메뉴 번호도 같다 |
| Minor | `/table/3/`, `/table/3/abc`, `/admin/`이 어디로 가는지 없다 | 끝의 빗금 하나는 무시한다. 조각이 더 붙은 주소는 "페이지를 찾을 수 없습니다." |

## 화면에서 볼 내용

- 초기 메뉴: 김치찌개 8,000원, 비빔밥 9,000원, 제육볶음 10,000원, 계란말이 6,000원, 식혜 3,000원
- 주문은 파일에 저장되어 앱을 껐다 켜도 남는다. 지우려면 `data` 폴더를 지운다.
- 성공하면 "김치찌개 1개 주문이 접수되었습니다.", 실패하면 "주문하지 못했습니다. 다시 시도해 주세요."가 보인다.

## 실행 방법

| 명령 | 하는 일 |
|---|---|
| `bun install` | 라이브러리 설치 |
| `bun run dev` | 개발용 실행. API 서버와 화면을 함께 켠다. `http://localhost:5173/table/3` |
| `bun run build`, `bun run start` | 화면을 빌드한 뒤 서버 하나로 실행한다. `http://localhost:3000/table/3` |
| `bun run verify` | 타입 검사, ESLint, Prettier 확인, 빌드, 전체 테스트를 차례로 실행 |

서버는 이 컴퓨터에서만 접속되게(`127.0.0.1`) 연다. 로그인이 없고 로컬에서만 쓰기로 했기 때문이다. 포트와 저장 파일 위치는 환경 변수 `PORT`(기본 3000), `DATABASE_PATH`(기본 `data/table-order.sqlite`)로 바꿀 수 있다.

## 구현 순서

### Step 1. 기본 구성

- [x] `package.json`과 `bun.lock`. 실행: `express`, `react`, `react-dom`. 개발: `vite`, `@vitejs/plugin-react`, `typescript`(6.0.x. 7은 `typescript-eslint`가 아직 지원하지 않는다), `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier`, `@types/bun`, `@types/express`, `@types/react`, `@types/react-dom`
- [x] `tsconfig.json`(strict), `vite.config.ts`(`/api`를 서버로 넘김), `eslint.config.js`, `.prettierrc`, `.prettierignore`, `index.html`. ESLint와 Prettier는 `aidlc`, `.claude`, `dist`, `data`를 보지 않는다
- [x] `.gitignore`의 AI-DLC 구역 아래에 `node_modules/`, `dist/`, `data/`를 더한다. 원래 있던 파일이지만, 더하지 않으면 설치한 라이브러리와 저장된 주문이 커밋된다

### Step 2. 테스트 실행 준비

- [x] `bunfig.toml`(테스트 위치 `tests`), 테스트마다 새 메모리 저장소를 만드는 도우미 `tests/u1-single-order/test-database.ts`

### Step 3. 저장소 — FR1.1, FR4.1

- [x] `src/shared/types.ts`: `contract-summary.md`의 `MenuItem`, `NewOrder`, `Order`, `OrderStatus`
- [x] `src/server/database.ts`: 저장소를 열고 테이블이 없으면 만든다. 이름은 `entities.md`의 데이터에 맞춘다
  - `menu_items`: `id`, `name`, `price` (FR1.1, FR1.2)
  - `orders`: `id`, `table_number`, `total_price`, `status`(세 값만 허용), `ordered_at` (FR4.1, FR4.2)
  - `order_items`: `order_id`, `menu_item_id`, `quantity`. 앞의 두 열을 합쳐 키로 쓴다 (FR4.1, ADR-004)

### Step 4. 메뉴 — FR1.1, FR1.2 (BR1.1, BR1.2)

- [x] `src/server/menu-catalog.ts`: 초기 메뉴 넣기, 전체 목록
- [x] `tests/u1-single-order/menu-catalog.test.ts` 2개: 처음에 5개가 들어가고 이름과 가격이 맞다 / 다시 시작해도 늘지 않는다

### Step 5. 주문 규칙과 저장 — FR2.3, FR4.1~FR4.4, FR5.1, FR5.3 (BR2.3, BR4.x, BR5.1, BR5.2)

- [x] `src/server/order-management.ts`: 요청 확인, 총액 계산, 주문과 항목 함께 저장, 최신순 목록
- [x] `tests/u1-single-order/order-management.test.ts` 4개: 보낸 총액을 무시하고 서버가 계산해 `접수`로 저장 / 잘못된 요청을 종류별로 모두 거절하고 저장하지 않음 / 저장 도중 실패하면 주문도 남지 않음 / 목록이 최신순이고 시각이 같으면 번호가 큰 것부터

### Step 6. API — C1, C2, C3

- [x] `src/server/app.ts`: `GET /api/menus`, `POST /api/orders`, `GET /api/orders`. 거절은 400, 서버 문제는 500과 `{ message }`로 답하고 서버 문제는 콘솔에 남긴다. 없는 API 주소는 404
- [x] `src/server/index.ts`: 저장소 열기, 초기 메뉴, 서버 시작. 실패하면 이유를 남기고 끝낸다. 빌드된 화면이 있으면 함께 보여준다
- [x] `tests/u1-single-order/api.test.ts` 4개: 메뉴 목록 / 주문하면 201이고 주문 목록에 보임 / JSON이 아니거나 잘못된 요청은 400 / 저장소가 고장 나면 500과 메시지

### Step 7. 손님 화면 — FR1.2, FR2.1, FR2.2, FR3.1, FR3.2 (BR2.1, BR2.2, BR3.x)

- [x] `src/client/`: `main.tsx`, `App.tsx`, `routes.ts`(주소로 화면과 테이블 번호 정하기), `api.ts`, `format.ts`, `styles.css`, `CustomerPage.tsx`, `MenuList.tsx`, `MenuCard.tsx`, `NotFoundPage.tsx`. 버튼에는 `data-testid`를 붙인다
- [x] `tests/u1-single-order/customer-page.test.tsx` 2개: 올바른 주소와 잘못된 주소를 구분하고, 잘못된 번호면 안내 문구만 있고 주문 버튼이 없음 / 바로 주문이 테이블 번호와 메뉴 1개를 보내고 성공과 실패 문구를 돌려줌

### Step 8. 관리자 화면 — FR5.1, FR5.2 (BR5.1, BR5.3)

- [x] `src/client/AdminPage.tsx`, `OrderList.tsx`, `OrderCard.tsx`
- [x] `tests/u1-single-order/admin-page.test.tsx` 1개: 주문의 테이블 번호, 메뉴와 수량, 총액, 상태, 시각이 보이고 주문이 없으면 안내 문구가 보임

### Step 9. 처음부터 끝까지 확인 — FR1~FR5

- [x] `tests/e2e/single-order.test.ts` 1개: 빌드된 앱을 임시 저장 파일로 실제로 켜서 `/table/3` 화면이 열리고, 주문이 관리자 목록에 보이고, 서버를 껐다 켜도 주문이 남고 메뉴가 늘지 않는지 확인한다. 끝나면 켠 서버와 임시 파일을 정리한다
- [x] `package.json`의 `verify` 명령으로 전체 확인을 한 번에 실행한다

버튼을 직접 누르는 확인은 자동 테스트에 넣지 않는다. 만든 뒤 브라우저에서 `/table/3`과 `/admin`을 열어 확인한다.

## 요구사항 연결

사용자 스토리 단계는 이 진행에서 뺐으므로 요구사항으로 연결한다.

| 요구사항 | 단계 |
|---|---|
| FR1.1 | Step 3, Step 4 |
| FR1.2 | Step 4, Step 6, Step 7 |
| FR2.1, FR2.2 | Step 7 |
| FR2.3 | Step 5, Step 6 |
| FR3.1, FR3.2 | Step 7 |
| FR4.1~FR4.4 | Step 3, Step 5, Step 6 |
| FR5.1~FR5.3 | Step 5, Step 6, Step 8, Step 9 |

## 만들지 않는 것

장바구니(U2), 상태 변경과 새로고침 버튼과 보기 설정(U3), 그리고 `IDEA.md`의 제외 목록은 만들지 않는다. 배포 파일과 CI 설정도 없다.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "코드의 각 부분을 구현한 직후 그 부분의 테스트를 작성해 실행하고, 그다음 부분으로 넘어간다.",
  "scope": "classic",
  "test_strategy": "minimal",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: 인터뷰 Q3에서 코드를 먼저 만들고 각 부분이 끝날 때마다 바로 테스트를 작성하기로 정했다.\n- **Ordering**: 코드의 각 부분을 구현한 직후 그 부분의 테스트를 작성해 실행하고, 그다음 부분으로 넘어간다.\n- 테스트는 `bun test`로 핵심 흐름만 검증하는 `minimal` 전략을 따른다.\n- 테스트와 함께 빌드와 로컬 실행도 확인한다."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:a3a4567f1b37aa055bd7e7e9c2f296f71ef70902f1bb57c7d3c403e4c966c5c9",
  "contract_sha256": "sha256:3a297f63caf5217fd8925c9a59e3d1b16b81bff04d048e0bf3742d552b39b49c"
}
```
