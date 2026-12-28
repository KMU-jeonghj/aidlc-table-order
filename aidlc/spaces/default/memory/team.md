# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- **Changes reach main**: by pull request
- 우리는 기능 줄기마다 브랜치를 하나 만들고, 풀 리퀘스트로 `main`에 합친다.
- 우리는 워크플로 단계가 승인될 때마다 그 단계의 결과를 작업 브랜치에 커밋한다. 푸시는 요청받았을 때만 한다.
- 커밋 메시지는 저장소의 기존 커밋 형식(`Docs: …`, `Chore: …`처럼 영문 분류 뒤에 한국어 제목)을 따른다.

## Walking Skeleton

- 우리는 처음부터 끝까지 이어지는 가장 얇은 버전을 먼저 만들고 확인한 뒤 나머지를 만든다.
- 이 프로젝트에서 얇은 버전은 기능 줄기 1(메뉴 보고 한 개 주문하기)이며, 화면 → API → 저장소 → 관리자 화면까지 동작해야 한다.
- 손님 화면에서 메뉴 하나를 주문한 뒤 관리자 화면을 새로고침해 그 주문이 테이블 번호와 함께 보이면 확인된 것으로 본다.
- 기능 줄기 2와 3은 1에만 의존하고 서로는 의존하지 않는다.

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: 인터뷰 Q3에서 코드를 먼저 만들고 각 부분이 끝날 때마다 바로 테스트를 작성하기로 정했다.
- **Ordering**: 코드의 각 부분을 구현한 직후 그 부분의 테스트를 작성해 실행하고, 그다음 부분으로 넘어간다.
- 테스트는 `bun test`로 핵심 흐름만 검증하는 `minimal` 전략을 따른다.
- 테스트와 함께 빌드와 로컬 실행도 확인한다.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- 우리는 로컬에서만 실행한다. 배포 환경과 CI 파이프라인은 두지 않는다.

## Code Style

- 코드는 TypeScript로 쓴다.
- 코드 모양은 Prettier로 정리하고, 실수는 ESLint로 검사한다.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
