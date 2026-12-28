<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-28T07:16:40Z — 순서와 팀은 묻지 않았다. IDEA.md가 순서를 정했고 외부 의존이 없다. 브랜치와 합치는 방법만 물었다.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-28T07:16:40Z — 전체 확인(Build and Test)은 U3 브랜치에서 하기로 했다. 풀 리퀘스트를 하나 줄이고, 합치기 전에 전체가 확인된다.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-28T07:16:40Z — 완료 확인 명령은 아직 실행할 코드가 없어 정하지 않았다. U1에서 검사 명령을 만든 뒤 정한다.
