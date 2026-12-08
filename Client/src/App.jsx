import { BrowserRouter, Route, Routes } from 'react-router-dom';

import AppShell from './components/AppShell.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/**
 * Sơ đồ route theo WBS 1.1 (sitemap):
 *   /            trang chủ
 *   /gioi-thieu  giới thiệu
 *   /menu        menu
 *   /lien-he     liên hệ
 *   /admin/login đăng nhập quản trị
 * Các trang đang là khung giữ chỗ; nội dung thật làm ở 4.2–4.6.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="gioi-thieu" element={<AboutPage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="lien-he" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="admin/login" element={<AdminLoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}
