# 구성 요소

`requirements.md`의 기능 요구사항(FR1~FR10)을 맡을 코드 단위와, 각 데이터를 누가 소유하는지 정한다. 기술 제약과 코드 스타일은 `team-practices.md`를 따른다.

## Component Catalogue

```yaml
components:
  - name: MenuCatalog
    summary: 메뉴를 보관하고 알려준다
    behaviour: >
      저장된 메뉴가 하나도 없을 때만 미리 정한 메뉴를 넣는다. 다시 실행해도 메뉴가 중복되지 않는다.
      메뉴는 읽기만 할 수 있고, 등록·수정·삭제 기능은 제공하지 않는다.
    responsibilities:
      - 초기 메뉴 저장
      - 전체 메뉴 목록 제공
      - 메뉴 식별자로 이름과 가격 제공
    depends_on: []
    dependents:
      - component: OrderManagement
        interaction: 주문할 메뉴가 있는지 확인하고 가격을 얻는다. 주문 목록에 붙일 메뉴 이름을 얻는다
      - component: CustomerScreen
        interaction: 화면에 보여줄 메뉴 목록을 얻는다
    external_dependencies:
      - name: SQLite (bun:sqlite)
        kind: database
        purpose: 메뉴 저장
    entities:
      - name: MenuItem
        identifier: id
        attributes: [id, name, price]

  - name: OrderManagement
    summary: 주문을 검사해 저장하고, 목록과 상태를 관리한다
    behaviour: >
      테이블 번호, 항목, 수량, 메뉴 존재 여부를 검사하고, 하나라도 잘못되면 주문 전체를 거절해 저장하지 않는다.
      같은 메뉴가 두 항목 이상으로 나뉘어 들어온 주문도 잘못된 요청으로 보고 전체를 거절한다.
      총액은 화면이 보낸 값을 쓰지 않고 MenuCatalog의 가격으로 계산한다.
      주문 목록을 줄 때 각 항목에 MenuCatalog에서 얻은 메뉴 이름을 붙인다.
      새 주문은 접수 상태로 시작하고, 세 상태 사이는 어느 방향으로나 바꿀 수 있다.
      세 상태가 아닌 값이나 없는 주문에 대한 변경은 거절하고 기존 상태를 유지한다.
    responsibilities:
      - 주문 요청 검사
      - 총액 계산
      - 주문과 주문 항목을 함께 저장
      - 메뉴 이름을 붙인 주문 목록 제공
      - 주문 상태 변경
    depends_on:
      - component: MenuCatalog
        interaction: 주문할 메뉴가 있는지 확인하고 가격을 얻는다. 주문 목록에 붙일 메뉴 이름을 얻는다
        style: sync
    dependents:
      - component: CustomerScreen
        interaction: 바로 주문과 장바구니 주문을 보낸다
      - component: AdminScreen
        interaction: 주문 목록을 얻고 상태 변경을 요청한다
    external_dependencies:
      - name: SQLite (bun:sqlite)
        kind: database
        purpose: 주문과 주문 항목 저장
    entities:
      - name: Order
        identifier: id
        attributes: [id, tableNumber, items, totalPrice, status, orderedAt]
      - name: OrderItem
        identifier: orderId + menuItemId
        attributes: [orderId, menuItemId, quantity]
        references:
          - entity: MenuItem
            owned_by: MenuCatalog
            relationship: 주문 항목 하나는 메뉴 하나를 가리킨다

  - name: CustomerScreen
    summary: 손님이 메뉴를 보고 주문하는 화면 (/table/{테이블 번호})
    behaviour: >
      주소의 테이블 번호가 1 이상의 정수가 아니면 메뉴 대신 안내 문구를 보여준다.
      바로 주문은 메뉴 1개짜리 주문을 보내며 장바구니를 바꾸지 않는다.
      장바구니는 화면을 열어 둔 동안만 유지하고, 주문이 성공하면 비우고 실패하면 그대로 둔다.
      장바구니에 보이는 총액은 확인용이며, 저장되는 총액은 OrderManagement가 정한다.
    responsibilities:
      - 주소의 테이블 번호 확인
      - 메뉴 목록 표시
      - 바로 주문
      - 장바구니 담기, 수량 변경, 총액 표시, 한 번에 주문
      - 주문 결과 안내
    depends_on:
      - component: MenuCatalog
        interaction: 화면에 보여줄 메뉴 목록을 얻는다
        style: sync
      - component: OrderManagement
        interaction: 바로 주문과 장바구니 주문을 보낸다
        style: sync
    dependents: []
    entities:
      - name: CartItem
        identifier: menuItemId
        attributes: [menuItemId, quantity]
        references:
          - entity: MenuItem
            owned_by: MenuCatalog
            relationship: 장바구니 항목 하나는 메뉴 하나를 가리킨다

  - name: AdminScreen
    summary: 운영자가 주문을 확인하고 상태를 바꾸는 화면 (/admin)
    behaviour: >
      자동으로 갱신하지 않고, 화면을 열거나 새로고침 버튼을 누를 때 목록을 불러온다.
      정렬(최신순, 테이블별)과 완료 주문 표시(숨김, 포함)를 따로 고를 수 있고, 기본값은 최신순과 숨김이다.
      새로고침 버튼을 눌러도 고른 보기 설정은 유지한다. 보기 설정은 저장하지 않는다.
      목록을 불러오거나 상태를 바꾸는 데 실패하면 화면에 알린다.
    responsibilities:
      - 주문 목록 표시
      - 정렬과 완료 주문 숨기기
      - 상태 변경 요청
      - 새로고침 버튼
      - 목록 불러오기와 상태 변경 실패 안내
    depends_on:
      - component: OrderManagement
        interaction: 주문 목록을 얻고 상태 변경을 요청한다
        style: sync
    dependents: []
    entities: []
```

## Component Diagram

```mermaid
graph TD
  CustomerScreen["CustomerScreen (손님 화면)"]
  AdminScreen["AdminScreen (관리자 화면)"]
  OrderManagement["OrderManagement (주문)"]
  MenuCatalog["MenuCatalog (메뉴)"]
  CustomerScreen -->|"메뉴 목록"| MenuCatalog
  CustomerScreen -->|"주문 보내기"| OrderManagement
  AdminScreen -->|"주문 목록, 상태 변경"| OrderManagement
  OrderManagement -->|"메뉴 확인, 가격, 이름"| MenuCatalog
```

<!-- Text fallback: 손님 화면은 메뉴(MenuCatalog)에서 목록을 얻고 주문(OrderManagement)에 주문을 보낸다. 관리자 화면은 주문(OrderManagement)에서 목록을 얻고 상태 변경을 요청한다. 주문(OrderManagement)은 메뉴(MenuCatalog)에서 메뉴 존재 여부와 가격을 확인하고, 주문 목록에 붙일 메뉴 이름을 얻는다. -->

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| MenuCatalog | 메뉴 보관과 제공 | - | OrderManagement, CustomerScreen | MenuItem |
| OrderManagement | 주문 검사, 저장, 목록, 상태 | MenuCatalog | CustomerScreen, AdminScreen | Order, OrderItem |
| CustomerScreen | 손님 화면과 장바구니 | MenuCatalog, OrderManagement | - | CartItem |
| AdminScreen | 관리자 화면과 보기 설정 | OrderManagement | - | - |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| MenuItem | MenuCatalog | id | id, name, price | - |
| Order | OrderManagement | id | id, tableNumber, items, totalPrice, status, orderedAt | - |
| OrderItem | OrderManagement | orderId + menuItemId | orderId, menuItemId, quantity | MenuItem |
| CartItem | CustomerScreen | menuItemId | menuItemId, quantity | MenuItem |

`CartItem`은 화면에만 있고 저장소에는 저장하지 않는다.

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| MenuCatalog | SQLite (`bun:sqlite`) | database | 메뉴 저장 |
| OrderManagement | SQLite (`bun:sqlite`) | database | 주문과 주문 항목 저장 |

## Rationale

| Component | 따로 둔 이유 |
|---|---|
| MenuCatalog | 처음 한 번 넣고 읽기만 하는 데이터다. 계속 쌓이고 바뀌는 주문과 수명이 다르다. |
| OrderManagement | 주문 규칙(검사, 총액, 상태)을 한곳에 모은다. 바로 주문과 장바구니 주문이 같은 규칙을 쓴다. |
| CustomerScreen | 쓰는 사람이 손님이고, 저장하지 않는 장바구니를 가진다. |
| AdminScreen | 쓰는 사람이 운영자이고, 보기 설정을 가진다. 손님 화면과 함께 바뀔 일이 없다. |

### 나누는 방식 비교

- **Option A - 메뉴, 주문, 손님 화면, 관리자 화면 4개**
  - 장점: 데이터마다 소유자가 하나이고, 기능 줄기 2(손님 화면)와 3(관리자 화면)이 화면 쪽에서 서로 겹치지 않는다.
  - 단점: 작은 앱치고 경계가 하나 더 많다.
  - 되돌리기: 쉽다. 메뉴와 주문을 나중에 합치면 된다.
- **Option B - 서버 하나, 화면 하나 2개**
  - 장점: 가장 단순하다.
  - 단점: 메뉴와 주문 규칙이 섞이고, 기능 줄기 2와 3이 같은 화면 코드를 고치게 된다.
  - 되돌리기: 보통이다. 나중에 나누려면 섞인 코드를 풀어야 한다.
- **Recommendation**: Option A. 2와 3이 서로 의존하지 않아야 한다는 조건을 구조로 지킬 수 있다.

**Alternatives Rejected**: Option B, 그리고 장바구니를 별도 구성 요소로 두는 방식. 자세한 이유는 `decisions.md`의 ADR-001과 ADR-002에 있다.
