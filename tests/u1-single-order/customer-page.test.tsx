import { expect, spyOn, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../../src/client/App.tsx';
import { orderNow } from '../../src/client/api.ts';
import { MenuList } from '../../src/client/MenuList.tsx';
import { resolveRoute } from '../../src/client/routes.ts';
import type { MenuItem } from '../../src/shared/types.ts';

const kimchiStew: MenuItem = { id: 1, name: '김치찌개', price: 8000 };
const sikhye: MenuItem = { id: 5, name: '식혜', price: 3000 };

const countButtons = (html: string) => html.match(/<button/g)?.length ?? 0;

test('올바른 주소에서만 메뉴와 주문 버튼을 보여주고 잘못된 번호면 안내 문구만 보여준다', () => {
  expect(resolveRoute('/table/3')).toEqual({ page: 'customer', tableNumber: 3 });
  expect(resolveRoute('/table/3/')).toEqual({ page: 'customer', tableNumber: 3 });
  expect(resolveRoute('/admin')).toEqual({ page: 'admin' });
  expect(resolveRoute('/admin/')).toEqual({ page: 'admin' });
  for (const pathname of ['/', '/table/3/abc', '/table/3//', '/admin/3', '/tables/3']) {
    expect(resolveRoute(pathname), pathname).toEqual({ page: 'notFound' });
  }

  const validPage = renderToStaticMarkup(<App pathname="/table/3" />);
  expect(validPage).toContain('테이블 3');
  expect(validPage).toContain('메뉴를 불러오는 중입니다.');

  const invalidNumbers = ['0', '-1', '1.5', 'abc', '03', '1e3', '%33', '9007199254740992'];
  for (const pathname of ['/table', '/table/', ...invalidNumbers.map((text) => `/table/${text}`)]) {
    expect(renderToStaticMarkup(<App pathname={pathname} />), pathname).toBe(
      '<main class="page"><p class="notice">테이블 번호를 확인해 주세요.</p></main>',
    );
  }

  const menuList = (isOrderDisabled: boolean) =>
    renderToStaticMarkup(
      <MenuList
        menuItems={[kimchiStew, sikhye]}
        isOrderDisabled={isOrderDisabled}
        onOrderNow={() => {}}
      />,
    );
  for (const text of ['김치찌개', '8,000원', '식혜', '3,000원', '바로 주문']) {
    expect(menuList(false)).toContain(text);
  }
  expect(countButtons(menuList(false))).toBe(2);
  expect(menuList(false)).not.toContain('disabled=""');
  expect(menuList(true).match(/disabled=""/g)).toHaveLength(2);
});

test('바로 주문은 테이블 번호와 메뉴 1개를 한 번 보내고 성공과 실패를 문구로 알린다', async () => {
  const fetchSpy = spyOn(globalThis, 'fetch');
  const consoleError = spyOn(console, 'error').mockImplementation(() => {});
  const failure = { isSuccess: false, message: '주문하지 못했습니다. 다시 시도해 주세요.' };
  try {
    fetchSpy.mockResolvedValueOnce(Response.json({}, { status: 201 }));
    expect(await orderNow(3, kimchiStew)).toEqual({
      isSuccess: true,
      message: '김치찌개 1개 주문이 접수되었습니다.',
    });
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe('/api/orders');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual({
      tableNumber: 3,
      items: [{ menuItemId: 1, quantity: 1 }],
    });

    fetchSpy.mockResolvedValueOnce(Response.json({ message: '저장소 오류' }, { status: 500 }));
    expect(await orderNow(3, kimchiStew)).toEqual(failure);

    fetchSpy.mockRejectedValueOnce(new TypeError('연결할 수 없음'));
    expect(await orderNow(3, kimchiStew)).toEqual(failure);

    // 주문 세 번에 요청도 세 번이다. 실패해도 자동으로 다시 보내지 않는다.
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  } finally {
    fetchSpy.mockRestore();
    consoleError.mockRestore();
  }
});
