import { FixedBottomCTA, ListRow, Top, colors, Tab, Spacing, http } from 'tosslib';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ApiItemsResponse, ApiCategoriesResponse } from '../types';
import { useCart } from '../hooks/useCart';

export function MenuPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedTab, setSelectedTab] = useState<string>('');
  const [isTabChanging, setIsTabChanging] = useState<boolean>(false);

  // 커스텀 훅 사용
  const { totalItems, totalPrice } = useCart();

  // TanStack Query를 사용하여 카테고리 데이터 가져오기
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await http.get<ApiCategoriesResponse>('/api/catalog/categories');
      return response.categories;
    },
  });

  // TanStack Query를 사용하여 메뉴 데이터 가져오기
  const {
    data: menuItemsData,
    isLoading: menuItemsLoading,
    error: menuItemsError,
  } = useQuery({
    queryKey: ['menuItems'],
    queryFn: async () => {
      const response = await http.get<ApiItemsResponse>('/api/catalog/items');
      return response.items;
    },
  });

  const categories = categoriesData || [];
  const menuItems = menuItemsData || [];
  const loading = categoriesLoading || menuItemsLoading;
  const error = categoriesError || menuItemsError;

  // URL에서 탭 정보 읽어오기
  useEffect(() => {
    if (categories.length === 0) {
      return;
    }

    const tabFromUrl = new URLSearchParams(location.search).get('tab');
    if (tabFromUrl && categories.includes(tabFromUrl)) {
      setSelectedTab(tabFromUrl);
    } else if (!selectedTab) {
      setSelectedTab(categories[0]);
    }
  }, [location.search, categories, selectedTab]);

  // 선택된 탭에 해당하는 메뉴 필터링 (useMemo로 최적화)
  const filteredMenu = useMemo(() => {
    if (!selectedTab) return [];
    return menuItems.filter(item => item.category === selectedTab);
  }, [menuItems, selectedTab]);

  return (
    <>
      <Top title={<Top.TitleParagraph color={colors.grey900}>커피 사일로</Top.TitleParagraph>} />

      {/* 카테고리 탭 */}
      {categories.length > 0 && (
        <Tab
          style={{ backgroundColor: colors.background }}
          onChange={value => {
            setIsTabChanging(true);
            setSelectedTab(value);
            navigate(`/menu?tab=${value}`, { replace: true });
            
            // 탭 변경 애니메이션을 위한 짧은 지연
            setTimeout(() => {
              setIsTabChanging(false);
            }, 150);
          }}
        >
          {categories.map(category => (
            <Tab.Item key={category} value={category} selected={selectedTab === category}>
              {category}
            </Tab.Item>
          ))}
        </Tab>
      )}

      {/* 에러 상태 */}
      {error && (
        <div style={{ padding: '20px', textAlign: 'center', color: colors.red500 }}>
          {error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'}
        </div>
      )}

      {/* 필터링된 메뉴 아이템들을 ListRow로 렌더링 */}
      <div
        style={{
          opacity: loading || isTabChanging ? 0.5 : 1,
          transition: 'opacity 0.2s ease-in-out',
          transform: isTabChanging ? 'translateY(10px)' : 'translateY(0)',
        }}
      >
        {!error && !isTabChanging &&
          filteredMenu.map(item => (
            <ListRow
              key={item.id}
              left={<ListRow.Image src={item.iconImg} style={{ marginRight: 16 }} />}
              contents={
                <ListRow.Texts
                  type="2RowTypeA"
                  top={item.title}
                  topProps={{ color: colors.grey800, fontWeight: `bold` }}
                  bottom={`${item.price.toLocaleString()}원`}
                  bottomProps={{ color: colors.grey600 }}
                />
              }
              onClick={() => navigate(`/detail/${item.id}`)}
            />
          ))}
        
        {/* 탭 변경 중일 때 로딩 표시 */}
        {isTabChanging && (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center', 
            color: colors.grey500,
            fontSize: '14px'
          }}>
          </div>
        )}
      </div>

      <Spacing size={80} />
      <FixedBottomCTA onClick={() => navigate('/cart')}>
        {totalItems > 0 ? `${totalItems}개 ${totalPrice.toLocaleString()}원 장바구니 보기` : '장바구니 보기'}
      </FixedBottomCTA>
    </>
  );
}
