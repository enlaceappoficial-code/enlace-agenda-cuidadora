import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { CyclePresetId, PlannerConfig, ShiftKind } from '../types';
import {
  CYCLE_PRESETS,
  formatISODate,
  getActiveSequence,
  getTodayISO,
  SHIFT_META,
} from '../utils/plannerEngine';

interface Props {
  config: PlannerConfig;
  onChange: (next: PlannerConfig) => void;
}

const CUSTOM_SHIFT_CHOICES: ShiftKind[] = ['dia', 'noche', 'saliente', 'libre', 'reemplazo'];

export const CycleConfigurator: React.FC<Props> = ({ config, onChange }) => {
  const [expanded, setExpanded] = useState(true);
  const { sequence, stepNames } = getActiveSequence(config);
  const todayISO = getTodayISO();
  const tomorrowISO = (() => {
    const now = new Date();
    return formatISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  })();

  const update = <K extends keyof PlannerConfig>(key: K, val: PlannerConfig[K]) => {
    onChange({ ...config, [key]: val });
  };

  const handlePresetSelect = (id: CyclePresetId) => {
    const preset = CYCLE_PRESETS.find((p) => p.id === id) ?? CYCLE_PRESETS[0];
    const seqLen =
      id === 'personalizado'
        ? Math.max(1, config.customSequence.length)
        : preset.sequence.length;
    onChange({
      ...config,
      presetId: id,
      referenceStepIndex: Math.min(config.referenceStepIndex, seqLen - 1),
    });
  };

  const addCustomStep = (kind: ShiftKind) => {
    const nextSeq = [...config.customSequence, kind];
    update('customSequence', nextSeq);
  };

  const removeCustomStep = (idx: number) => {
    if (config.customSequence.length <= 1) return;
    const nextSeq = config.customSequence.filter((_, i) => i !== idx);
    onChange({
      ...config,
      customSequence: nextSeq,
      referenceStepIndex: Math.min(config.referenceStepIndex, nextSeq.length - 1),
    });
  };

  return (
    <section className="no-print rounded-3xl border border-rose-200/90 bg-white/95 p-4 sm:p-6 shadow-md shadow-rose-100/60">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-200 via-pink-100 to-violet-200 text-rose-700 shadow-xs">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
              Configuración de Mis Turnos
            </h2>
            <p className="text-xs text-slate-500">
              Secuencia actual:{' '}
              <strong className="text-rose-700">
                {sequence.map((s) => `${SHIFT_META[s].emoji} ${SHIFT_META[s].shortLabel}`).join(' → ')}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {expanded ? (
            <>
              Ocultar ajustes <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ajustar mi turno <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-5 space-y-5">
          {/* Paso 1: Elegir tipo de ciclo */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-[11px] text-rose-700">
                1
              </span>
              ¿Cuál es tu secuencia de turnos?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {CYCLE_PRESETS.map((p) => {
                const active = config.presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetSelect(p.id)}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-rose-400 bg-rose-50/90 text-slate-900 ring-2 ring-rose-300/60 shadow-xs'
                        : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-rose-200 hover:bg-rose-50/30'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                      {p.name}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                      {p.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Constructor si elige Personalizado */}
          {config.presetId === 'personalizado' && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-violet-800">
                Arma tu secuencia día por día (toca para agregar pasos):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CUSTOM_SHIFT_CHOICES.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => addCustomStep(k)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${SHIFT_META[k].stripClass}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {SHIFT_META[k].emoji} {SHIFT_META[k].shortLabel}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {config.customSequence.map((k, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold ${SHIFT_META[k].pillClass}`}
                  >
                    <span>
                      {idx + 1}. {SHIFT_META[k].emoji} {SHIFT_META[k].shortLabel}
                    </span>
                    {config.customSequence.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCustomStep(idx)}
                        className="text-slate-600 hover:text-rose-700 cursor-pointer"
                        aria-label="Quitar paso"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Paso 2: Fecha de referencia + En qué día del ciclo estás + Meses a ver */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-rose-100">
            <div className="md:col-span-4 space-y-1.5">
              <label
                htmlFor="planner-ref-date"
                className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-[11px] text-rose-700">
                  2
                </span>
                Fecha de referencia
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-400" />
                <input
                  id="planner-ref-date"
                  type="date"
                  value={config.referenceDate}
                  onChange={(e) => {
                    if (e.target.value) update('referenceDate', e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm font-semibold text-slate-800 focus:border-rose-400 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex gap-1.5">
                {[
                  { label: 'Hoy', date: todayISO },
                  { label: 'Mañana', date: tomorrowISO },
                ].map((b) => {
                  const active = config.referenceDate === b.date;
                  return (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => update('referenceDate', b.date)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-rose-400 bg-rose-100 text-rose-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 space-y-1.5">
              <label
                htmlFor="planner-step-select"
                className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-[11px] text-rose-700">
                  3
                </span>
                ¿En qué turno estás en esa fecha?
              </label>
              <select
                id="planner-step-select"
                value={Math.min(config.referenceStepIndex, sequence.length - 1)}
                onChange={(e) => update('referenceStepIndex', Number(e.target.value))}
                className="w-full rounded-xl border border-rose-300 bg-rose-50/50 px-3 py-2.5 text-sm font-bold text-slate-800 focus:border-rose-400 focus:bg-white focus:outline-none cursor-pointer"
              >
                {stepNames.map((name, idx) => (
                  <option key={idx} value={idx}>
                    Día {idx + 1} del ciclo: {name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500">
                Si un día suelto haces reemplazo o cambias turno, puedes tocar esa casilla y ajustarlo.
              </p>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-[11px] text-rose-700">
                  4
                </span>
                Meses a mostrar
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { m: 1, label: '1 Mes' },
                    { m: 3, label: '3 Meses' },
                    { m: 6, label: '6 Meses' },
                    { m: 12, label: '12 Meses' },
                  ] as const
                ).map((opt) => {
                  const active = config.horizonMonths === opt.m;
                  return (
                    <button
                      key={opt.m}
                      type="button"
                      onClick={() => update('horizonMonths', opt.m)}
                      className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-violet-400 bg-violet-100 text-violet-900 ring-1 ring-violet-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
