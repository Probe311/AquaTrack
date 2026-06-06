import React, { useState } from 'react';
import { PlusCircle, Save } from 'lucide-react';
import { PARAMETERS, WaterReading, Aquarium } from '../types';
import { calculateCo2FromKhPh } from '../utils/waterParams';

const OPTIONAL_PARAM_KEYS: string[] = ['co2'];

function parseNumericInput(raw: string | undefined): number | null {
  if (raw === '' || raw === undefined) return null;
  const n = parseFloat(String(raw).replace(',', '.'));
  return Number.isNaN(n) ? null : n;
}

function computeCo2Display(khRaw: string | undefined, phRaw: string | undefined): string {
  const kh = parseNumericInput(khRaw);
  const ph = parseNumericInput(phRaw);
  if (kh === null || ph === null) return '';
  return String(calculateCo2FromKhPh(kh, ph));
}

interface ReadingFormProps {
  onSubmit: (reading: Omit<WaterReading, 'id'>) => void;
  onCancel: () => void;
  aquariums?: Aquarium[];
  aquariumId?: string;
  onAquariumIdChange?: (id: string | undefined) => void;
}

// En saisie on garde des string pour éviter le "0" par défaut et permettre 8.4 sans rigidité
type FormState = {
  date: string;
  notes: string;
  [key: string]: string | undefined;
};

const ReadingForm: React.FC<ReadingFormProps> = ({
  onSubmit,
  onCancel,
  aquariums = [],
  aquariumId,
  onAquariumIdChange,
}) => {
  const [formData, setFormData] = useState<FormState>({
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleChange = (key: string, value: string) => {
    setFormData(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'kh' || key === 'ph') {
        next.co2 = computeCo2Display(
          key === 'kh' ? value : prev.kh,
          key === 'ph' ? value : prev.ph
        );
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericValues: Record<string, number> = {};
    for (const p of PARAMETERS) {
      const raw = formData[p.key];
      const isOptional = OPTIONAL_PARAM_KEYS.includes(p.key as string);
      if (raw === '' || raw === undefined) {
        if (isOptional) continue;
        alert("Veuillez remplir tous les paramètres obligatoires avec des nombres valides.");
        return;
      }
      const n = parseFloat(String(raw).replace(',', '.'));
      if (Number.isNaN(n)) {
        alert("Veuillez remplir tous les paramètres avec des nombres valides.");
        return;
      }
      numericValues[p.key] = n;
    }
    const kh = numericValues.kh;
    const ph = numericValues.ph;
    if (kh === undefined || ph === undefined) {
      alert("Le KH et le pH sont requis pour calculer le CO₂.");
      return;
    }
    numericValues.co2 = calculateCo2FromKhPh(kh, ph);
    if (formData.date) {
      const reading: Omit<WaterReading, 'id'> = {
        date: formData.date,
        notes: formData.notes ?? '',
        ...numericValues
      } as Omit<WaterReading, 'id'>;
      if (aquariumId) reading.aquariumId = aquariumId;
      onSubmit(reading);
    } else {
      alert("Veuillez remplir la date.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <PlusCircle size={20} className="text-cyan-600" />
          Nouveau relevé
        </h2>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="col-span-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">Date du relevé</label>
          <input
            type="date"
            required
            value={formData.date as string}
            onChange={(e) => handleChange('date', e.target.value)}
            className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all"
          />
        </div>

        {aquariums.length > 0 && (
          <div className="col-span-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Aquarium</label>
            <select
              value={aquariumId ?? ''}
              onChange={(e) => onAquariumIdChange?.(e.target.value || undefined)}
              className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all"
            >
              <option value="">Aucun</option>
              {aquariums.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.volumeL} L)</option>
              ))}
            </select>
          </div>
        )}

        {PARAMETERS.map((param) => {
          const isOptional = OPTIONAL_PARAM_KEYS.includes(param.key as string);
          const isCo2 = param.key === 'co2';
          return (
          <div key={param.key} className="relative group">
            <label className="block text-sm font-medium text-slate-700 mb-1 flex justify-between">
              {param.label}{isOptional && !isCo2 ? ' (optionnel)' : ''}
              <span className="text-slate-400 text-xs font-normal bg-slate-100 px-2 py-0.5 rounded-full">{param.unit}</span>
            </label>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              readOnly={isCo2}
              placeholder={isCo2 ? '—' : (param.unit ? (isOptional ? `ex. 25 ${param.unit}` : `0 ${param.unit}`) : '0')}
              value={formData[param.key] ?? ''}
              onChange={(e) => handleChange(param.key, e.target.value)}
              className={`w-full rounded-lg border-slate-300 border p-2.5 text-sm outline-none transition-all ${
                isCo2
                  ? 'bg-slate-100 text-slate-600 cursor-not-allowed'
                  : 'focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500'
              }`}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: param.color }}></div>
            </div>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {isCo2 ? 'Calculé automatiquement à partir du KH et du pH' : param.description}
            </p>
          </div>
          );
        })}

        <div className="col-span-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">Notes & Observations</label>
          <textarea
            rows={3}
            value={formData.notes ?? ''}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Ex: Changement d'eau 20%, ajout d'engrais..."
            className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all resize-none"
          />
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200 font-medium transition-colors text-sm"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors text-sm flex items-center gap-2 shadow-sm shadow-cyan-200"
        >
          <Save size={16} />
          Enregistrer
        </button>
      </div>
    </form>
  );
};

export default ReadingForm;