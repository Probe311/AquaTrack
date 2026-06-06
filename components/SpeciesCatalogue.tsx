import React, { useState, useEffect } from 'react';
import { Fish, Search, X } from 'lucide-react';
import type { FishSpecies } from '../types';

const SPECIES_JSON = '/data/species.json';

const SpeciesCatalogue: React.FC = () => {
  const [species, setSpecies] = useState<FishSpecies[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('');
  const [selected, setSelected] = useState<FishSpecies | null>(null);

  useEffect(() => {
    fetch(SPECIES_JSON)
      .then((r) => r.json())
      .then((data: FishSpecies[]) => setSpecies(Array.isArray(data) ? data : []))
      .catch((e) => console.error('Failed to load species', e))
      .finally(() => setLoading(false));
  }, []);

  const filtered = species.filter((s) => {
    const matchSearch =
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.scientificName?.toLowerCase().includes(search.toLowerCase())) ||
      (s.family?.toLowerCase().includes(search.toLowerCase()));
    const matchDiff = !filterDifficulty || s.difficulty === filterDifficulty;
    return matchSearch && matchDiff;
  });
  const sortedForDisplay = [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'fr'));

  const difficulties: (FishSpecies['difficulty'] | '')[] = ['', 'très facile', 'facile', 'modéré', 'difficile'];

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Chargement du catalogue…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, famille…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={filterDifficulty}
          onChange={(e) => setFilterDifficulty(e.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
        >
          {difficulties.map((d) => (
            <option key={d || 'all'} value={d}>{d ? d : 'Toutes difficultés'}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-slate-500">
        {filtered.length} espèce(s) — Données issues de Fishipedia.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedForDisplay.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelected(s)}
            className="bg-white rounded-xl border border-slate-200 p-4 text-left hover:border-cyan-300 hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-50 flex items-center justify-center shrink-0">
                <Fish className="text-cyan-600" size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-800 truncate">{s.name}</p>
                {s.scientificName && (
                  <p className="text-xs text-slate-500 italic truncate">{s.scientificName}</p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  {s.volumeMinL} L min · {s.tempMinC}-{s.tempMaxC} °C · pH {s.phMin}-{s.phMax}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="species-modal-title"
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <h3 id="species-modal-title" className="text-xl font-bold text-slate-800">{selected.name}</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
                aria-label="Fermer"
              >
                <X size={24} />
              </button>
            </div>
            {selected.scientificName && (
              <p className="text-sm text-slate-500 italic mb-2">{selected.scientificName}</p>
            )}
            {selected.family && (
              <p className="text-xs text-slate-400 mb-4">Famille : {selected.family}</p>
            )}
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {(selected.sizeMinCm != null || selected.sizeMaxCm != null) && (
                <>
                  <dt className="text-slate-500">Taille</dt>
                  <dd className="text-slate-800">{selected.sizeMinCm ?? '?'}–{selected.sizeMaxCm ?? '?'} cm</dd>
                </>
              )}
              <dt className="text-slate-500">Volume min</dt>
              <dd className="text-slate-800">{selected.volumeMinL} L</dd>
              <dt className="text-slate-500">Population min</dt>
              <dd className="text-slate-800">{selected.populationMin}</dd>
              <dt className="text-slate-500">Température</dt>
              <dd className="text-slate-800">{selected.tempMinC}–{selected.tempMaxC} °C</dd>
              <dt className="text-slate-500">pH</dt>
              <dd className="text-slate-800">{selected.phMin}–{selected.phMax}</dd>
              {(selected.ghMin != null || selected.ghMax != null) && (
                <>
                  <dt className="text-slate-500">GH</dt>
                  <dd className="text-slate-800">{selected.ghMin ?? '?'}–{selected.ghMax ?? '?'} °dGH</dd>
                </>
              )}
              {selected.difficulty && (
                <>
                  <dt className="text-slate-500">Difficulté</dt>
                  <dd className="text-slate-800">{selected.difficulty}</dd>
                </>
              )}
              {selected.robustness && (
                <>
                  <dt className="text-slate-500">Robustesse</dt>
                  <dd className="text-slate-800">{selected.robustness}</dd>
                </>
              )}
              {selected.behavior && (
                <>
                  <dt className="text-slate-500">Comportement</dt>
                  <dd className="text-slate-800">{selected.behavior}</dd>
                </>
              )}
              {selected.availability && (
                <>
                  <dt className="text-slate-500">Disponibilité</dt>
                  <dd className="text-slate-800">{selected.availability}</dd>
                </>
              )}
            </dl>
            {selected.sourceUrl && (
              <p className="mt-4 text-xs text-slate-400">
                Source : <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-600 hover:underline">Fishipedia</a>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SpeciesCatalogue;
