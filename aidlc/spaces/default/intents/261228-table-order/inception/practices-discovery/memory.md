<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-28T06:32:09Z — IDEA.md가 이미 정한 세 영역(얇은 버전 먼저, `bun test` 최소 전략, 로컬 전용)은 Q1 하나로 묶어 확인받음; 신규 프로젝트는 다섯 영역을 모두 묻게 되어 있지만, 문서에 답이 있는 것을 따로 다시 묻지 않기 위함

## Deviations
- 2026-12-28T06:32:09Z — `practices-discovery`를 `requirements-analysis`보다 먼저 실행; IDEA.md의 순서와 다르지만 단계 순서는 고정이며, 계획 승인 전에 알림

<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-12-28T06:36:00Z — PR을 합칠 때 squash로 할지 일반 merge로 할지 미정; squash면 단계별 커밋이 `main`에서 하나로 합쳐지므로 첫 PR 전에 확인 필요
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
