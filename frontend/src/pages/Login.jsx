import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { aquecerServidor } from '../services/api';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [demorando, setDemorando] = useState(false);

  // Acorda Render + Neon assim que a tela de login abre
  useEffect(() => {
    aquecerServidor();
  }, []);

  // Feedback visual caso o servidor esteja saindo de hibernação
  useEffect(() => {
    if (!loading) {
      setDemorando(false);
      return;
    }
    const timer = setTimeout(() => setDemorando(true), 3000);
    return () => clearTimeout(timer);
  }, [loading]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email || !senha) {
      setError('Preencha seu e-mail e senha.');
      return;
    }

    const result = await login(email, senha);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Credenciais inválidas.');
    }
  }

  return (
    <div className="min-h-screen bg-surface-950 relative overflow-hidden flex items-center justify-center p-4">
      {/* Glow laranja sutil no fundo */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-orange-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-amber-500/15 blur-[120px]" />

      <div className="relative w-full max-w-md bg-zinc-900/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-zinc-800">
        {/* Logo */}
        <div className="text-center mb-7 flex flex-col items-center">
          <img
            src="/wj-logo.png"
            alt="WJ Assistência Técnica — Manutenção, Reparos e Soluções"
            className="w-56 h-auto object-contain drop-shadow-[0_8px_28px_rgba(249,115,22,0.35)] mb-2"
          />
          <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-400">
            Sistema de Gestão
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950/80 border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm transition-all text-white placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Senha
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950/80 border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm transition-all text-white placeholder:text-zinc-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm"
          >
            {loading ? (
              <span>{demorando ? 'Acordando servidor, aguarde...' : 'Autenticando...'}</span>
            ) : (
              <>
                <span>Acessar Painel</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-zinc-500">
          WJ Assistência Técnica © {new Date().getFullYear()} — Todos os direitos reservados
        </div>
      </div>
    </div>
  );
}
