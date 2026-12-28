import type { MenuItem } from '../shared/types.ts';
import { MenuCard } from './MenuCard.tsx';

interface MenuListProps {
  menuItems: MenuItem[];
  isOrderDisabled: boolean;
  onOrderNow: (menuItem: MenuItem) => void;
}

export function MenuList({ menuItems, isOrderDisabled, onOrderNow }: MenuListProps) {
  return (
    <ul className="card-list" data-testid="menu-list">
      {menuItems.map((menuItem) => (
        <MenuCard
          key={menuItem.id}
          menuItem={menuItem}
          isOrderDisabled={isOrderDisabled}
          onOrderNow={onOrderNow}
        />
      ))}
    </ul>
  );
}
