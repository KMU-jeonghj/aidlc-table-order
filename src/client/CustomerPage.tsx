import { useEffect, useState } from 'react';
import type { MenuItem } from '../shared/types.ts';
import { fetchMenuItems, orderNow, type Loadable, type OrderResult } from './api.ts';
import { MenuList } from './MenuList.tsx';

interface CustomerPageProps {
  /** 주소의 테이블 번호. 없거나 잘못됐으면 null */
  tableNumber: number | null;
}

export function CustomerPage({ tableNumber }: CustomerPageProps) {
  if (tableNumber === null) {
    return (
      <main className="page">
        <p className="notice">테이블 번호를 확인해 주세요.</p>
      </main>
    );
  }
  return <TableMenu tableNumber={tableNumber} />;
}

function TableMenu({ tableNumber }: { tableNumber: number }) {
  const [menuItems, setMenuItems] = useState<Loadable<MenuItem[]>>({ status: 'loading' });
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  useEffect(() => {
    fetchMenuItems().then(
      (data) => setMenuItems({ status: 'ready', data }),
      (error: unknown) => {
        console.error('메뉴를 불러오지 못했습니다.', error);
        setMenuItems({ status: 'failed' });
      },
    );
  }, []);

  async function handleOrderNow(menuItem: MenuItem) {
    setIsOrdering(true);
    setOrderResult(null);
    setOrderResult(await orderNow(tableNumber, menuItem));
    setIsOrdering(false);
  }

  return (
    <main className="page">
      <h1 className="page-title">테이블 {tableNumber}</h1>
      <div className="order-result" role="status" data-testid="order-result">
        {orderResult && (
          <p className={orderResult.isSuccess ? 'message' : 'message message-failed'}>
            {orderResult.message}
          </p>
        )}
      </div>
      {menuItems.status === 'loading' && <p className="notice">메뉴를 불러오는 중입니다.</p>}
      {menuItems.status === 'failed' && (
        <p className="notice" role="alert">
          메뉴를 불러오지 못했습니다. 페이지를 새로고침해 주세요.
        </p>
      )}
      {menuItems.status === 'ready' && (
        <MenuList
          menuItems={menuItems.data}
          isOrderDisabled={isOrdering}
          onOrderNow={(menuItem) => void handleOrderNow(menuItem)}
        />
      )}
    </main>
  );
}
