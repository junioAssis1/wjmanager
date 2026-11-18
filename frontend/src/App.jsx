import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';

// Páginas
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Clientes } from './pages/Clientes';
import { Equipamentos } from './pages/Equipamentos';
import { OrdensServico } from './pages/OrdensServico';
import { Estoque } from './pages/Estoque';
import { Financeiro } from './pages/Financeiro';

function ProtectedLayout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const titles = {
    '/': 'Dashboard Geral',
    '/clientes': 'Gestão de Clientes',
    '/equipamentos': 'Equipamentos Cadastrados',
    '/ordens-servico': 'Controle de Ordens de Serviço',
    '/estoque': 'Estoque de Peças e Insumos',
    '/financeiro': 'Módulo Financeiro e Pagamentos',
  };

  const currentTitle = titles[location.pathname] || 'WJ Manager';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar fixo */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Navbar title={currentTitle} />
        <main className="flex-1 p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/equipamentos" element={<Equipamentos />} />
            <Route path="/ordens-servico" element={<OrdensServico />} />
            <Route path="/estoque" element={<Estoque />} />
            <Route path="/financeiro" element={<Financeiro />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
