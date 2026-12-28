# 작업 단위 의존 관계

`requirements.md` C3과 `IDEA.md`에 따라 U2와 U3은 U1에만 의존하고 서로는 의존하지 않는다. 구성 요소 이름은 `components.md`를 따른다.

```yaml
units:
  - name: u1-single-order
    depends_on: []
  - name: u2-cart-order
    depends_on: [u1-single-order]
  - name: u3-order-status
    depends_on: [u1-single-order]
```

```mermaid
graph TD
  U1["U1 메뉴 보고 한 개 주문하기"]
  U2["U2 장바구니로 여러 개 주문하기"]
  U3["U3 주문 상태 바꾸기"]
  U2 -->|"의존"| U1
  U3 -->|"의존"| U1
```

<!-- Text fallback: U2(장바구니)와 U3(주문 상태)은 각각 U1(한 개 주문)에 의존한다. U2와 U3 사이에는 의존이 없다. -->

## 의존하는 이유와 연결 지점

| 의존 | 이유 | 연결 지점 |
|---|---|---|
| U2 → U1 | 앱의 기본 구성, 손님 화면, 메뉴 목록, 주문 API가 있어야 장바구니를 만들 수 있다 | 메뉴 목록 API, 주문 API(항목 목록 형태) |
| U3 → U1 | 저장된 주문과 관리자 화면이 있어야 상태를 바꿀 수 있다 | 주문 목록 API, 저장된 주문의 상태 |

모두 앱 안의 REST API와 같은 저장소로 연결된다. 이벤트는 쓰지 않는다.

## 함께 진행할 수 있는 단위

U1이 끝나면 U2와 U3은 어느 쪽을 먼저 해도 되고, 동시에 해도 된다.

- U2는 손님 화면을, U3은 관리자 화면과 상태 변경 API를 고친다. 서로의 코드가 없어도 빌드와 테스트가 통과해야 한다.
- `OrderManagement`에 코드를 더하는 단위는 U3뿐이다. U2는 U1의 주문 API를 그대로 쓰고 테스트만 더한다.
