# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

- 풀 리퀘스트는 사용자가 결과를 승인하면 AI가 직접 merge commit으로 `main`에 합친다. (learned 2026-12-28) <!-- cid:261228-table-order:delivery-planning:b6f659cb4670cbe392e431906d31cd68a9a8b763dcce11d90cd7cdc72fb44d67 -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER `IDEA.md` 기준 구현에 배포, 인프라 설계, CI 파이프라인을 포함한다. 실행은 로컬에서만 한다. (`IDEA.md` "만들지 않는 것", "기술과 실행 환경") (affirmed 2026-12-28)

- NEVER `IDEA.md` 기준 구현에 "만들지 않는 것" 목록의 나머지 항목(로그인·인증, 메뉴 관리, 결제, 실시간 갱신 등)을 포함한다. (`IDEA.md` "만들지 않는 것") (affirmed 2026-12-28)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS 테이블 주문 웹 앱은 Bun 런타임, Express REST API, `bun:sqlite` 저장소, React(Vite) 프론트엔드 앱 하나로 구현한다. (`IDEA.md` "기술과 실행 환경") (affirmed 2026-12-28)

- ALWAYS 기능 줄기 1을 화면부터 저장소, 관리자 화면까지 동작하게 만들어 확인한 뒤 기능 줄기 2와 3을 구현한다. (`IDEA.md` "기능과 구현 순서") (affirmed 2026-12-28)

- ALWAYS 테스트는 `bun test`를 사용하는 `minimal` 전략으로 핵심 흐름을 검증한다. (`IDEA.md` "검증과 완료 기준") (affirmed 2026-12-28)

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
