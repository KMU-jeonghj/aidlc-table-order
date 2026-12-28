# 데이터: 한 개 주문

`components.md`의 `MenuCatalog`와 `OrderManagement`가 소유하는 데이터를 자세히 정한다. 근거는 `requirements.md` FR1, FR4와 `contract-summary.md`의 데이터 형태다.

```yaml
entities:
  - name: MenuItem
    owner: MenuCatalog
    description: 손님이 고를 수 있는 메뉴
    attributes:
      - { name: id, type: integer, required: true, unique: true, constraints: 저장할 때 자동으로 붙는 번호 }
      - { name: name, type: text, required: true, unique: true, constraints: 빈 값 불가 }
      - { name: price, type: integer, required: true, min: 1, constraints: 원 단위 }
    constraints:
      - 앱이 실행되는 동안 추가, 수정, 삭제하지 않는다

  - name: Order
    owner: OrderManagement
    description: 한 테이블에서 한 번에 넣은 주문
    attributes:
      - { name: id, type: integer, required: true, unique: true, constraints: 저장할 때 자동으로 붙으며 나중 주문일수록 크다 }
      - { name: tableNumber, type: integer, required: true, min: 1 }
      - { name: totalPrice, type: integer, required: true, min: 1, constraints: 원 단위. 서버가 계산한다 }
      - { name: status, type: text, required: true, default: 접수, allowed: [접수, 준비중, 완료] }
      - { name: orderedAt, type: datetime, required: true, constraints: 서버가 저장할 때의 시각(UTC) }
    constraints:
      - 주문 항목이 하나 이상 있어야 한다
      - 주문과 항목은 함께 저장되거나 함께 저장되지 않는다

  - name: OrderItem
    owner: OrderManagement
    description: 주문에 들어 있는 메뉴 하나와 수량
    attributes:
      - { name: orderId, type: integer, required: true, references: Order.id }
      - { name: menuItemId, type: integer, required: true, references: MenuItem.id }
      - { name: quantity, type: integer, required: true, min: 1 }
    constraints:
      - orderId와 menuItemId를 합친 값은 겹치지 않는다

relationships:
  - { from: Order, to: OrderItem, cardinality: 1 to 1..n, direction: 주문이 항목을 가진다 }
  - { from: OrderItem, to: MenuItem, cardinality: n to 1, direction: 항목이 메뉴를 가리킨다 }
```

## 요약

- 메뉴, 주문, 주문 항목 세 가지를 저장한다. 앱을 껐다 켜도 저장된 주문은 그대로 남는다.
- 상태는 처음부터 세 값을 모두 저장할 수 있게 둔다. U1에서는 `접수`만 쓰고, 바꾸는 기능은 U3에서 더한다.
- 주문 항목에는 메뉴 이름과 가격을 저장하지 않는다. 이름은 목록을 줄 때 메뉴에서 가져온다.

## 저장 이름

U3도 저장된 주문의 상태를 바꾸므로 이름을 여기서 정한다(`contract-summary.md` C5).

| 데이터 | 테이블 | 열 |
|---|---|---|
| MenuItem | `menu_items` | `id`, `name`, `price` |
| Order | `orders` | `id`, `table_number`, `total_price`, `status`, `ordered_at` |
| OrderItem | `order_items` | `order_id`, `menu_item_id`, `quantity` |

## 초기 메뉴

| 이름 | 가격(원) |
|---|---|
| 김치찌개 | 8,000 |
| 비빔밥 | 9,000 |
| 제육볶음 | 10,000 |
| 계란말이 | 6,000 |
| 식혜 | 3,000 |

`requirements.md` 인수 조건의 예시 금액(8,000원, 3,000원)을 그대로 확인할 수 있게 골랐다.
