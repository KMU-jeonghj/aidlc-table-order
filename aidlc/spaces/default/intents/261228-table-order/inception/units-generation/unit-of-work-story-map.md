# 요구사항별 작업 단위

사용자 스토리 단계는 제외했으므로 `requirements.md`의 기능 번호로 연결한다.

| FR | 내용 | Unit ID | Directory |
|---|---|---|---|
| FR1.1 | 초기 메뉴를 한 번만 저장 | U1 | u1-single-order |
| FR1.2 | 메뉴 이름과 가격 표시 | U1 | u1-single-order |
| FR2.1 | 주소의 테이블 번호를 주문에 붙임 | U1 | u1-single-order |
| FR2.2 | 잘못된 테이블 번호면 안내 문구 표시 | U1 | u1-single-order |
| FR2.3 | 서버도 잘못된 테이블 번호 거절 | U1 | u1-single-order |
| FR3.1 | "바로 주문"으로 1개 주문 | U1 | u1-single-order |
| FR3.2 | 주문 결과 안내 | U1 | u1-single-order |
| FR4.1 | 주문 저장 항목 | U1 | u1-single-order |
| FR4.2 | 새 주문은 `접수` | U1 | u1-single-order |
| FR4.3 | 서버가 총액 계산 | U1 | u1-single-order |
| FR4.4 | 잘못된 주문 거절 | U1 | u1-single-order |
| FR5.1 | 관리자 주문 목록 표시 | U1 | u1-single-order |
| FR5.2 | 새로고침하면 새 주문이 보임 | U1 | u1-single-order |
| FR5.3 | 기본은 최신순 | U1 | u1-single-order |
| FR6.1 | "담기" 버튼 | U2 | u2-cart-order |
| FR6.2 | 수량 늘리기와 줄이기 | U2 | u2-cart-order |
| FR6.3 | 담긴 메뉴, 수량, 총액 표시 | U2 | u2-cart-order |
| FR7.1 | 장바구니 전체를 주문 하나로 | U2 | u2-cart-order |
| FR7.2 | 성공하면 비우고 실패하면 유지 | U2 | u2-cart-order |
| FR7.3 | 빈 장바구니는 주문 불가 | U2 | u2-cart-order |
| FR7.4 | "바로 주문"은 장바구니를 바꾸지 않음 | U2 | u2-cart-order |
| FR8.1 | 아무 상태로나 변경 | U3 | u3-order-status |
| FR8.2 | 바꾼 상태 저장 | U3 | u3-order-status |
| FR8.3 | 잘못된 상태 변경 거절 | U3 | u3-order-status |
| FR9.1 | 새로고침 버튼 | U3 | u3-order-status |
| FR9.2 | 새로고침해도 보기 설정 유지 | U3 | u3-order-status |
| FR10.1 | 정렬 선택 | U3 | u3-order-status |
| FR10.2 | `완료` 숨기기와 함께 보기 | U3 | u3-order-status |
| FR10.3 | 설정 조합과 기본값 | U3 | u3-order-status |

## 여러 단위에 걸친 요구사항

없다. 같은 메뉴가 두 항목 이상으로 나뉜 주문의 거절(ADR-004)도 다른 주문 검사와 함께 U1에 둔다.

## 단위 안의 구현 순서

각 부분을 구현한 직후 그 부분의 테스트를 작성해 실행한다.

- **U1**: 기본 구성 → 메뉴 저장과 목록 API → 주문 저장과 목록 API → 손님 화면 → 관리자 화면 → 처음부터 끝까지 확인
- **U2**: 장바구니 계산 → 장바구니 화면과 주문 → 여러 항목 주문 확인
- **U3**: 상태 변경 API → 정렬과 숨기기 → 상태 변경과 새로고침 화면

## 빠짐 확인

`requirements.md`의 세부 기능 29개가 모두 단위에 연결됐다. U1 14개, U2 7개, U3 8개다.
