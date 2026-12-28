import type { Database } from 'bun:sqlite';
import type { MenuItem, NewOrder, Order, OrderStatus } from '../shared/types.ts';
import { getMenuItemsById } from './menu-catalog.ts';

/** 규칙에 맞지 않아 저장하지 않은 주문. message는 요청한 쪽에 그대로 알려도 된다. */
export class InvalidOrderError extends Error {
  override name = 'InvalidOrderError';
}

/**
 * 요청을 확인하고 총액을 계산해 `접수` 상태로 저장한다.
 * 하나라도 잘못되면 InvalidOrderError를 던지고 아무것도 저장하지 않는다.
 */
export function createOrder(database: Database, request: unknown, orderedAt = new Date()): Order {
  const menuItemsById = getMenuItemsById(database);
  const { tableNumber, items } = parseNewOrder(request, menuItemsById);

  const order: Omit<Order, 'id'> = {
    tableNumber,
    items: items.map(({ menuItemId, quantity }) => ({
      menuItemId,
      name: getMenuItem(menuItemsById, menuItemId).name,
      quantity,
    })),
    totalPrice: calculateTotalPrice(items, menuItemsById),
    status: '접수',
    orderedAt: orderedAt.toISOString(),
  };
  return { id: saveOrder(database, order), ...order };
}

/** 모든 주문을 최신순으로 돌려준다. 시각이 같으면 번호가 큰 것이 먼저다(BR5.2). */
export function listOrders(database: Database): Order[] {
  const orderRows = database
    .query<OrderRow, []>(
      `SELECT id, table_number, total_price, status, ordered_at
       FROM orders ORDER BY ordered_at DESC, id DESC`,
    )
    .all();
  const itemRows = database
    .query<OrderItemRow, []>(
      'SELECT order_id, menu_item_id, quantity FROM order_items ORDER BY rowid',
    )
    .all();
  const menuItemsById = getMenuItemsById(database);
  const itemRowsByOrderId = Map.groupBy(itemRows, (row) => row.order_id);

  return orderRows.map((row) => ({
    id: row.id,
    tableNumber: row.table_number,
    items: (itemRowsByOrderId.get(row.id) ?? []).map((itemRow) => ({
      menuItemId: itemRow.menu_item_id,
      name: getMenuItem(menuItemsById, itemRow.menu_item_id).name,
      quantity: itemRow.quantity,
    })),
    totalPrice: row.total_price,
    status: row.status,
    orderedAt: row.ordered_at,
  }));
}

interface OrderRow {
  id: number;
  table_number: number;
  total_price: number;
  status: OrderStatus;
  ordered_at: string;
}

interface OrderItemRow {
  order_id: number;
  menu_item_id: number;
  quantity: number;
}

/** 테이블 번호, 항목, 수량, 메뉴, 중복 순서로 확인하고 처음 어긋난 이유로 거절한다. */
function parseNewOrder(request: unknown, menuItemsById: Map<number, MenuItem>): NewOrder {
  if (!isObject(request)) {
    throw new InvalidOrderError('주문 내용을 JSON 객체로 보내 주세요.');
  }
  const { tableNumber, items } = request;
  if (!isPositiveInteger(tableNumber)) {
    throw new InvalidOrderError('테이블 번호는 1 이상의 정수여야 합니다.');
  }
  if (!Array.isArray(items) || items.length === 0 || !items.every(isObject)) {
    throw new InvalidOrderError('주문할 메뉴가 하나 이상 있어야 합니다.');
  }

  const checkedQuantities = items.map(({ menuItemId, quantity }) => {
    if (!isPositiveInteger(quantity)) {
      throw new InvalidOrderError('수량은 1 이상의 정수여야 합니다.');
    }
    return { menuItemId, quantity };
  });
  const checkedItems = checkedQuantities.map(({ menuItemId, quantity }) => {
    if (!isPositiveInteger(menuItemId) || !menuItemsById.has(menuItemId)) {
      throw new InvalidOrderError('없는 메뉴가 들어 있습니다.');
    }
    return { menuItemId, quantity };
  });
  if (new Set(checkedItems.map((item) => item.menuItemId)).size !== checkedItems.length) {
    throw new InvalidOrderError('같은 메뉴는 한 항목으로 합쳐 주세요.');
  }
  return { tableNumber, items: checkedItems };
}

/** 화면이 보낸 금액은 쓰지 않고 저장된 메뉴 가격으로 계산한다(BR4.5). */
function calculateTotalPrice(
  items: NewOrder['items'],
  menuItemsById: Map<number, MenuItem>,
): number {
  const totalPrice = items.reduce(
    (sum, { menuItemId, quantity }) =>
      sum + getMenuItem(menuItemsById, menuItemId).price * quantity,
    0,
  );
  if (!Number.isSafeInteger(totalPrice)) {
    throw new InvalidOrderError('주문 총액이 너무 큽니다.');
  }
  return totalPrice;
}

/** 주문과 항목을 한 트랜잭션으로 저장하고 새 주문 번호를 돌려준다(BR4.7). */
function saveOrder(database: Database, order: Omit<Order, 'id'>): number {
  const insertOrder = database.query(
    `INSERT INTO orders (table_number, total_price, status, ordered_at)
     VALUES ($tableNumber, $totalPrice, $status, $orderedAt)`,
  );
  const insertItem = database.query(
    `INSERT INTO order_items (order_id, menu_item_id, quantity)
     VALUES ($orderId, $menuItemId, $quantity)`,
  );
  return database.transaction(() => {
    const { tableNumber, totalPrice, status, orderedAt } = order;
    const orderId = Number(
      insertOrder.run({ tableNumber, totalPrice, status, orderedAt }).lastInsertRowid,
    );
    for (const { menuItemId, quantity } of order.items) {
      insertItem.run({ orderId, menuItemId, quantity });
    }
    return orderId;
  })();
}

function getMenuItem(menuItemsById: Map<number, MenuItem>, menuItemId: number): MenuItem {
  const menuItem = menuItemsById.get(menuItemId);
  if (menuItem === undefined) {
    throw new Error(`메뉴 ${menuItemId}번을 저장소에서 찾을 수 없습니다.`);
  }
  return menuItem;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 문자열이나 소수, 정확히 다룰 수 없을 만큼 큰 수는 받지 않는다(BR2.3). */
function isPositiveInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 1;
}
