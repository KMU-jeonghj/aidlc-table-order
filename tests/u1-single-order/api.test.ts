import type { Database } from 'bun:sqlite';
import { afterEach, beforeEach, expect, spyOn, test } from 'bun:test';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/server/app.ts';
import type { MenuItem, Order } from '../../src/shared/types.ts';
import { createTestDatabase } from './test-database.ts';

let database: Database;
let server: Server;
let baseUrl: string;

beforeEach(async () => {
  database = createTestDatabase();
  // 포트 0은 비어 있는 포트를 고르라는 뜻이다.
  server = createApp({ database }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
});

function postOrder(body: string, contentType = 'application/json'): Promise<Response> {
  return fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body,
  });
}

async function getOrders(): Promise<Order[]> {
  return (await (await fetch(`${baseUrl}/api/orders`)).json()) as Order[];
}

/** 오류 응답이 HTML이 아니라 { message } 형태의 JSON인지 확인하고 문구를 돌려준다. */
async function readErrorMessage(response: Response): Promise<string> {
  expect(response.headers.get('content-type')).toContain('application/json');
  const body = (await response.json()) as { message: string };
  expect(Object.keys(body)).toEqual(['message']);
  expect(body.message).not.toBe('');
  return body.message;
}

test('메뉴 목록은 저장된 모든 메뉴의 번호, 이름, 가격을 준다', async () => {
  const response = await fetch(`${baseUrl}/api/menus`);

  expect(response.status).toBe(200);
  const menuItems = (await response.json()) as MenuItem[];
  expect(menuItems).toHaveLength(5);
  expect(menuItems[0]).toEqual({ id: 1, name: '김치찌개', price: 8000 });
});

test('주문하면 201과 저장된 주문을 주고 주문 목록에 보인다', async () => {
  expect(await getOrders()).toEqual([]);

  const response = await postOrder(
    JSON.stringify({ tableNumber: 3, items: [{ menuItemId: 1, quantity: 1 }] }),
  );

  expect(response.status).toBe(201);
  const created = (await response.json()) as Order;
  expect(created).toMatchObject({
    tableNumber: 3,
    items: [{ menuItemId: 1, name: '김치찌개', quantity: 1 }],
    totalPrice: 8000,
    status: '접수',
  });
  expect(new Date(created.orderedAt).toISOString()).toBe(created.orderedAt);
  expect(await getOrders()).toEqual([created]);
});

test('JSON이 아니거나 잘못된 주문은 400과 이유를 주고 저장하지 않으며 없는 API 주소는 404다', async () => {
  const validOrder = JSON.stringify({ tableNumber: 3, items: [{ menuItemId: 1, quantity: 1 }] });
  const rejected = [
    await postOrder('{"tableNumber": 3,'),
    await postOrder(''),
    await postOrder(validOrder, 'text/plain'),
    await postOrder(JSON.stringify({ tableNumber: 0, items: [{ menuItemId: 1, quantity: 1 }] })),
    await postOrder(JSON.stringify({ tableNumber: 3, items: [{ menuItemId: 1, quantity: 1.5 }] })),
  ];

  for (const response of rejected) {
    expect(response.status).toBe(400);
    await readErrorMessage(response);
  }
  expect(await getOrders()).toEqual([]);

  const unknownAddress = await fetch(`${baseUrl}/api/unknown`);
  expect(unknownAddress.status).toBe(404);
  await readErrorMessage(unknownAddress);
});

test('저장소가 고장 나면 500과 메시지를 주고 원인은 콘솔에만 남긴다', async () => {
  const consoleError = spyOn(console, 'error').mockImplementation(() => {});
  try {
    database.run('DROP TABLE order_items');

    const responses = [
      await fetch(`${baseUrl}/api/orders`),
      await postOrder(JSON.stringify({ tableNumber: 3, items: [{ menuItemId: 1, quantity: 1 }] })),
    ];

    for (const response of responses) {
      expect(response.status).toBe(500);
      expect(await readErrorMessage(response)).not.toContain('order_items');
    }
    expect(consoleError).toHaveBeenCalledTimes(2);
    expect(String(consoleError.mock.calls[0]?.[1])).toContain('order_items');
  } finally {
    consoleError.mockRestore();
  }
});
