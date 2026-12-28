import { expect, test } from 'bun:test';
import { listMenuItems, seedMenuItems } from '../../src/server/menu-catalog.ts';
import { createTestDatabase } from './test-database.ts';

test('처음 시작하면 초기 메뉴 5개가 이름과 가격대로 들어간다', () => {
  const database = createTestDatabase();

  const menuItems = listMenuItems(database);

  expect(menuItems.map(({ name, price }) => ({ name, price }))).toEqual([
    { name: '김치찌개', price: 8000 },
    { name: '비빔밥', price: 9000 },
    { name: '제육볶음', price: 10000 },
    { name: '계란말이', price: 6000 },
    { name: '식혜', price: 3000 },
  ]);
});

test('저장된 메뉴가 있으면 다시 시작해도 메뉴가 늘거나 바뀌지 않는다', () => {
  const database = createTestDatabase();
  // 이름을 바꿔 두면 이름 중복 금지에 걸리지 않으므로, 다시 넣는 실수가 그대로 드러난다.
  database.run("UPDATE menu_items SET name = '옛 ' || name");
  const before = listMenuItems(database);

  seedMenuItems(database);

  expect(before).toHaveLength(5);
  expect(listMenuItems(database)).toEqual(before);
});
