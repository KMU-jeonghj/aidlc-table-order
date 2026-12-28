# API 계약

작업 단위(`unit-of-work.md`)와 의존 관계(`unit-of-work-dependency.md`)에 따라 단위 사이에서 주고받는 내용을 정한다. 데이터 이름은 `components.md`를, 검사 규칙은 `requirements.md`를 따른다.

앱 밖에서 쓰는 공개 API는 없다. 같은 앱의 React 화면만 이 API를 쓴다.

## Contracts

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | u1-single-order | u1-single-order, u2-cart-order (손님 화면) | REST `GET /api/menus` | u1-single-order |
| C2 | u1-single-order | u1-single-order, u2-cart-order (손님 화면) | REST `POST /api/orders` | u1-single-order |
| C3 | u1-single-order | u1-single-order, u3-order-status (관리자 화면) | REST `GET /api/orders` | u1-single-order |
| C4 | u3-order-status | u3-order-status (관리자 화면) | REST `PATCH /api/orders/{orderId}/status` | u3-order-status |
| C5 | u1-single-order | u3-order-status | 공유 데이터: 저장된 `Order` | u1-single-order |

C4는 U3 안에서만 쓰지만, API 전체를 한곳에서 볼 수 있게 함께 적는다.

## REST API (C1~C4)

```yaml
openapi: 3.1.0
info:
  title: Table Order API
  version: 1.0.0
paths:
  /api/menus:
    get:
      summary: 전체 메뉴 목록 (C1, FR1.2)
      responses:
        "200":
          description: 저장된 모든 메뉴
          content:
            application/json:
              schema:
                type: array
                items: { $ref: "#/components/schemas/MenuItem" }
        "500": { $ref: "#/components/responses/ServerError" }
  /api/orders:
    post:
      summary: 주문 만들기 (C2, FR3.1, FR4, FR7.1)
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: "#/components/schemas/NewOrder" }
      responses:
        "201":
          description: 저장된 주문. status는 접수다
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Order" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "500": { $ref: "#/components/responses/ServerError" }
    get:
      summary: 전체 주문 목록, 최신순 (C3, FR5)
      description: 완료 주문도 포함한다. 주문 시각이 같으면 id가 큰 것이 먼저다.
      responses:
        "200":
          description: 모든 주문. 없으면 빈 배열
          content:
            application/json:
              schema:
                type: array
                items: { $ref: "#/components/schemas/Order" }
        "500": { $ref: "#/components/responses/ServerError" }
  /api/orders/{orderId}/status:
    patch:
      summary: 주문 상태 바꾸기 (C4, FR8)
      parameters:
        - name: orderId
          in: path
          required: true
          schema: { type: integer }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [status]
              properties:
                status: { $ref: "#/components/schemas/OrderStatus" }
      responses:
        "200":
          description: 상태가 바뀐 주문
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Order" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "404":
          description: 해당하는 주문이 없음
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Error" }
        "500": { $ref: "#/components/responses/ServerError" }
components:
  schemas:
    MenuItem:
      type: object
      required: [id, name, price]
      properties:
        id: { type: integer }
        name: { type: string }
        price: { type: integer, description: 원 단위 }
    NewOrder:
      type: object
      required: [tableNumber, items]
      properties:
        tableNumber: { type: integer, minimum: 1 }
        items:
          type: array
          minItems: 1
          description: 같은 menuItemId는 한 번만 넣을 수 있다
          items:
            type: object
            required: [menuItemId, quantity]
            properties:
              menuItemId: { type: integer }
              quantity: { type: integer, minimum: 1 }
    OrderStatus:
      type: string
      enum: [접수, 준비중, 완료]
    Order:
      type: object
      required: [id, tableNumber, items, totalPrice, status, orderedAt]
      properties:
        id: { type: integer }
        tableNumber: { type: integer }
        items:
          type: array
          items:
            type: object
            required: [menuItemId, name, quantity]
            properties:
              menuItemId: { type: integer }
              name: { type: string, description: 서버가 붙인 메뉴 이름 }
              quantity: { type: integer }
        totalPrice: { type: integer, description: 원 단위. 서버가 계산한다 }
        status: { $ref: "#/components/schemas/OrderStatus" }
        orderedAt: { type: string, format: date-time, description: UTC }
    Error:
      type: object
      required: [message]
      properties:
        message: { type: string, description: 거절하거나 실패한 이유 }
  responses:
    BadRequest:
      description: 잘못된 요청. 아무것도 저장하거나 바꾸지 않는다
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
    ServerError:
      description: 저장소 오류 등 서버 문제
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
```

### 요청 예시

장바구니 주문과 바로 주문은 같은 형태를 쓴다. 바로 주문은 항목이 하나이고 수량이 1이다.

```json
{ "tableNumber": 3, "items": [{ "menuItemId": 1, "quantity": 2 }, { "menuItemId": 4, "quantity": 1 }] }
```

## 저장된 주문 (C5)

U3은 U1이 저장한 주문의 상태만 바꾼다.

```yaml
shared-schema:
  entity: Order
  owner: u1-single-order
  fields_used_by_u3:
    id: 정수. 상태를 바꿀 주문을 찾는 값
    status: 접수, 준비중, 완료 중 하나. U3이 바꾸는 유일한 값
  written_by:
    u1-single-order: 주문을 만들 때 모든 값을 저장한다. status는 접수로 시작한다
    u3-order-status: status만 바꾼다
  read_by: [u1-single-order, u3-order-status]
  rules:
    - 테이블과 열 이름은 U1의 Functional Design에서 정한다
    - U1이 만드는 저장 구조는 처음부터 세 상태를 모두 담을 수 있어야 한다
```

## 오류와 재시도

| 상황 | 응답 | 화면 동작 |
|---|---|---|
| JSON이 아닌 본문, 빠진 값, 정수가 아닌 테이블 번호·수량·메뉴 번호(`1.5` 포함), 1보다 작은 테이블 번호나 수량, 빈 항목, 없는 메뉴, 같은 메뉴 중복 | 400, 저장하지 않음 | 실패했다고 알린다 |
| 세 상태가 아닌 값 | 400, 기존 상태 유지 | 실패했다고 알린다 |
| 없는 주문, 정수가 아닌 주문 번호 | 404 | 실패했다고 알린다 |
| 저장소 오류 | 500 | 실패했다고 알린다 |
| 서버에 연결할 수 없음 | 응답 없음 | 실패했다고 알린다 |

- 숫자는 JSON 숫자만 받는다. `"3"` 같은 문자열은 거절한다.
- 화면은 실패한 요청을 자동으로 다시 보내지 않는다. 같은 주문이 두 번 저장되는 일을 막기 위해서다. 손님이나 운영자가 다시 누른다.
- 인증은 없다. `IDEA.md`가 로그인·인증을 제외했고 로컬에서만 실행하기 때문이다. 모든 입력은 서버가 검사한다.

## 정한 이유와 다른 방법

| 정한 것 | 이유 | 고르지 않은 방법 |
|---|---|---|
| 목록 API는 모든 주문을 최신순으로 주고, 정렬과 숨기기는 화면이 한다 | U3이 U1의 API를 바꾸지 않아도 되고, 보기 설정을 바꿀 때 다시 요청하지 않는다 | 정렬과 숨기기 조건을 요청에 넣기. 주문이 아주 많을 때 유리하지만 지금 범위에는 필요 없다 |
| 상태 값은 `접수`, `준비중`, `완료`를 그대로 쓴다 | 문서, 저장된 값, 화면이 같은 말을 써서 바꿔 주는 코드가 필요 없다 | 영문 값을 쓰고 화면에서 바꾸기. 다국어를 지원한다면 유리하다 |
| 상태만 바꾸는 주소를 따로 둔다 | 주문의 다른 값은 바꿀 수 없다는 것이 분명하다 | 주문 전체를 수정하는 API |

## 계약 관리 규칙

- 각 계약은 표의 Owner 단위가 관리한다. 다른 단위가 형태를 바꿔야 하면 이 문서를 먼저 고친다.
- 값을 더하는 변경은 해도 된다. 화면은 모르는 값을 무시하고, 서버도 요청에 섞인 모르는 값(예: 화면이 보낸 총액)을 무시한다.
- 값을 없애거나 뜻을 바꿀 때는 그 API를 쓰는 화면을 같은 변경에서 함께 고친다. 앱 하나로 실행하므로 버전을 나누지 않는다.

## Open questions

| Contract | Question | Blocks |
|---|---|---|
| None. | - | - |
