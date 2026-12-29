import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

export function Navbar({ title }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white/95 backdrop-blur border-b border-zinc-200 flex items-center justify-between px-8 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-amber-400 to-orange-600 hidden sm:block" />
        <h1 className="text-xl font-bold text-zinc-900 tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* User Card */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-100 border border-zinc-200/80">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
            {user?.nome ? user.nome.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-xs font-semibold text-zinc-800 block leading-tight">{user?.nome || 'Usuário'}</span>
            <span className="text-[10px] text-zinc-500 block leading-none">{user?.email || ''}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Encerrar Sessão"
          className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
