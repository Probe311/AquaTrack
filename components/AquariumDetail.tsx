import React, { useState, useEffect } from 'react';
import { ArrowLeft, Fish, Plus, Trash2, CheckCircle, AlertTriangle, XCircle, Link2, Unlink, X } from 'lucide-react';
import type { Aquarium, AquariumStock, FishSpecies, WaterReading } from '../types';
import {
  getAquarium,
  getReadings,
  getAquariumStock,
  addAquariumStock,
  updateAquariumStock,
  deleteAquariumStock,
  updateReading,
} from '../services/storage';

export type CompatibilityStatus = 'optimal' | 'attention' | 'inadapté' | 'non_renseigné';

export function getParamCompatibility(
  value: number | undefined,
  min: number,
  max: number,
  margin = 0.2
): CompatibilityStatus {
  if (value === undefined || value === null || Number.isNaN(value)) return 'non_renseigné';
  if (value >= min && value <= max) {
    const range = max - min;
    const nearLow = range > 0 && (value - min) / range <= margin;
    const nearHigh = range > 0 && (max - value) / range <= margin;
    if (nearLow || nearHigh) return 'attention';
    return 'optimal';
  }
  return 'inadapté';
}

interface AquariumDetailProps {
  aquariumId: string;
  onBack: () => void;
  speciesList: FishSpecies[];
  onAddReading?: () => void;
}

const AquariumDetail: React.FC<AquariumDetailProps> = ({
  aquariumId,
  onBack,
  speciesList,
  onAddReading,
}) => {
  const [aquarium, setAquarium] = useState<Aquarium | null>(null);
  const [readings, setReadings] = useState<WaterReading[]>([]);
  const [stock, setStock] = useState<AquariumStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddFish, setShowAddFish] = useState(false);
  const [addSpeciesId, setAddSpeciesId] = useState('');
  const [addCount, setAddCount] = useState('');
  const [showLinkReading, setShowLinkReading] = useState(false);
  const [allReadings, setAllReadings] = useState<WaterReading[]>([]);

  const load = async () => {
    try {
      const [a, r, s] = await Promise.all([
        getAquarium(aquariumId),
        getReadings(aquariumId),
        getAquariumStock(aquariumId),
      ]);
      setAquarium(a ?? null);
      setReadings(r);
      setStock(s);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [aquariumId]);

  useEffect(() => {
    if (showLinkReading) {
      getReadings()
        .then(setAllReadings)
        .catch((e) => console.error(e));
    }
  }, [showLinkReading]);

  const lastReading = readings[0];

  const handleAddFish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addSpeciesId || !addCount.trim()) return;
    const count = parseInt(addCount, 10);
    if (Number.isNaN(count) || count < 1) {
      alert('Quantité invalide.');
      return;
    }
    try {
      const existing = stock.find((s) => s.speciesId === addSpeciesId);
      if (existing) {
        await updateAquariumStock(existing.id, { count: existing.count + count });
      } else {
        await addAquariumStock({ aquariumId, speciesId: addSpeciesId, count });
      }
      await load();
      setAddSpeciesId('');
      setAddCount('');
      setShowAddFish(false);
    } catch (err) {
      console.error(err);
      alert('Impossible d\'ajouter.');
    }
  };

  const handleRemoveStock = async (id: string) => {
    if (!confirm('Retirer cette espèce du bac ?')) return;
    try {
      await deleteAquariumStock(id);
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCount = async (entry: AquariumStock, newCount: number) => {
    if (newCount < 1) return;
    try {
      await updateAquariumStock(entry.id, { count: newCount });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const unlinkedReadings = allReadings.filter((r) => !r.aquariumId || r.aquariumId === '');

  const handleLinkReading = async (reading: WaterReading) => {
    try {
      await updateReading(reading.id, { aquariumId });
      await load();
      setShowLinkReading(false);
    } catch (err) {
      console.error(err);
      alert('Impossible de lier le relevé.');
    }
  };

  const handleDetachReading = async (reading: WaterReading) => {
    if (!confirm('Détacher ce relevé du bac ?')) return;
    try {
      await updateReading(reading.id, { aquariumId: undefined });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !aquarium) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        {loading ? 'Chargement…' : 'Aquarium introuvable.'}
      </div>
    );
  }

  const speciesById = Object.fromEntries(speciesList.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-slate-600 hover:text-cyan-600 text-sm font-medium"
      >
        <ArrowLeft size={18} />
        Retour aux aquariums
      </button>

      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">{aquarium.name}</h2>
        <p className="text-cyan-100">{aquarium.volumeL} L</p>
      </div>

      {lastReading && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-800 mb-2">Dernier relevé</h3>
          <p className="text-sm text-slate-500 mb-2">
            {new Date(lastReading.date).toLocaleDateString()} — pH {lastReading.ph}, GH {lastReading.gh} °dGH
            {lastReading.temperature != null ? `, ${lastReading.temperature} °C` : ''}
          </p>
          {onAddReading && (
            <button
              type="button"
              onClick={onAddReading}
              className="text-sm text-cyan-600 hover:underline"
            >
              Nouveau relevé
            </button>
          )}
        </div>
      )}
      {!lastReading && onAddReading && (
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-slate-600 text-sm">
          Aucun relevé pour cet aquarium. <button type="button" onClick={onAddReading} className="text-cyan-600 hover:underline">Ajouter un relevé</button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-semibold text-slate-800">Relevés de ce bac</h3>
          <button
            type="button"
            onClick={() => setShowLinkReading(true)}
            className="flex items-center gap-2 px-3 py-1.5 border border-cyan-600 text-cyan-600 rounded-lg text-sm font-medium hover:bg-cyan-50"
          >
            <Link2 size={16} />
            Lier un relevé existant
          </button>
        </div>
        {readings.length === 0 ? (
          <div className="p-4 text-center text-slate-500 text-sm">
            Aucun relevé lié. Créez un relevé en choisissant ce bac, ou liez un relevé existant.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {readings.map((r) => (
              <li key={r.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {new Date(r.date).toLocaleDateString()} — pH {r.ph ?? '—'}, GH {r.gh ?? '—'} °dGH
                    {r.temperature != null ? `, ${r.temperature} °C` : ''}
                  </p>
                  {r.notes && <p className="text-xs text-slate-500 mt-0.5">{r.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDetachReading(r)}
                  className="flex items-center gap-1 px-2 py-1 text-slate-500 hover:text-slate-700 text-xs"
                  title="Détacher du bac"
                >
                  <Unlink size={14} />
                  Détacher
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showLinkReading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowLinkReading(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">Lier un relevé existant</h3>
              <button type="button" onClick={() => setShowLinkReading(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              {unlinkedReadings.length === 0 ? (
                <p className="text-sm text-slate-500">Aucun relevé sans bac à lier.</p>
              ) : (
                <ul className="space-y-2">
                  {unlinkedReadings.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => handleLinkReading(r)}
                        className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50 text-sm"
                      >
                        {new Date(r.date).toLocaleDateString()} — pH {r.ph ?? '—'}, GH {r.gh ?? '—'} °dGH
                        {r.temperature != null ? `, ${r.temperature} °C` : ''}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Poissons dans le bac</h3>
          <button
            type="button"
            onClick={() => setShowAddFish(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-cyan-600 text-white rounded-lg text-sm font-medium"
          >
            <Plus size={16} />
            Ajouter des poissons
          </button>
        </div>
        {showAddFish && (
          <form onSubmit={handleAddFish} className="p-4 bg-slate-50 border-b border-slate-100 space-y-3">
            <label className="block text-sm font-medium text-slate-700">Espèce</label>
            <select
              value={addSpeciesId}
              onChange={(e) => setAddSpeciesId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
            >
              <option value="">Choisir…</option>
              {speciesList.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.volumeMinL} L min)</option>
              ))}
            </select>
            <label className="block text-sm font-medium text-slate-700">Nombre</label>
            <input
              type="number"
              min={1}
              value={addCount}
              onChange={(e) => setAddCount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="px-3 py-1.5 bg-cyan-600 text-white rounded-lg text-sm">Ajouter</button>
              <button type="button" onClick={() => setShowAddFish(false)} className="px-3 py-1.5 text-slate-600 text-sm">Annuler</button>
            </div>
          </form>
        )}
        {stock.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-sm">
            Aucun poisson. Cliquez sur « Ajouter des poissons » pour peupler le bac.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {stock.map((entry) => {
              const sp = speciesById[entry.speciesId];
              return (
                <li key={entry.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-slate-800">{sp?.name ?? entry.speciesId}</p>
                    <p className="text-sm text-slate-500">{entry.count} individu(s)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={entry.count}
                      onChange={(e) => handleUpdateCount(entry, parseInt(e.target.value, 10) || 1)}
                      className="w-14 rounded border border-slate-300 p-1 text-center text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveStock(entry.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500"
                      title="Retirer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {stock.length > 0 && lastReading && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Compatibilité des paramètres</h3>
            <p className="text-xs text-slate-500 mt-1">Comparaison du dernier relevé avec les exigences de chaque espèce.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {stock.map((entry) => {
              const sp = speciesById[entry.speciesId];
              if (!sp) return null;
              const tempStatus = getParamCompatibility(lastReading.temperature, sp.tempMinC, sp.tempMaxC);
              const phStatus = getParamCompatibility(lastReading.ph, sp.phMin, sp.phMax);
              const ghStatus = getParamCompatibility(lastReading.gh, sp.ghMin ?? 0, sp.ghMax ?? 30);
              const statusLabels: Record<CompatibilityStatus, string> = {
                optimal: 'Optimal',
                attention: 'Attention',
                inadapté: 'Inadapté',
                'non_renseigné': 'Non renseigné',
              };
              const StatusIcon = (status: CompatibilityStatus) => {
                if (status === 'optimal') return <CheckCircle className="text-emerald-500" size={18} />;
                if (status === 'attention') return <AlertTriangle className="text-amber-500" size={18} />;
                if (status === 'inadapté') return <XCircle className="text-red-500" size={18} />;
                return <span className="text-slate-400 text-xs">—</span>;
              };
              return (
                <div key={entry.id} className="p-4">
                  <p className="font-medium text-slate-800 mb-2">{sp.name}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      {StatusIcon(tempStatus)}
                      <span>Temp. : {statusLabels[tempStatus]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {StatusIcon(phStatus)}
                      <span>pH : {statusLabels[phStatus]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {StatusIcon(ghStatus)}
                      <span>GH : {statusLabels[ghStatus]}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AquariumDetail;
