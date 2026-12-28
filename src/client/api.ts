import type { MenuItem, NewOrder, Order } from '../shared/types.ts';

/** 화면이 열릴 때 불러오는 데이터의 상태 */
export type Loadable<T> =
  { status: 'loading' } | { status: 'failed' } | { status: 'ready'; data: T };

export interface OrderResult {
  isSuccess: boolean;
  message: string;
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const response = await request('/api/menus');
  return (await response.json()) as MenuItem[];
}

export async function fetchOrders(): Promise<Order[]> {
  const response = await request('/api/orders');
  return (await response.json()) as Order[];
}

/** 메뉴 하나를 수량 1로 주문하고 화면에 보여줄 결과를 돌려준다. 실패해도 다시 보내지 않는다. */
export async function orderNow(tableNumber: number, menuItem: MenuItem): Promise<OrderResult> {
  try {
    await sendOrder({ tableNumber, items: [{ menuItemId: menuItem.id, quantity: 1 }] });
    return { isSuccess: true, message: `${menuItem.name} 1개 주문이 접수되었습니다.` };
  } catch (error) {
    console.error('주문을 보내지 못했습니다.', error);
    return { isSuccess: false, message: '주문하지 못했습니다. 다시 시도해 주세요.' };
  }
}

async function sendOrder(order: NewOrder): Promise<void> {
  await request('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
}

/** 전에 받은 응답을 다시 쓰지 않고 서버에 요청한다. 성공 응답이 아니면 오류를 던진다. */
async function request(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, { ...init, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`${url} 요청이 ${response.status}로 실패했습니다: ${await response.text()}`);
  }
  return response;
}
