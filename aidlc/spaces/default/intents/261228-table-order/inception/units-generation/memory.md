<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-28T06:58:42Z — 질문과 분해 계획 확인을 따로 묻지 않았다. IDEA.md가 작업 분해를 그대로 채택하라고 정했고, 결과는 승인 때 확인받는다.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-28T06:58:42Z — 주문 API는 U1부터 항목 목록을 받는다. U2에서 요청 형태를 바꾸지 않기 위해서다. 같은 메뉴 중복 검사도 검토 뒤 U1으로 옮겼다.
- 2026-12-28T06:58:42Z — 처음에는 세 단위의 종류를 모두 service로 뒀다가 검토 뒤 종류를 비웠다. 문서가 하나씩 늘지만 화면 설계를 적을 곳이 생긴다.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
