import type { Database } from 'bun:sqlite';
import type { MenuItem } from '../shared/types.ts';

const INITIAL_MENU_ITEMS: Omit<MenuItem, 'id'>[] = [
  { name: '김치찌개', price: 8000 },
  { name: '비빔밥', price: 9000 },
  { name: '제육볶음', price: 10000 },
  { name: '계란말이', price: 6000 },
  { name: '식혜', price: 3000 },
];

/** 저장된 메뉴가 하나도 없을 때만 초기 메뉴를 한꺼번에 넣는다(BR1.1). */
export function seedMenuItems(database: Database): void {
  const insert = database.query('INSERT INTO menu_items (name, price) VALUES ($name, $price)');
  database.transaction(() => {
    if (listMenuItems(database).length > 0) {
      return;
    }
    for (const { name, price } of INITIAL_MENU_ITEMS) {
      insert.run({ name, price });
    }
  })();
}

/** 저장된 모든 메뉴를 저장된 순서로 돌려준다(BR1.2). */
export function listMenuItems(database: Database): MenuItem[] {
  return database.query<MenuItem, []>('SELECT id, name, price FROM menu_items ORDER BY id').all();
}

/** 메뉴 번호로 이름과 가격을 찾을 수 있게 돌려준다. */
export function getMenuItemsById(database: Database): Map<number, MenuItem> {
  return new Map(listMenuItems(database).map((menuItem) => [menuItem.id, menuItem]));
}
