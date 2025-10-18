import { OverlayProvider } from 'overlay-kit';
import { GlobalPortal, GlobalStyles } from 'tosslib';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Routes } from './pages/Routes';

// QueryClient 인스턴스 생성
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GlobalStyles />
      <OverlayProvider>
        <GlobalPortal.Provider>
          <Routes />
        </GlobalPortal.Provider>
      </OverlayProvider>
    </QueryClientProvider>
  );
}
