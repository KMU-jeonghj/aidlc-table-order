# 담당

Bolt는 작업 단위 하나를 설계부터 테스트까지 만드는 한 번의 구현 과정이다. 순서와 완료 기준은 `bolt-plan.md`에 있다.

| Bolt | 작업 단위 | 만드는 쪽 | 확인하고 승인하는 쪽 |
|---|---|---|---|
| 1. 한 개 주문 | u1-single-order | AI (aidlc-developer-agent) | 사용자 |
| 2. 장바구니 | u2-cart-order | AI (aidlc-developer-agent) | 사용자 |
| 3. 주문 상태 | u3-order-status | AI (aidlc-developer-agent) | 사용자 |

팀 구성 단계는 이번 진행에 없으므로 AI가 모두 만드는 것으로 계획한다. 코드를 만들기 전에 코드 계획을, 만든 뒤에 결과를 사용자가 승인한다. 풀 리퀘스트는 사용자가 결과를 승인하면 AI가 합친다.
