# Practices Discovery 질문

IDEA.md에서 이미 정한 내용은 Q1에서 한 번에 확인하고, 정해지지 않은 것만 Q2~Q4에서 묻습니다.

## Q1. What your documents already answer

IDEA.md가 이미 정한 작업 방식입니다. 이대로 적용해도 되는지 확인합니다.

- **처음부터 끝까지 이어지는 얇은 버전을 먼저 만들까요?** (walking skeleton: 화면부터 저장소까지 한 번에 동작하는 최소 버전을 먼저 만들어, 각 부분이 연결되는지 확인하는 방식) → 네. "화면 → API → 저장소 → 관리자 화면까지 끝까지 동작하는 가장 얇은 버전을 먼저 구현하고 확인한다." (IDEA.md, 기능과 구현 순서 1)
- **테스트는 어떤 도구로 얼마나 만들까요?** → `bun test`로 핵심 흐름만. "`bun test`를 사용하는 최소 테스트 전략" (IDEA.md, 기술과 실행 환경)
- **어디에 배포할까요?** → 배포하지 않고 로컬에서만 실행, CI 없음. "로컬에서만 실행", 만들지 않는 것: "결제, 배포", "CI 파이프라인" (IDEA.md)

A. All correct
B. Some need changing (say which and how)
X. Other (please specify)

[Answer]: A

## Q2. [개발자] 변경을 main에 반영하는 방식

지금은 `main` 브랜치 하나에 직접 커밋하고 있습니다. 앞으로 만들 코드와 작업 기록을 어떻게 `main`에 넣을지 정합니다.

A. `main`에 바로 커밋 (혼자 하는 작은 프로젝트에 가장 단순함)
B. 기능 줄기마다 브랜치를 만들고 pull request로 `main`에 합치기 (변경 내역을 기능별로 볼 수 있음)
X. Other (please specify)

[Answer]: B

## Q3. [개발자] 테스트를 쓰는 시점

테스트 도구와 양은 IDEA.md에 있지만, 코드와 테스트 중 무엇을 먼저 쓸지는 정해져 있지 않습니다.

A. 코드를 먼저 만들고, 각 부분이 끝날 때마다 바로 테스트 작성 (test-after)
B. 실패하는 테스트를 먼저 쓰고, 통과하도록 코드 작성 (TDD)
X. Other (please specify)

[Answer]: A

## Q4. [개발자] 언어와 코드 스타일 도구

IDEA.md에는 Bun, Express, React(Vite)만 있고 TypeScript 사용 여부와 코드 정리 도구는 없습니다. 모든 코드에 적용되므로 먼저 정합니다.

A. TypeScript + Prettier(코드 모양 정리) + ESLint(실수 검사)
B. TypeScript + Prettier만 (설정을 최소로)
C. TypeScript만, 정리 도구 없음
D. JavaScript, 정리 도구 없음
X. Other (please specify)

[Answer]: A
