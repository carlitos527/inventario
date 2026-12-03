import { useEffect, useRef, useState } from 'react';
import { Bell, X, ShoppingCart } from 'lucide-react';
import { supabase, type Pedido } from '@/lib/supabase';
import { navigate } from '@/lib/router';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

type Notificacion = {
  id: number;
  pedido_id: number;
  cliente: string;
  total: number;
  leida: boolean;
  hora: string;
};

function playBellSound() {
  try {
    const ctx = new AudioContext();
    // Tres golpes de campana descendentes
    [880, 880, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.25;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, start + 0.35);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch {
    // Audio no disponible (p. ej. autoplay bloqueado), ignorar
  }
}

export default function NotificationBell() {
  const { session } = useAuth();
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [abierto, setAbierto] = useState(false);
  const canalRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Cargar pedidos pendientes recientes al iniciar
  useEffect(() => {
    if (!session) return;
    supabase
      .from('pedidos')
      .select('*')
      .eq('estado', 'pendiente')
      .order('creado_en', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        const peds = (data as Pedido[]) || [];
        setNotificaciones(
          peds.map((p) => ({
            id: p.id,
            pedido_id: p.id,
            cliente: p.cliente_nombre,
            total: Number(p.total),
            leida: false,
            hora: p.creado_en,
          }))
        );
      });
  }, [session]);

  // Escuchar pedidos nuevos en tiempo real
  useEffect(() => {
    if (!session) return;

    const canal = supabase
      .channel('nuevos-pedidos')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'pedidos' },
        (payload) => {
          const p = payload.new as Pedido;
          setNotificaciones((prev) => [
            {
              id: p.id,
              pedido_id: p.id,
              cliente: p.cliente_nombre,
              total: Number(p.total),
              leida: false,
              hora: p.creado_en,
            },
            ...prev,
          ]);
          playBellSound();
        }
      )
      .subscribe();

    canalRef.current = canal;
    return () => {
      supabase.removeChannel(canal);
      canalRef.current = null;
    };
  }, [session]);

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  function abrirPedido(id: number) {
    sessionStorage.setItem('pedido_activo', String(id));
    navigate('pedido-detalle');
    setAbierto(false);
  }

  if (!session) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="relative p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
        aria-label="Notificaciones de pedidos"
      >
        <Bell className="w-5 h-5" />
        {noLeidas > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setAbierto(false)} />
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <p className="font-bold text-slate-800 text-sm">Notificaciones</p>
              <button
                onClick={() => setAbierto(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notificaciones.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">Sin notificaciones</p>
              ) : (
                notificaciones.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => abrirPedido(n.pedido_id)}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-slate-50 text-left border-b border-slate-50 last:border-0"
                  >
                    <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
                      <ShoppingCart className="w-4 h-4 text-sky-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-700">
                        Pedido #{n.pedido_id} · {n.cliente}
                        {!n.leida && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-sky-500" />}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatHora(n.hora)} · {formatCurrency(n.total)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function formatHora(iso: string) {
  return new Date(iso).toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
