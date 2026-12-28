# 화면: 한 개 주문

흐름과 문구는 `functional-spec.md`, API는 `contract-summary.md`를 따른다.

## 구성

```text
App  (주소로 화면을 고른다)
+-- CustomerPage   /table/{테이블 번호}
|   +-- MenuList
|       +-- MenuCard   이름, 가격, "바로 주문" 버튼
+-- AdminPage      /admin
|   +-- OrderList
|       +-- OrderCard  테이블 번호, 메뉴와 수량, 총액, 상태, 주문 시각
+-- NotFoundPage   그 밖의 주소
```

`/table`처럼 번호가 빠진 주소는 `CustomerPage`에서 테이블 번호 안내 문구를 보여준다.

주소 끝의 빗금 하나는 무시한다(`/table/3/`은 `/table/3`과, `/admin/`은 `/admin`과 같다). `/table/3/abc`처럼 조각이 더 붙은 주소는 `NotFoundPage`를 보여준다.

## 받는 값과 상태

| 화면 요소 | 받는 값 | 가지는 상태 |
|---|---|---|
| CustomerPage | 주소의 테이블 번호 | 메뉴 목록, 불러오기 상태(중, 성공, 실패), 주문 보내는 중인지, 마지막 주문 결과 문구 |
| MenuList | 메뉴 목록, 버튼을 막을지, 바로 주문할 때 할 일 | 없음 |
| MenuCard | 메뉴 하나, 버튼을 막을지, 바로 주문할 때 할 일 | 없음 |
| AdminPage | 없음 | 주문 목록, 불러오기 상태(중, 성공, 실패) |
| OrderList, OrderCard | 주문 목록, 주문 하나 | 없음 |

## API 연결

| 언제 | API | 성공 | 실패(400, 500, 연결 안 됨) |
|---|---|---|---|
| CustomerPage를 열 때(테이블 번호가 유효할 때만) | C1 `GET /api/menus` | 메뉴 표시 | 실패 문구 |
| "바로 주문"을 누를 때 | C2 `POST /api/orders` | 접수 문구 | 실패 문구. 자동으로 다시 보내지 않는다 |
| AdminPage를 열 때 | C3 `GET /api/orders` | 주문 표시 | 실패 문구 |

## 입력 확인

손님이 직접 쓰는 입력란은 없다. 주소의 테이블 번호만 BR2.1로 확인한다.

## 표시 방법

- 금액은 천 단위로 쉼표를 넣고 "원"을 붙인다(예: 8,000원).
- 주문 시각은 브라우저의 시간대로 바꿔 날짜와 시:분을 보여준다.
- 결과 문구는 화면 읽기 프로그램도 읽을 수 있게 알림 영역에 넣는다.
- U2는 `MenuCard`에 "담기" 버튼을, U3은 `AdminPage`에 상태 변경과 보기 설정을 더한다. 이번에는 자리를 미리 만들지 않는다.
