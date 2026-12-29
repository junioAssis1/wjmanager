import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Laptop,
  ClipboardList,
  Package,
  DollarSign,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Ordens de Serviço', path: '/ordens-servico', icon: ClipboardList },
  { name: 'Clientes', path: '/clientes', icon: Users },
  { name: 'Equipamentos', path: '/equipamentos', icon: Laptop },
  { name: 'Estoque / Peças', path: '/estoque', icon: Package },
  { name: 'Financeiro', path: '/financeiro', icon: DollarSign },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-surface-950 text-zinc-300 flex flex-col h-screen fixed left-0 top-0 border-r border-zinc-800/80 z-30 select-none">
      {/* Brand / Logo */}
      <div className="px-5 py-5 flex items-center justify-center border-b border-zinc-800/80 bg-gradient-to-b from-zinc-900/60 to-transparent">
        <img
          src="/wj-logo.png"
          alt="WJ Assistência Técnica"
          className="w-full max-w-[168px] h-auto object-contain drop-shadow-[0_4px_14px_rgba(249,115,22,0.28)]"
        />
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3.5 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/25'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-zinc-800/80 text-center">
        <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-500 block">
          Manutenção • Reparos • Soluções
        </span>
        <span className="text-[11px] text-zinc-600 mt-0.5 block">v1.0.0 — WJ Manager</span>
      </div>
    </aside>
  );
}
