import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon } from 'lucide-react';

export function Navbar({ title }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
      <h1 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h1>

      <div className="flex items-center gap-4">
        {/* User Card */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
          <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
            {user?.nome ? user.nome.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-xs font-semibold text-slate-700 block leading-tight">{user?.nome || 'Usuário'}</span>
            <span className="text-[10px] text-slate-500 block leading-none">{user?.email || ''}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Encerrar Sessão"
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
