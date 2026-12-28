# 테스트 방법: 한 개 주문

## 준비

`bun install`을 한 번 실행한다. 테스트 도구는 Bun에 들어 있는 `bun test`이고 따로 설치하는 것은 없다.

## 이 단위의 테스트 실행

프로젝트 루트에서 실행한다. 빌드하지 않아도 된다.

```bash
bun test ./tests/u1-single-order/menu-catalog.test.ts ./tests/u1-single-order/order-management.test.ts ./tests/u1-single-order/api.test.ts ./tests/u1-single-order/customer-page.test.tsx ./tests/u1-single-order/admin-page.test.tsx
```

실제 서버를 켜는 확인은 화면 빌드가 필요해서 따로 실행한다.

```bash
bun run build && bun test ./tests/e2e/single-order.test.ts
```

## 범위

| 파일 | 개수 | 확인하는 것 |
|---|---|---|
| `menu-catalog.test.ts` | 2 | FR1.1, FR1.2 |
| `order-management.test.ts` | 4 | FR2.3, FR4.1~FR4.4, FR5.3 |
| `api.test.ts` | 4 | FR1.2, FR2.3, FR4.4, FR5.1과 `contract-summary.md`의 응답 |
| `customer-page.test.tsx` | 2 | FR1.2, FR2.1, FR2.2, FR3.1, FR3.2 |
| `admin-page.test.tsx` | 1 | FR5.1 |
| `single-order.test.ts` | 1 | FR1.1, FR4.1, FR5.2를 실제 서버에서 |

`minimal` 전략이라 요구사항마다 핵심 흐름을 확인한다. 정해 둔 커버리지 목표는 없다.

## 가짜로 바꾸는 것

- 저장소는 가짜로 바꾸지 않는다. 테스트마다 `bun:sqlite` 메모리 저장소를 새로 만든다.
- API 테스트는 비어 있는 포트에 실제 Express 앱을 켜고 요청을 보낸다.
- 화면 테스트는 화면을 HTML 문자열로 만들어 확인하고, 서버 요청만 가짜 함수로 바꾼다. 브라우저는 필요 없다.
- 시각은 테스트에서 정한 값을 넣어, 실행할 때마다 결과가 같게 한다.

## 테스트 데이터

초기 메뉴 5개를 그대로 쓴다. 실제 서버 확인은 임시 저장 파일을 쓰고 끝나면 지운다. `data` 폴더의 주문은 건드리지 않는다.
