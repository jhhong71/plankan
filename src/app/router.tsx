import { createHashRouter } from 'react-router-dom';
import { RootLayout } from '@/components/common/RootLayout';
import { HomePage } from '@/pages/HomePage';
import { NewBoardPage } from '@/pages/NewBoardPage';
import { BoardEditorPage } from '@/pages/BoardEditorPage';
import { DashboardPage } from '@/pages/DashboardPage';

// 파일 프로토콜/정적 호스팅에서도 동작하도록 hash 라우터 사용
export const router = createHashRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/new', element: <NewBoardPage /> },
      { path: '/board/:id', element: <BoardEditorPage /> },
      { path: '/board/:id/dashboard', element: <DashboardPage /> },
    ],
  },
]);
