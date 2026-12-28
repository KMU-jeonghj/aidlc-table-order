export type Route =
  // 테이블 번호가 없거나 잘못됐으면 null이다.
  { page: 'customer'; tableNumber: number | null } | { page: 'admin' } | { page: 'notFound' };

/** 주소의 경로로 보여줄 화면을 정한다. 끝의 빗금 하나는 무시한다. */
export function resolveRoute(pathname: string): Route {
  const path = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (path === '/admin') {
    return { page: 'admin' };
  }
  const customerPath = /^\/table(?:\/([^/]*))?$/.exec(path);
  if (customerPath) {
    return { page: 'customer', tableNumber: parseTableNumber(customerPath[1] ?? '') };
  }
  return { page: 'notFound' };
}

/** 0으로 시작하지 않는 숫자로만 적은 1 이상의 정수만 받는다(BR2.1). */
function parseTableNumber(text: string): number | null {
  const tableNumber = Number(text);
  return /^[1-9][0-9]*$/.test(text) && Number.isSafeInteger(tableNumber) ? tableNumber : null;
}
