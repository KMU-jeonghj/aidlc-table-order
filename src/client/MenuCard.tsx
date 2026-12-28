import type { MenuItem } from '../shared/types.ts';
import { formatPrice } from './format.ts';

interface MenuCardProps {
  menuItem: MenuItem;
  isOrderDisabled: boolean;
  onOrderNow: (menuItem: MenuItem) => void;
}

export function MenuCard({ menuItem, isOrderDisabled, onOrderNow }: MenuCardProps) {
  return (
    <li className="card menu-card" data-testid={`menu-card-${menuItem.id}`}>
      <div>
        <h2 className="menu-card-name">{menuItem.name}</h2>
        <p className="menu-card-price">{formatPrice(menuItem.price)}</p>
      </div>
      <button
        type="button"
        className="button"
        data-testid="menu-card-order-now-button"
        aria-label={`${menuItem.name} 바로 주문`}
        disabled={isOrderDisabled}
        onClick={() => onOrderNow(menuItem)}
      >
        바로 주문
      </button>
    </li>
  );
}
