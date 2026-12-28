# 규칙: 한 개 주문

`requirements.md`의 FR1~FR5를 판단할 수 있는 규칙으로 옮겼다. 거절할 때의 응답은 `contract-summary.md`를 따른다.

```yaml
rules:
  - id: BR1.1
    statement: 초기 메뉴는 저장된 메뉴가 하나도 없을 때만 넣는다
    category: policy
    applies_to: MenuItem
    trigger: 앱이 시작될 때
    logic: IF 저장된 메뉴가 0개 THEN 초기 메뉴를 모두 저장한다. 그 밖에는 아무것도 하지 않는다. 초기 메뉴는 전부 저장되거나 전혀 저장되지 않는다
    violation: 저장에 실패하면 앱을 시작하지 않고 이유를 알린다
    source: FR1.1
  - id: BR1.2
    statement: 손님 화면은 저장된 모든 메뉴의 이름과 가격을 저장된 순서로 보여준다
    category: policy
    applies_to: MenuItem
    trigger: 손님 화면을 열 때
    logic: IF 테이블 번호가 유효 THEN 모든 메뉴를 보여준다
    violation: 불러오지 못하면 실패했다고 알린다
    source: FR1.2
  - id: BR2.1
    statement: 주소의 테이블 번호는 1 이상의 정수를 0으로 시작하지 않는 숫자로만 적은 것이어야 한다
    category: validation
    applies_to: 손님 화면 주소
    trigger: 손님 화면을 열 때
    logic: IF 값이 없거나, 숫자가 아닌 글자가 있거나, 0으로 시작하거나, 정확히 다룰 수 없을 만큼 크다 THEN 유효하지 않다
    violation: 메뉴와 주문 버튼 대신 안내 문구를 보여준다
    source: FR2.2
  - id: BR2.2
    statement: 손님 화면에서 만드는 모든 주문에 주소의 테이블 번호를 붙인다
    category: policy
    applies_to: Order.tableNumber
    trigger: 주문을 보낼 때
    logic: 주문의 테이블 번호 = 주소의 테이블 번호
    violation: 해당 없음
    source: FR2.1
  - id: BR2.3
    statement: 서버는 테이블 번호가 1 이상의 정수인 주문만 받는다
    category: validation
    applies_to: Order.tableNumber
    trigger: 주문 요청을 받을 때
    logic: IF 테이블 번호가 1 이상의 정수가 아니거나, 정확히 다룰 수 없을 만큼 크다 THEN 거절한다. 수량(BR4.2)과 메뉴 번호(BR4.3)에도 같은 크기 기준을 쓴다
    violation: 400으로 거절하고 저장하지 않는다
    source: FR2.3
  - id: BR3.1
    statement: 바로 주문은 고른 메뉴 하나를 수량 1로 주문한다
    category: policy
    applies_to: Order
    trigger: 바로 주문 버튼을 누를 때
    logic: 항목 = 고른 메뉴 1개
    violation: 해당 없음
    source: FR3.1
  - id: BR3.2
    statement: 주문 결과를 손님 화면에 문구로 알린다
    category: policy
    applies_to: 손님 화면
    trigger: 주문 요청이 끝날 때
    logic: IF 저장됐다 THEN 접수됐다고 알린다 ELSE 실패했다고 알린다
    violation: 해당 없음
    source: FR3.2
  - id: BR4.1
    statement: 주문에는 항목이 하나 이상 있어야 한다
    category: validation
    applies_to: OrderItem
    trigger: 주문 요청을 받을 때
    logic: IF 항목 목록이 없거나 비어 있다 THEN 거절한다
    violation: 400으로 거절하고 저장하지 않는다
    source: FR4.4
  - id: BR4.2
    statement: 수량은 1 이상의 정수여야 한다
    category: validation
    applies_to: OrderItem.quantity
    trigger: 주문 요청을 받을 때
    logic: IF 수량이 1 이상의 정수가 아니다 THEN 거절한다
    violation: 400으로 거절하고 저장하지 않는다
    source: FR4.4
  - id: BR4.3
    statement: 저장된 메뉴만 주문할 수 있다
    category: validation
    applies_to: OrderItem.menuItemId
    trigger: 주문 요청을 받을 때
    logic: IF 메뉴 번호에 해당하는 메뉴가 없다 THEN 거절한다
    violation: 400으로 거절하고 저장하지 않는다
    source: FR4.4
  - id: BR4.4
    statement: 한 주문에서 같은 메뉴는 한 항목으로만 넣을 수 있다
    category: validation
    applies_to: OrderItem
    trigger: 주문 요청을 받을 때
    logic: IF 같은 메뉴 번호가 두 번 이상 나온다 THEN 거절한다
    violation: 400으로 거절하고 저장하지 않는다
    source: FR4.4 (ADR-004)
  - id: BR4.5
    statement: 총액은 서버가 저장된 메뉴 가격으로 계산한다
    category: calculation
    applies_to: Order.totalPrice
    trigger: 주문을 저장할 때
    logic: 총액 = 각 항목의 메뉴 가격 × 수량을 모두 더한 값. 요청에 총액이 있어도 무시한다
    violation: 정확히 다룰 수 없을 만큼 큰 총액이면 400으로 거절한다
    source: FR4.3
  - id: BR4.6
    statement: 새 주문의 상태는 접수이고 주문 시각은 서버가 정한다
    category: policy
    applies_to: Order.status, Order.orderedAt
    trigger: 주문을 저장할 때
    logic: 상태 = 접수, 주문 시각 = 저장하는 때의 서버 시각
    violation: 해당 없음
    source: FR4.2
  - id: BR4.7
    statement: 주문과 항목은 전부 저장되거나 전혀 저장되지 않으며, 저장된 주문은 앱을 다시 켜도 남는다
    category: constraint
    applies_to: Order, OrderItem
    trigger: 주문을 저장할 때
    logic: IF 일부라도 저장하지 못했다 THEN 전부 되돌린다
    violation: 500으로 알린다
    source: FR4.1
  - id: BR5.1
    statement: 관리자 화면은 주문마다 테이블 번호, 메뉴 이름과 수량, 총액, 상태, 주문 시각을 보여준다
    category: policy
    applies_to: Order
    trigger: 관리자 화면을 열 때
    logic: 서버가 항목마다 메뉴 이름을 붙여 모든 주문을 준다
    violation: 불러오지 못하면 실패했다고 알린다
    source: FR5.1
  - id: BR5.2
    statement: 주문은 최신순으로 보여준다
    category: policy
    applies_to: Order
    trigger: 주문 목록을 줄 때
    logic: 주문 시각이 늦은 것부터. 시각이 같으면 번호가 큰 것부터
    violation: 해당 없음
    source: FR5.3
  - id: BR5.3
    statement: 관리자 화면을 열거나 브라우저로 새로고침할 때마다 저장된 주문을 새로 불러온다
    category: policy
    applies_to: 관리자 화면
    trigger: 관리자 화면을 열 때
    logic: 전에 받은 목록을 다시 쓰지 않고 서버에서 새로 받는다
    violation: 불러오지 못하면 실패했다고 알린다
    source: FR5.2
```

## 요약

| ID | 규칙 | 종류 | 출처 |
|---|---|---|---|
| BR1.1 | 메뉴가 없을 때만 초기 메뉴 저장 | policy | FR1.1 |
| BR1.2 | 모든 메뉴의 이름과 가격 표시 | policy | FR1.2 |
| BR2.1 | 주소의 테이블 번호 확인 | validation | FR2.2 |
| BR2.2 | 주문에 테이블 번호 붙이기 | policy | FR2.1 |
| BR2.3 | 서버도 테이블 번호 확인 | validation | FR2.3 |
| BR3.1 | 바로 주문은 메뉴 1개 | policy | FR3.1 |
| BR3.2 | 주문 결과 알리기 | policy | FR3.2 |
| BR4.1 | 빈 주문 거절 | validation | FR4.4 |
| BR4.2 | 잘못된 수량 거절 | validation | FR4.4 |
| BR4.3 | 없는 메뉴 거절 | validation | FR4.4 |
| BR4.4 | 같은 메뉴 중복 거절 | validation | FR4.4 |
| BR4.5 | 서버가 총액 계산 | calculation | FR4.3 |
| BR4.6 | 접수 상태와 서버 시각 | policy | FR4.2 |
| BR4.7 | 전부 저장하거나 전혀 저장하지 않기, 다시 켜도 유지 | constraint | FR4.1 |
| BR5.1 | 주문 정보 표시 | policy | FR5.1 |
| BR5.2 | 최신순 | policy | FR5.3 |
| BR5.3 | 열 때마다 새로 불러오기 | policy | FR5.2 |
