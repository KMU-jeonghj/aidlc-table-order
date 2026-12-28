import type { Database } from 'bun:sqlite';
import { expect, test } from 'bun:test';
import { createOrder, InvalidOrderError, listOrders } from '../../src/server/order-management.ts';
import { createTestDatabase } from './test-database.ts';

// 초기 메뉴는 저장 순서대로 1번부터 번호가 붙는다.
const KIMCHI_STEW = 1;
const BIBIMBAP = 2;
const SIKHYE = 5;

function countRows(database: Database, table: 'orders' | 'order_items'): number {
  const row = database.query<{ count: number }, []>(`SELECT count(*) AS count FROM ${table}`).get();
  return row?.count ?? -1;
}

test('화면이 보낸 총액을 무시하고 서버가 계산해 접수 상태로 저장한다', () => {
  const database = createTestDatabase();
  const request = {
    tableNumber: 3,
    items: [
      { menuItemId: SIKHYE, quantity: 1 },
      { menuItemId: KIMCHI_STEW, quantity: 2 },
    ],
    totalPrice: 1,
    status: '완료',
  };

  const created = createOrder(database, request, new Date('2026-12-28T03:04:05.678Z'));

  expect(created).toEqual({
    id: 1,
    tableNumber: 3,
    items: [
      { menuItemId: SIKHYE, name: '식혜', quantity: 1 },
      { menuItemId: KIMCHI_STEW, name: '김치찌개', quantity: 2 },
    ],
    totalPrice: 19000,
    status: '접수',
    orderedAt: '2026-12-28T03:04:05.678Z',
  });
  expect(listOrders(database)).toEqual([created]);
});

test('잘못된 요청은 이유를 알리며 거절하고 저장하지 않는다', () => {
  const database = createTestDatabase();
  const item = { menuItemId: KIMCHI_STEW, quantity: 1 };
  const tooLarge = Number.MAX_SAFE_INTEGER + 1;
  const invalidRequests: [reason: string, request: unknown][] = [
    ['JSON 객체', undefined],
    ['JSON 객체', null],
    ['JSON 객체', [item]],
    ...[undefined, null, 0, -1, 1.5, '3', tooLarge].map((tableNumber): [string, unknown] => [
      '테이블 번호',
      { tableNumber, items: [item] },
    ]),
    ...[undefined, [], {}, [null], ['김치찌개']].map((items): [string, unknown] => [
      '하나 이상',
      { tableNumber: 3, items },
    ]),
    ...[undefined, null, 0, -1, 1.5, '1', tooLarge].map((quantity): [string, unknown] => [
      '수량',
      { tableNumber: 3, items: [item, { menuItemId: BIBIMBAP, quantity }] },
    ]),
    ...[undefined, null, 0, 1.5, '1', 999, tooLarge].map((menuItemId): [string, unknown] => [
      '없는 메뉴',
      { tableNumber: 3, items: [item, { menuItemId, quantity: 1 }] },
    ]),
    ['같은 메뉴', { tableNumber: 3, items: [item, item] }],
    [
      '총액',
      { tableNumber: 3, items: [{ menuItemId: KIMCHI_STEW, quantity: Number.MAX_SAFE_INTEGER }] },
    ],
  ];

  for (const [reason, request] of invalidRequests) {
    let caught: unknown;
    try {
      createOrder(database, request);
    } catch (error) {
      caught = error;
    }
    expect(caught, JSON.stringify(request)).toBeInstanceOf(InvalidOrderError);
    expect((caught as Error).message, JSON.stringify(request)).toContain(reason);
  }
  expect(countRows(database, 'orders')).toBe(0);
  expect(countRows(database, 'order_items')).toBe(0);
});

test('항목을 저장하다가 실패하면 주문과 앞선 항목도 남지 않는다', () => {
  const database = createTestDatabase();
  database.run(`
    CREATE TRIGGER fail_on_bibimbap BEFORE INSERT ON order_items
    WHEN NEW.menu_item_id = ${BIBIMBAP}
    BEGIN SELECT RAISE(ABORT, '저장 실패'); END
  `);
  const request = {
    tableNumber: 3,
    items: [
      { menuItemId: KIMCHI_STEW, quantity: 1 },
      { menuItemId: BIBIMBAP, quantity: 1 },
    ],
  };

  expect(() => createOrder(database, request)).toThrow('저장 실패');

  expect(countRows(database, 'orders')).toBe(0);
  expect(countRows(database, 'order_items')).toBe(0);
});

test('주문 목록은 최신순이고 시각이 같으면 번호가 큰 것부터다', () => {
  const database = createTestDatabase();
  const orderAt = (time: string) =>
    createOrder(
      database,
      { tableNumber: 3, items: [{ menuItemId: KIMCHI_STEW, quantity: 1 }] },
      new Date(time),
    ).id;
  const latest = orderAt('2026-12-28T12:00:00Z');
  const oldest = orderAt('2026-12-28T10:00:00Z');
  const middleFirst = orderAt('2026-12-28T11:00:00Z');
  const middleSecond = orderAt('2026-12-28T11:00:00Z');

  const orderIds = listOrders(database).map((order) => order.id);

  expect(orderIds).toEqual([latest, middleSecond, middleFirst, oldest]);
});
