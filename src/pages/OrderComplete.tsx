import { colors, FixedBottomCTA, Lottie, NavigationBar, Spacing, Top, http } from 'tosslib';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { OrderResponse } from '../types';

export function OrderCompletePage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  // 주문 정보 조회
  const { data: orderData, isLoading, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async (): Promise<OrderResponse> => {
      if (!orderId) {
        throw new Error('주문 ID가 없습니다.');
      }
      const response = await http.get(`/api/orders/${orderId}`) as { order: OrderResponse };
      // 서버는 {order: {totalPrice, items}} 형식으로 응답
      return response.order;
    },
    enabled: !!orderId,
    retry: 3,
  });

  // 메뉴 화면으로 이동
  const handleConfirm = () => {
    navigate('/menu');
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <>
        <NavigationBar title="주문 완료" />
        <Spacing size={40} />
        <div style={{ textAlign: 'center', color: colors.grey600 }}>
          주문 정보를 불러오는 중...
        </div>
      </>
    );
  }

  // 에러 상태
  if (error || !orderData) {
    return (
      <>
        <NavigationBar title="주문 완료" />
        <Spacing size={40} />
        <div style={{ textAlign: 'center', color: colors.red500 }}>
          주문 정보를 불러올 수 없습니다.
        </div>
        <Spacing size={40} />
        <FixedBottomCTA onClick={handleConfirm}>
          메뉴로 돌아가기
        </FixedBottomCTA>
      </>
    );
  }

  return (
    <>
      <NavigationBar title="주문 완료" />
      <Spacing size={40} />
      <Lottie src="https://static.toss.im/lotties-common/check-spot.json" css={{ width: 80 }} />
      <Top
        title={<Top.TitleParagraph color={colors.grey900}>주문이 완료됐어요</Top.TitleParagraph>}
        subtitle={
          <Top.SubTitleParagraph>
            {orderData.items.reduce((sum, item) => sum + item.quantity, 0)}개 {orderData.totalPrice.toLocaleString()}원
          </Top.SubTitleParagraph>
        }
      />
      <Spacing size={80} />
      <FixedBottomCTA onClick={handleConfirm}>
        확인했어요
      </FixedBottomCTA>
    </>
  );
}
