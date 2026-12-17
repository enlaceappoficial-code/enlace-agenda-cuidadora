import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'miplanner_install_dismissed_at';

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function isIOS(): boolean {
  const ua = navigator.userAgent;
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || iPadOS;
}

export function usePwaInstall() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(isStandalone());
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setPromptEvent(null);
      return;
    }
    setShowGuide(true);
  };

  return { installed, triggerInstall, showGuide, setShowGuide };
}

interface BannerProps {
  installed: boolean;
  onInstall: () => void;
  showGuide: boolean;
  onCloseGuide: () => void;
}

export const InstallBanner: React.FC<BannerProps> = ({
  installed,
  onInstall,
  showGuide,
  onCloseGuide,
}) => {
  const [hidden, setHidden] = useState<boolean>(() => {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < 24 * 60 * 60 * 1000;
  });

  return (
    <>
      {!installed && !hidden && (
        <div
          className="no-print fixed inset-x-0 bottom-0 z-40 p-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-3xl border border-rose-300 bg-white/95 p-3 sm:p-4 shadow-xl shadow-rose-200/70 backdrop-blur">
            <img
              src="/icon-192.png"
              alt="Mi Planner"
              className="h-13 w-13 shrink-0 rounded-2xl ring-1 ring-rose-200"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-slate-800">Instala Mi Planner en tu celular</p>
              <p className="text-xs text-slate-500">
                Ábrela directo desde tu pantalla de inicio y úsala sin internet.
              </p>
            </div>
            <button
              type="button"
              onClick={onInstall}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-rose-500 px-4 py-2.5 text-xs sm:text-sm font-black text-white shadow-md shadow-rose-500/25 hover:bg-rose-600 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Instalar
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem(DISMISS_KEY, String(Date.now()));
                setHidden(true);
              }}
              aria-label="Cerrar"
              className="rounded-xl p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {showGuide && (
        <div
          onClick={onCloseGuide}
          className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-rose-500" />
                <h3 className="text-base font-extrabold text-slate-800">
                  Instalar en tu teléfono
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseGuide}
                className="rounded-xl bg-stone-100 p-1.5 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS() ? (
              <ol className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Share className="h-5 w-5 shrink-0 text-rose-500" />
                  <span>En <b>Safari</b>, toca <b>Compartir</b>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <PlusSquare className="h-5 w-5 shrink-0 text-rose-500" />
                  <span>Elige <b>«Agregar a pantalla de inicio»</b>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  <span>Confirma con <b>Agregar</b>.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <MoreVertical className="h-5 w-5 shrink-0 text-rose-500" />
                  <span>En <b>Chrome</b>, toca el menú <b>⋮</b> arriba a la derecha.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download className="h-5 w-5 shrink-0 text-rose-500" />
                  <span>Toca <b>«Instalar aplicación»</b> o <b>«Agregar a pantalla principal»</b>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  <span>Confirma con <b>Instalar</b> y aparecerá como app en tu teléfono.</span>
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={onCloseGuide}
              className="w-full rounded-2xl bg-rose-50 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
