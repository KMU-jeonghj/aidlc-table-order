import type { Order } from '../shared/types.ts';
import { formatOrderedAt, formatPrice } from './format.ts';

export function OrderCard({ order }: { order: Order }) {
  return (
    <li className="card" data-testid={`order-card-${order.id}`}>
      <div className="order-card-header">
        <h2 className="order-card-table">테이블 {order.tableNumber}</h2>
        <span className="order-card-status">{order.status}</span>
      </div>
      <ul className="order-card-items">
        {order.items.map((item) => (
          <li key={item.menuItemId}>
            {item.name} {item.quantity}개
          </li>
        ))}
      </ul>
      <div className="order-card-footer">
        <time className="order-card-time" dateTime={order.orderedAt}>
          {formatOrderedAt(order.orderedAt)}
        </time>
        <span className="order-card-total">{formatPrice(order.totalPrice)}</span>
      </div>
    </li>
  );
}
