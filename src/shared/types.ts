// 서버와 화면이 주고받는 데이터. contract-summary.md의 스키마와 같다.

export interface MenuItem {
  id: number;
  name: string;
  /** 원 단위 */
  price: number;
}

export interface NewOrder {
  tableNumber: number;
  items: { menuItemId: number; quantity: number }[];
}

export type OrderStatus = '접수' | '준비중' | '완료';

export interface Order {
  id: number;
  tableNumber: number;
  items: { menuItemId: number; name: string; quantity: number }[];
  /** 원 단위. 서버가 계산한다 */
  totalPrice: number;
  status: OrderStatus;
  /** UTC 시각(ISO 8601) */
  orderedAt: string;
}
