import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../../src/client/App.tsx';
import { OrderList } from '../../src/client/OrderList.tsx';
import type { Order } from '../../src/shared/types.ts';

// bun test는 시간대를 UTC로 맞추므로 화면의 시각이 어느 컴퓨터에서나 같다.
const orders: Order[] = [
  {
    id: 2,
    tableNumber: 7,
    items: [
      { menuItemId: 1, name: '김치찌개', quantity: 2 },
      { menuItemId: 5, name: '식혜', quantity: 1 },
    ],
    totalPrice: 19000,
    status: '준비중',
    orderedAt: '2026-12-28T14:05:00.000Z',
  },
  {
    id: 1,
    tableNumber: 3,
    items: [{ menuItemId: 2, name: '비빔밥', quantity: 1 }],
    totalPrice: 9000,
    status: '접수',
    orderedAt: '2026-12-28T00:30:00.000Z',
  },
];

/** 태그를 지우고 화면에 보이는 글자만 남긴다. */
const visibleText = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

test('관리자 화면은 주문의 내용을 받은 순서대로 보여주고 주문이 없으면 안내한다', () => {
  expect(visibleText(renderToStaticMarkup(<App pathname="/admin" />))).toBe(
    '주문 목록 주문을 불러오는 중입니다.',
  );

  expect(visibleText(renderToStaticMarkup(<OrderList orders={orders} />))).toBe(
    '테이블 7 준비중 김치찌개 2개 식혜 1개 2026-12-28 14:05 19,000원 ' +
      '테이블 3 접수 비빔밥 1개 2026-12-28 00:30 9,000원',
  );

  expect(visibleText(renderToStaticMarkup(<OrderList orders={[]} />))).toBe(
    '아직 주문이 없습니다.',
  );
});
