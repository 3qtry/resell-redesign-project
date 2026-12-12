import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { DeckProvider } from './context/DeckContext';
import { BlueprintShell } from './components/layout/BlueprintShell';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { OrderCheckoutPage } from './pages/OrderCheckoutPage';
import { ProjectDetailPage, ProjectsListPage } from './pages/ProjectsPages';
import { NewsListPage, NewsPostPage } from './pages/NewsPages';
import { LegalDocPage } from './pages/LegalDocPage';
import { LoginPage, ProfilePage, TicketsPage } from './pages/UserAreaPages';
import { AdminPage } from './pages/AdminPage';
import { CrtMascot } from './components/mascot/CrtMascot';

const NotFoundPage: React.FC = () => (
  <div className="py-20 px-6 text-center space-y-4 border-b border-line">
    <CrtMascot size="compact" moodOverride="sleep" statusLine="HTTP_404 :: VOID_ROUTE" />
    <h1 className="font-brutal text-4xl font-extrabold uppercase text-white">
      404 // МАРШРУТ НЕ СУЩЕСТВУЕТ
    </h1>
    <div className="flex justify-center gap-3 pt-2">
      <Link to="/" className="chamfer-orange px-6 py-3 font-tech-mono text-xs uppercase">
        НА ГЛАВНЫЙ ТЕРМИНАЛ
      </Link>
      <Link to="/login" className="chamfer-dark px-6 py-3 font-tech-mono text-xs uppercase">
        ВХОД
      </Link>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <DeckProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route element={<BlueprintShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/order/:orderId" element={<OrderCheckoutPage />} />
            <Route path="/projects" element={<ProjectsListPage />} />
            <Route path="/project/:slug" element={<ProjectDetailPage />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/news/:slug" element={<NewsPostPage />} />
            <Route path="/page/:slug" element={<LegalDocPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DeckProvider>
  );
};
