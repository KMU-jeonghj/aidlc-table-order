import { useEffect, useState } from 'react';
import type { Order } from '../shared/types.ts';
import { fetchOrders, type Loadable } from './api.ts';
import { OrderList } from './OrderList.tsx';

export function AdminPage() {
  const [orders, setOrders] = useState<Loadable<Order[]>>({ status: 'loading' });

  useEffect(() => {
    fetchOrders().then(
      (data) => setOrders({ status: 'ready', data }),
      (error: unknown) => {
        console.error('주문을 불러오지 못했습니다.', error);
        setOrders({ status: 'failed' });
      },
    );
  }, []);

  return (
    <main className="page">
      <h1 className="page-title">주문 목록</h1>
      {orders.status === 'loading' && <p className="notice">주문을 불러오는 중입니다.</p>}
      {orders.status === 'failed' && (
        <p className="notice" role="alert">
          주문을 불러오지 못했습니다. 페이지를 새로고침해 주세요.
        </p>
      )}
      {orders.status === 'ready' && <OrderList orders={orders.data} />}
    </main>
  );
}
