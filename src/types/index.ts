// API 응답 타입 정의
export interface MenuItem {
  id: number;
  category: string;
  title: string;
  description: string;
  price: number;
  iconImg: string;
  optionIds?: number[];
}

export interface ApiItemsResponse {
  items: MenuItem[];
}

export interface ApiCategoriesResponse {
  categories: string[];
}

export interface ApiItemResponse {
  item: MenuItem;
}

export interface ApiOption {
  id: number;
  name: string;
  type: 'grid' | 'select' | 'list';
  col?: number;
  labels: string[];
  icons?: string[];
  prices?: number[];
  maxCount?: number;
  minCount?: number;
}

export interface ApiOptionsResponse {
  options: ApiOption[];
}

// 선택된 옵션 타입
export interface SelectedOption {
  optionId: number;
  labels: string[];
}

// 장바구니 아이템 타입
export interface CartItem {
  id: number;
  name: string;
  price: number; // 옵션 가격이 포함된 최종 가격
  image: string;
  category: string;
  quantity: number;
  options: SelectedOption[];
}

// 그룹화된 장바구니 아이템 타입
export interface GroupedCartItem {
  id: string; // 메뉴명 + 옵션 조합의 고유 ID
  name: string;
  basePrice: number;
  options: SelectedOption[];
  quantity: number;
  totalPrice: number;
  optionText: string; // 옵션을 텍스트로 표시
}

// 주문 API 요청 타입
export interface OrderRequest {
  totalPrice: number;
  items: Array<{
    itemId: number;
    quantity: number;
    options: SelectedOption[];
  }>;
}

// Toast 상태 타입
export interface ToastState {
  isOpen: boolean;
  message: string;
  type: 'warn' | 'success';
}

// 주문 결과 API 응답 타입
export interface OrderItem {
  itemId: number;
  quantity: number;
  options: SelectedOption[];
}

export interface OrderResponse {
  totalPrice: number;
  items: OrderItem[];
}
