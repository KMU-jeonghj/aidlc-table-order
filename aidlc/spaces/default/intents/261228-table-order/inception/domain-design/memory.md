<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-28T06:49:57Z — 질문 없이 진행했다. 구성 요소를 나누는 데 필요한 조건은 IDEA.md와 승인된 요구사항에 이미 있고, 나누는 방식은 승인 때 고를 수 있게 비교로 남겼다.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

- 2026-12-28T06:49:57Z — 메뉴 이름과 가격을 주문 항목에 복사하지 않았다. 메뉴 수정 기능이 범위 밖이라 단순한 쪽을 골랐고, 그 기능이 생기면 다시 봐야 한다.

## Open questions
- 2026-12-28T06:49:57Z — 상태를 바꾼 직후의 화면 동작, 장바구니 주문 결과 문구, 재시작 뒤 주문 유지, 초기 메뉴 구성은 Functional Design에서 정한다.
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
