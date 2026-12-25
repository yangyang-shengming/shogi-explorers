// 學生的紀錄只存在這台裝置。讀進來的每一筆都要檢查，壞掉的略過，不影響其他筆。
const PREFIX = 'shogi-explorers:v1:';
const KINDS = new Set(['practice', 'duel', 'match', 'diary']);
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

export function cleanRecord(r) {
  if (!r || typeof r !== 'object' || !KINDS.has(r.kind) || typeof r.id !== 'string' || !r.id || Number.isNaN(Date.parse(r.at))) return null;
  return { id: r.id.slice(0, 60), kind: r.kind, at: new Date(r.at).toISOString(), title: text(r.title, 60), result: text(r.result, 80), note: text(r.note, 500), kif: text(r.kif, 20000) };
}

export function createStore(storage) {
  const read = (key, fallback) => {
    try { return JSON.parse(storage.getItem(PREFIX + key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => {
    try { storage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
  };
  const records = () => {
    const list = read('records', []);
    return (Array.isArray(list) ? list : []).map(cleanRecord).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  };
  const progress = () => {
    const p = read('progress', {});
    return Object.fromEntries(Object.entries(p && typeof p === 'object' ? p : {}).filter(([, v]) => typeof v === 'string'));
  };
  return {
    records,
    progress,
    done(id) { const p = progress(); if (p[id]) return true; return write('progress', { ...p, [id]: new Date().toISOString() }); },
    add(record) {
      const clean = cleanRecord({ id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, at: new Date().toISOString(), ...record });
      return clean && write('records', [clean, ...records()]) ? clean : null;
    },
    note(id, note) { return write('records', records().map(r => (r.id === id ? { ...r, note: text(note, 500) } : r))); },
    remove(id) { return write('records', records().filter(r => r.id !== id)); },
    exportAll() { return { app: 'shogi-explorers', version: 1, records: records(), progress: progress() }; },
    // 匯入只會加進來，不會刪掉原本的
    importAll(data) {
      if (data?.app !== 'shogi-explorers' || data.version !== 1 || !Array.isArray(data.records)) throw new Error('這不是將棋探險隊的紀錄檔。');
      const have = records();
      const ids = new Set(have.map(r => r.id));
      const fresh = data.records.map(cleanRecord).filter(r => r && !ids.has(r.id));
      const old = progress();
      const extra = Object.fromEntries(Object.entries(data.progress && typeof data.progress === 'object' ? data.progress : {}).filter(([k, v]) => typeof v === 'string' && !Object.hasOwn(old, k)));
      if (!write('records', [...fresh, ...have]) || !write('progress', { ...extra, ...old })) throw new Error('這台裝置存不下，紀錄沒有匯入。');
      return fresh.length;
    },
    setting(key, value) { const s = read('settings', {}); if (value === undefined) return s?.[key]; return write('settings', { ...s, [key]: value }); },
  };
}

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
export function openStore() {
  try { const s = globalThis.localStorage; s.getItem('x'); return createStore(s); } catch { return createStore(memory()); }
}
