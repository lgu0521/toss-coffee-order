import {
  colors,
  ListRow,
  Assets,
  Spacing,
  NavigationBar,
  NumericSpinner,
  Flex,
  FixedBottomCTA,
  http,
  Toast,
} from 'tosslib';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { OrderRequest, ToastState } from '../types';
import { useCart } from '../hooks/useCart';

export function CartPage() {
  const navigate = useNavigate();
  const [toast, setToast] = useState<ToastState>({
    isOpen: false,
    message: '',
    type: 'warn',
  });

  // 커스텀 훅 사용
  const { 
    cartItems, 
    groupedItems, 
    totalItems, 
    totalPrice, 
    removeFromCart, 
    updateCartItemQuantity, 
    clearCart 
  } = useCart();

  // Toast 표시 함수
  const showToast = (message: string, type: 'warn' | 'success' = 'warn') => {
    setToast({ isOpen: true, message, type });
  };

  // 주문 처리 mutation
  const orderMutation = useMutation({
    mutationFn: async (orderRequest: OrderRequest) => {
      const response = (await http.post('/api/orders', { json: orderRequest })) as any;
      return response;
    },
    onSuccess: data => {
      // 주문 성공 시 장바구니 비우기
      clearCart();
      // 주문 ID를 받아서 주문 완료 페이지로 이동
      const orderId = data?.orderId || data?.data?.orderId || data?.id || 'unknown';
      navigate(`/order-complete/${orderId}`);
    },
    onError: error => {
      console.error('주문 실패:', error);
      showToast('주문 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
    },
  });


  // 주문하기
  const handleOrder = () => {
    if (cartItems.length === 0) {
      showToast('장바구니가 비어있습니다.');
      return;
    }

    const orderRequest: OrderRequest = {
      totalPrice,
      items: cartItems.map((item: any) => ({
        itemId: item.id,
        quantity: item.quantity,
        options: item.options,
      })),
    };

    orderMutation.mutate(orderRequest);
  };

  return (
    <div>
      <NavigationBar
        title="장바구니"
        left={
          <Assets.Icon
            name="icon-arrow-left-mono"
            shape={{ width: 32, height: 32 }}
            onClick={() => navigate('/menu')}
          />
        }
      />

      {groupedItems.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: colors.grey600 }}>장바구니가 비어있습니다.</div>
      ) : (
        groupedItems.map((item, index) => (
          <div key={item.id}>
            <ListRow
              contents={
                <ListRow.Texts
                  type="3RowTypeA"
                  top={item.name}
                  topProps={{ color: colors.grey800, fontWeight: 'bold' }}
                  middle={item.optionText}
                  middleProps={{ color: colors.grey600, fontSize: 13, fontWeight: 'medium' }}
                  bottom={`${item.totalPrice.toLocaleString()}원`}
                  bottomProps={{ color: colors.grey700, fontSize: 13, fontWeight: 'medium' }}
                />
              }
              right={
                <Assets.Icon name="icon-x-circle-mono" color={colors.grey400} onClick={() => removeFromCart(item.id)} />
              }
            />
            <Spacing size={16} />
            <Flex direction="row" justifyContent="flex-end" css={{ padding: '0 24px' }}>
              <NumericSpinner
                size="small"
                number={item.quantity}
                onNumberChange={newQuantity => updateCartItemQuantity(item.id, newQuantity)}
                minNumber={1}
                maxNumber={10}
              />
            </Flex>
            {index < groupedItems.length - 1 && <Spacing size={8} />}
          </div>
        ))
      )}

      <Spacing size={120} />
      <FixedBottomCTA onClick={handleOrder} disabled={orderMutation.isPending || groupedItems.length === 0}>
        {orderMutation.isPending ? '주문 처리 중...' : `${totalItems}개 ${totalPrice.toLocaleString()}원 결제하기`}
      </FixedBottomCTA>

      {/* Toast 알림 */}
      <Toast
        isOpen={toast.isOpen}
        close={() => setToast(prev => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}
