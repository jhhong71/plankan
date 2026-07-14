import { RouterProvider } from 'react-router-dom';
import { router } from './router';

export function App() {
  // 기본 테마는 라이트. 다크는 사용자가 직접 토글할 때만 적용된다.
  return <RouterProvider router={router} />;
}
