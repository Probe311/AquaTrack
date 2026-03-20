import React, { useState, useEffect } from 'react';
import { Fish, Plus, ChevronRight, Trash2 } from 'lucide-react';
import type { Aquarium } from '../types';
import {
  getAquariums,
  createAquarium,
  deleteAquarium,
} from '../services/storage';

interface AquariumListProps {
  onSelectAquarium: (id: string) => void;
}

const AquariumList: React.FC<AquariumListProps> = ({ onSelectAquarium }) => {
  const [aquariums, setAquariums] = useState<Aquarium[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState('');
  const [formVolume, setFormVolume] = useState('');

  const load = async () => {
    try {
      const list = await getAquariums();
      setAquariums(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const vol = parseFloat(formVolume.replace(',', '.'));
    if (!formName.trim() || Number.isNaN(vol) || vol <= 0) {
      alert('Nom et volume valide requis.');
      return;
    }
    try {
      const a = await createAquarium({ name: formName.trim(), volumeL: vol });
      setAquariums((prev) => [...prev, a].sort((a, b) => a.name.localeCompare(b.name)));
      setFormName('');
      setFormVolume('');
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert('Impossible de créer l\'aquarium.');
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Supprimer cet aquarium ? Les relevés et le peuplement restent mais ne seront plus associés.')) return;
    try {
      await deleteAquarium(id);
      setAquariums((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
      alert('Impossible de supprimer.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Chargement des aquariums…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Mes aquariums</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium"
        >
          <Plus size={18} />
          Nouvel aquarium
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h3 className="font-semibold text-slate-800">Créer un aquarium</h3>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="ex. Bac principal"
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Volume (L)</label>
            <input
              type="text"
              inputMode="decimal"
              value={formVolume}
              onChange={(e) => setFormVolume(e.target.value)}
              placeholder="ex. 120"
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-cyan-600 text-white rounded-lg text-sm font-medium">
              Créer
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 rounded-lg text-sm">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {aquariums.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <Fish className="mx-auto mb-2 text-slate-300" size={40} />
            Aucun aquarium. Créez-en un pour associer des relevés et des poissons.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {aquariums.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between p-4 hover:bg-slate-50 cursor-pointer group"
                onClick={() => onSelectAquarium(a.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyan-50 flex items-center justify-center">
                    <Fish className="text-cyan-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{a.name}</p>
                    <p className="text-sm text-slate-500">{a.volumeL} L</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, a.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                  <ChevronRight className="text-slate-400 group-hover:text-cyan-600" size={20} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AquariumList;
