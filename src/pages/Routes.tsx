import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { MenuPage } from './MenuPage';
import { DetailPage } from './DetailPage';
import { CartPage } from './CartPage';
import { OrderCompletePage } from './OrderComplete';

const router = createBrowserRouter([
  {
    path: '/menu',
    element: <MenuPage />,
  },
  {
    path: '/detail/:id',
    element: <DetailPage />,
  },
  {
    path: '/cart',
    element: <CartPage />,
  },
  {
    path: '/order-complete/:orderId',
    element: <OrderCompletePage />,
  },
  {
    path: '*',
    element: <Navigate to="/menu" replace={true} />,
  },
]);

export function Routes() {
  return <RouterProvider router={router} />;
}
