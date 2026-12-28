import type { Order } from '../shared/types.ts';
import { OrderCard } from './OrderCard.tsx';

/** 주문을 받은 순서대로 보여준다. 최신순 정렬은 서버가 한다. */
export function OrderList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return <p className="notice">아직 주문이 없습니다.</p>;
  }
  return (
    <ul className="card-list" data-testid="order-list">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </ul>
  );
}
