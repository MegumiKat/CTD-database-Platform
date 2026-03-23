import { createBrowserRouter } from 'react-router-dom';
import App from '@/pages/App';
import AgingDB from '@/pages/Database/Aging';
import UploadData from '@/pages/Upload';
import Dashboard from '@/pages/Dashboard';
import Login from '@/pages/Login';
import Reports from '@/pages/Reports';
import Admin from '@/pages/Admin';
import AIChatbot from '@/pages/AIChatbot';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const router = createBrowserRouter([
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'database',
        children: [
          {
            path: 'aging',
            element: (
              <ProtectedRoute>
                <AgingDB />
              </ProtectedRoute>
            ),
          },
        ],
      },
      {
        path: 'upload',
        element: (
          <ProtectedRoute>
            <UploadData />
          </ProtectedRoute>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reports',
        element: (
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        ),
      },
      {
        path: 'llm',
        element: (
          <ProtectedRoute>
            <AIChatbot />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: '/',
    element: <Login />,
  },
]);

export default router;
