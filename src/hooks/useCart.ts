import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CartItem, GroupedCartItem } from '../types';

export const useCart = () => {
  const queryClient = useQueryClient();

  // 장바구니 데이터 쿼리
  const { data: cartItems = [] } = useQuery({
    queryKey: ['cart'],
    queryFn: () => {
      try {
        const cartData = localStorage.getItem('cart');
        return cartData ? JSON.parse(cartData) : [];
      } catch (err) {
        console.error('장바구니 데이터 로드 실패:', err);
        return [];
      }
    },
    staleTime: 0, // 항상 최신 데이터 확인
  });

  // 장바구니 업데이트 mutation
  const updateCartMutation = useMutation({
    mutationFn: async (newCartItems: CartItem[]) => {
      localStorage.setItem('cart', JSON.stringify(newCartItems));
      return newCartItems;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  // 장바구니 아이템을 그룹화하는 computed 값
  const groupedItems = cartItems.reduce((grouped: { [key: string]: GroupedCartItem }, item: CartItem) => {
    // 옵션을 정렬하여 일관된 키 생성
    const sortedOptions = [...item.options].sort((a, b) => a.optionId - b.optionId);
    const optionKey = sortedOptions.map(opt => opt.labels.sort().join(',')).join('|');

    const groupKey = `${item.name}_${optionKey}`;

    if (grouped[groupKey]) {
      // 같은 메뉴 + 옵션 조합이 있으면 수량 증가
      grouped[groupKey].quantity += item.quantity;
      grouped[groupKey].totalPrice += item.price * item.quantity;
    } else {
      // 새로운 그룹 생성
      const optionText = sortedOptions.map(opt => opt.labels.join(', ')).join(', ');

      grouped[groupKey] = {
        id: groupKey,
        name: item.name,
        basePrice: item.price,
        options: sortedOptions,
        quantity: item.quantity,
        totalPrice: item.price * item.quantity,
        optionText: optionText || '기본',
      };
    }

    return grouped;
  }, {});

  const groupedItemsArray = Object.values(groupedItems) as GroupedCartItem[];

  // 총 개수와 총 가격 계산
  const totalItems = groupedItemsArray.reduce((sum: number, item: GroupedCartItem) => sum + item.quantity, 0);
  const totalPrice = groupedItemsArray.reduce((sum: number, item: GroupedCartItem) => sum + item.totalPrice, 0);

  // 장바구니에 아이템 추가
  const addToCart = useCallback((item: CartItem) => {
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const updatedCart = [...existingCart, item];
    updateCartMutation.mutate(updatedCart);
  }, [updateCartMutation]);

  // 장바구니에서 아이템 삭제
  const removeFromCart = useCallback((itemId: string) => {
    const updatedCart = cartItems.filter((item: CartItem) => {
      const sortedOptions = [...item.options].sort((a, b) => a.optionId - b.optionId);
      const optionKey = sortedOptions.map(opt => opt.labels.sort().join(',')).join('|');
      const groupKey = `${item.name}_${optionKey}`;
      return groupKey !== itemId;
    });

    updateCartMutation.mutate(updatedCart);
  }, [cartItems, updateCartMutation]);

  // 장바구니 아이템 수량 수정
  const updateCartItemQuantity = useCallback((itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    const updatedCart = cartItems.map((item: CartItem) => {
      const sortedOptions = [...item.options].sort((a, b) => a.optionId - b.optionId);
      const optionKey = sortedOptions.map(opt => opt.labels.sort().join(',')).join('|');
      const groupKey = `${item.name}_${optionKey}`;

      if (groupKey === itemId) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    });

    updateCartMutation.mutate(updatedCart);
  }, [cartItems, updateCartMutation, removeFromCart]);

  // 장바구니 비우기
  const clearCart = useCallback(() => {
    localStorage.removeItem('cart');
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [queryClient]);

  return {
    cartItems,
    groupedItems: groupedItemsArray,
    totalItems,
    totalPrice,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    isLoading: updateCartMutation.isPending,
  };
};
