<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-28T07:30:00Z — 질문 없이 진행. 저장 유지(앱을 다시 켜도 주문이 남음), 초기 메뉴 5개, 화면 문구를 설계 결정으로 적고 코드 계획 승인 때 함께 보여준다.
- 2026-12-28T07:30:00Z — `/table/03`처럼 0으로 시작하는 번호는 유효하지 않은 것으로 봤다. 같은 테이블에 주소가 둘 생기지 않게 하려는 것이다.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
