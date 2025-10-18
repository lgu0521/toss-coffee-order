import {
  Assets,
  Border,
  colors,
  ListHeader,
  Paragraph,
  Post,
  Top,
  Checkbox,
  SelectBottomSheet,
  ListRow,
  Spacing,
  GridList,
  NavigationBar,
  Flex,
  NumericSpinner,
  Badge,
  FixedBottomCTA,
  http,
  Toast,
} from 'tosslib';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ApiItemResponse, ApiOptionsResponse, SelectedOption, CartItem, ToastState } from '../types';
import { useCart } from '../hooks/useCart';

export function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const itemId = id;

  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState<ToastState>({
    isOpen: false,
    message: '',
    type: 'warn',
  });
  const [errorOptionId, setErrorOptionId] = useState<number | null>(null);
  const optionRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // 커스텀 훅 사용
  const { addToCart } = useCart();

  // 아이템 정보 가져오기
  const {
    data: itemData,
    isLoading: itemLoading,
    error: itemError,
  } = useQuery({
    queryKey: ['item', itemId],
    queryFn: async () => {
      if (!itemId) {
        throw new Error('아이템 ID가 없습니다.');
      }
      const response = await http.get<ApiItemResponse>(`/api/catalog/items/${itemId}`);
      return response.item;
    },
    enabled: Boolean(itemId),
  });

  // 옵션 정보 가져오기
  const {
    data: optionsData,
    isLoading: optionsLoading,
    error: optionsError,
  } = useQuery({
    queryKey: ['options'],
    queryFn: async () => {
      const response = await http.get<ApiOptionsResponse>('/api/catalog/options');
      return response.options;
    },
  });

  // 필수 옵션들만 기본값으로 설정 (grid 타입만)
  useEffect(() => {
    if (itemData && optionsData) {
      const requiredGridOptions = optionsData.filter(
        opt => itemData.optionIds?.includes(opt.id) && opt.type === 'grid'
      );

      const initialOptions = requiredGridOptions.map(opt => ({
        optionId: opt.id,
        labels: opt.labels && opt.labels.length > 0 ? [opt.labels[0]] : [],
      }));

      setSelectedOptions(initialOptions);
    }
  }, [itemData, optionsData]);

  const item = itemData;
  const loading = itemLoading || optionsLoading;
  const error = itemError || optionsError;

  // 옵션을 메모이제이션하여 불필요한 재계산 방지
  const options = useMemo(() => optionsData || [], [optionsData]);

  // 옵션을 Map으로 변환하여 빠른 검색 가능
  const optionsMap = useMemo(() => {
    return new Map(options.map(opt => [opt.id, opt]));
  }, [options]);

  // 총 가격 계산 (메모이제이션으로 최적화)
  const totalPrice = useMemo(() => {
    if (!item) {
      return 0;
    }

    let price = item.price;
    selectedOptions.forEach(selectedOption => {
      const option = optionsMap.get(selectedOption.optionId);
      if (option && option.prices && Array.isArray(option.prices)) {
        selectedOption.labels.forEach(label => {
          const labelIndex = option.labels.indexOf(label);
          if (labelIndex >= 0 && labelIndex < option.prices!.length && option.prices![labelIndex] !== undefined) {
            price += option.prices![labelIndex];
          }
        });
      }
    });

    return price * quantity;
  }, [item, selectedOptions, optionsMap, quantity]);

  // Toast 표시 함수
  const showToast = (message: string, type: 'warn' | 'success' = 'warn') => {
    setToast({ isOpen: true, message, type });
  };

  // 옵션 선택 처리
  const handleOptionChange = (optionId: number, labels: string[]) => {
    const option = optionsMap.get(optionId);
    if (!option) {
      return;
    }

    // 에러 상태 초기화
    if (errorOptionId === optionId) {
      setErrorOptionId(null);
    }

    // list 타입의 경우 최대 선택 개수 확인
    if (option.type === 'list' && option.maxCount && labels.length > option.maxCount) {
      showToast('최대 선택 갯수 만큼 선택 할 수 있어요');
      return;
    }

    setSelectedOptions(prev => {
      const existingIndex = prev.findIndex(opt => opt.optionId === optionId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { optionId, labels };
        return updated;
      } else {
        return [...prev, { optionId, labels }];
      }
    });
  };

  // 옵션 검증
  const validateOptions = () => {
    const itemOptions = options.filter(opt => item?.optionIds?.includes(opt.id));

    for (const option of itemOptions) {
      const selectedOption = selectedOptions.find(opt => opt.optionId === option.id);

      // grid 타입은 필수 선택
      if (option.type === 'grid' && (!selectedOption || selectedOption.labels.length === 0)) {
        setErrorOptionId(option.id);
        showToast(`${option.name}을 선택해주세요. 필수 옵션입니다.`);

        // 해당 옵션으로 스크롤
        setTimeout(() => {
          const element = optionRefs.current[option.id];
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
        return false;
      }

      // list 타입의 최소 선택 개수 확인
      if (option.type === 'list' && option.minCount && option.minCount > 0) {
        const selectedCount = selectedOption?.labels.length || 0;
        if (selectedCount < option.minCount) {
          setErrorOptionId(option.id);
          showToast(`${option.name}을 선택해주세요`);

          // 해당 옵션으로 스크롤
          setTimeout(() => {
            const element = optionRefs.current[option.id];
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 100);

          return false;
        }
      }
    }

    setErrorOptionId(null);
    return true;
  };

  // 장바구니에 추가
  const handleAddToCart = () => {
    if (!item) {
      return;
    }

    // 옵션 검증
    if (!validateOptions()) {
      return;
    }

    const cartItem: CartItem = {
      id: item.id,
      name: item.title,
      price: totalPrice / quantity, // 옵션 가격이 포함된 단위 가격
      image: item.iconImg,
      category: item.category,
      quantity,
      options: selectedOptions,
    };

    // 커스텀 훅의 addToCart 사용
    addToCart(cartItem);

    // 성공 토스트 표시
    showToast('장바구니에 추가되었습니다', 'success');
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>상품 정보를 불러오는 중...</div>;
  }

  if (error || !item) {
    const errorMessage = error instanceof Error ? error.message : '상품을 찾을 수 없습니다.';
    return <div style={{ padding: '20px', textAlign: 'center', color: colors.red500 }}>{errorMessage}</div>;
  }

  return (
    <div>
      <NavigationBar
        left={
          <Assets.Icon name="icon-arrow-left-mono" shape={{ width: 32, height: 32 }} onClick={() => navigate(-1)} />
        }
      />
      <Spacing size={20} />
      <Assets.Image shape={{ width: 170 }} src={item.iconImg} style={{ display: 'block', margin: '0 auto' }} />
      <Top
        title={<Top.TitleParagraph color={colors.grey900}>{item.title}</Top.TitleParagraph>}
        subtitle={<Top.SubTitleParagraph>{item.description}</Top.SubTitleParagraph>}
      />
      <Post.H2 paddingBottom={24}>
        <Flex direction="row" justifyContent="space-between" alignItems="center">
          <Paragraph.Text>{item.price.toLocaleString()}원</Paragraph.Text>
          <NumericSpinner number={quantity} onNumberChange={setQuantity} minNumber={1} maxNumber={10} />
        </Flex>
      </Post.H2>
      <Border height={16} />

      {/* 동적으로 옵션들 렌더링 - 서버에서 내려온 순서대로 */}
      {options
        .filter(option => item.optionIds?.includes(option.id))
        .sort((a, b) => (item.optionIds?.indexOf(a.id) || 0) - (item.optionIds?.indexOf(b.id) || 0))
        .map(option => {
          const selectedOption = selectedOptions.find(opt => opt.optionId === option.id);
          const isRequired = option.type === 'grid';

          return (
            <div
              key={option.id}
              ref={el => (optionRefs.current[option.id] = el)}
              style={{ transition: 'all 0.3s ease' }}
            >
              <ListHeader
                title={
                  <ListHeader.TitleParagraph color={colors.grey800} fontWeight="bold">
                    {option.name}
                    {(option.maxCount || option.minCount) && (
                      <span style={{ color: colors.grey600, fontWeight: 'normal', marginLeft: 4 }}>
                        ({option.minCount && option.minCount > 0 ? `최소 ${option.minCount}개` : ''}
                        {option.minCount && option.minCount > 0 && option.maxCount ? ', ' : ''}
                        {option.maxCount ? `최대 ${option.maxCount}개` : ''})
                      </span>
                    )}
                    {isRequired && <Badge css={{ marginLeft: 8 }}>필수</Badge>}
                  </ListHeader.TitleParagraph>
                }
              />

              {/* Grid 타입 - 필수 선택, 아이콘 표시 */}
              {option.type === 'grid' && (
                <GridList column={(option.col as 1 | 2 | 3) || 2}>
                  {option.labels.map((label, index) => {
                    const isSelected = selectedOption?.labels.includes(label);
                    const iconName = option.icons?.[index];

                    return (
                      <GridList.Item
                        key={label}
                        image={iconName ? <Assets.Icon name={iconName} /> : undefined}
                        checked={isSelected}
                        onClick={() => {
                          handleOptionChange(option.id, [label]);
                        }}
                      >
                        {label}
                      </GridList.Item>
                    );
                  })}
                </GridList>
              )}

              {/* Select 타입 - 옵셔널, 바텀시트 */}
              {option.type === 'select' && (
                <SelectBottomSheet
                  title={`${option.name}을 선택해주세요`}
                  onChange={value => {
                    handleOptionChange(option.id, [value]);
                  }}
                  value={selectedOption?.labels[0] || ''}
                >
                  {option.labels.map((label, index) => {
                    const price = (option.prices && option.prices[index]) || 0;
                    const priceText = price > 0 ? `+${price.toLocaleString()}원` : '';

                    return (
                      <SelectBottomSheet.Option key={label} value={label}>
                        <ListRow
                          contents={
                            <ListRow.Texts
                              type={priceText ? '2RowTypeA' : '1RowTypeA'}
                              top={label}
                              topProps={{ color: colors.grey700 }}
                              bottom={priceText}
                              bottomProps={{ color: colors.grey700 }}
                            />
                          }
                          withPadding={false}
                        />
                      </SelectBottomSheet.Option>
                    );
                  })}
                </SelectBottomSheet>
              )}

              {/* List 타입 - 다중 선택, 최소/최대 개수 제한 */}
              {option.type === 'list' && (
                <div>
                  {option.labels.map((label, index) => {
                    const price = (option.prices && option.prices[index]) || 0;
                    const priceText = price > 0 ? `+${price.toLocaleString()}원` : '';
                    const isSelected = selectedOption?.labels.includes(label);
                    const maxCount = option.maxCount || 0;

                    return (
                      <ListRow
                        key={label}
                        contents={
                          <ListRow.Texts
                            type="2RowTypeA"
                            top={label}
                            topProps={{ color: colors.grey800 }}
                            bottom={priceText}
                            bottomProps={{ color: colors.grey600 }}
                          />
                        }
                        right={
                          <Checkbox.Line
                            checked={isSelected}
                            size={30}
                            onCheckedChange={checked => {
                              if (checked) {
                                const currentLabels = selectedOption?.labels || [];
                                if (maxCount === 0 || currentLabels.length < maxCount) {
                                  const newLabels = [...currentLabels, label];
                                  handleOptionChange(option.id, newLabels);
                                } else {
                                  showToast('최대 선택 갯수 만큼 선택 할 수 있어요');
                                }
                              } else {
                                const currentLabels = selectedOption?.labels || [];
                                const newLabels = currentLabels.filter(l => l !== label);
                                handleOptionChange(option.id, newLabels);
                              }
                            }}
                          />
                        }
                        onClick={() => {
                          // 체크박스 상태를 토글
                          const currentLabels = selectedOption?.labels || [];
                          if (isSelected) {
                            // 체크 해제
                            const newLabels = currentLabels.filter(l => l !== label);
                            handleOptionChange(option.id, newLabels);
                          } else {
                            // 체크
                            if (maxCount === 0 || currentLabels.length < maxCount) {
                              const newLabels = [...currentLabels, label];
                              handleOptionChange(option.id, newLabels);
                            } else {
                              showToast('최대 선택 갯수 만큼 선택 할 수 있어요');
                            }
                          }
                        }}
                      />
                    );
                  })}
                </div>
              )}

              <Spacing size={16} />
              <Border height={1} />
            </div>
          );
        })}

      <Spacing size={80} />
      <FixedBottomCTA onClick={handleAddToCart}>
        {quantity}개 {totalPrice.toLocaleString()}원 담기
      </FixedBottomCTA>

      {/* Toast 알림 */}
      <Toast
        isOpen={toast.isOpen}
        close={() => setToast(prev => ({ ...prev, isOpen: false }))}
        message={toast.message}
        delay={3000}
        type={toast.type}
      />
    </div>
  );
}
