/**
 * Service de données : appelle l’API PHP (MySQL) au lieu du stockage local.
 * Base URL : /api (proxy Vite en dev vers le serveur PHP).
 */
import type { WaterReading, Aquarium, AquariumStock } from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ——— Readings ———
export async function getReadings(aquariumId?: string): Promise<WaterReading[]> {
  const q = aquariumId != null ? `?aquarium_id=${encodeURIComponent(aquariumId)}` : '';
  return request<WaterReading[]>(`/readings.php${q}`);
}

export async function createReading(
  reading: Omit<WaterReading, 'id'>
): Promise<WaterReading> {
  const body = {
    date: reading.date,
    aquariumId: reading.aquariumId ?? null,
    no2: reading.no2,
    no3: reading.no3,
    gh: reading.gh,
    kh: reading.kh,
    ph: reading.ph,
    cl2: reading.cl2,
    co2: reading.co2,
    temperature: reading.temperature ?? null,
    notes: reading.notes ?? null,
  };
  return request<WaterReading>('/readings.php', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateReading(
  id: string,
  updates: Partial<Pick<WaterReading, 'aquariumId'>>
): Promise<WaterReading> {
  return request<WaterReading>('/readings.php', {
    method: 'PATCH',
    body: JSON.stringify({
      id,
      aquariumId: updates.aquariumId ?? null,
    }),
  });
}

export async function deleteReading(id: string): Promise<void> {
  return request<void>(`/readings.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ——— Aquariums ———
export async function getAquariums(): Promise<Aquarium[]> {
  return request<Aquarium[]>('/aquariums.php');
}

export async function getAquarium(id: string): Promise<Aquarium | undefined> {
  try {
    return await request<Aquarium>(`/aquariums.php?id=${encodeURIComponent(id)}`);
  } catch {
    return undefined;
  }
}

export async function createAquarium(
  aquarium: Omit<Aquarium, 'id'>
): Promise<Aquarium> {
  const body = {
    name: aquarium.name,
    volumeL: aquarium.volumeL,
    createdAt: aquarium.createdAt ?? new Date().toISOString(),
  };
  return request<Aquarium>('/aquariums.php', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateAquarium(
  id: string,
  updates: Partial<Omit<Aquarium, 'id'>>
): Promise<Aquarium> {
  return request<Aquarium>('/aquariums.php', {
    method: 'PUT',
    body: JSON.stringify({ id, ...updates }),
  });
}

export async function deleteAquarium(id: string): Promise<void> {
  return request<void>(`/aquariums.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ——— Aquarium stock (poissons) ———
export async function getAquariumStock(
  aquariumId: string
): Promise<AquariumStock[]> {
  return request<AquariumStock[]>(
    `/aquarium_stock.php?aquarium_id=${encodeURIComponent(aquariumId)}`
  );
}

export async function addAquariumStock(
  entry: Omit<AquariumStock, 'id'>
): Promise<AquariumStock> {
  return request<AquariumStock>('/aquarium_stock.php', {
    method: 'POST',
    body: JSON.stringify({
      aquariumId: entry.aquariumId,
      speciesId: entry.speciesId,
      count: entry.count,
    }),
  });
}

export async function updateAquariumStock(
  id: string,
  updates: Partial<Pick<AquariumStock, 'count'>>
): Promise<AquariumStock> {
  return request<AquariumStock>('/aquarium_stock.php', {
    method: 'PUT',
    body: JSON.stringify({ id, count: updates.count }),
  });
}

export async function deleteAquariumStock(id: string): Promise<void> {
  return request<void>(`/aquarium_stock.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}
