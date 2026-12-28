import { AdminPage } from './AdminPage.tsx';
import { CustomerPage } from './CustomerPage.tsx';
import { NotFoundPage } from './NotFoundPage.tsx';
import { resolveRoute } from './routes.ts';

export function App({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname);
  switch (route.page) {
    case 'customer':
      return <CustomerPage tableNumber={route.tableNumber} />;
    case 'admin':
      return <AdminPage />;
    case 'notFound':
      return <NotFoundPage />;
  }
}
