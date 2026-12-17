import { create } from 'zustand';
import { produce, type Draft } from 'immer';
import type { Project, Ticket, Workspace } from './types';
import { read, subscribe, write } from '../../studio/index';
import { TODAY, nextMonday, addDays, uid } from '../lib/dates';

/* ---------- loading and migration ---------- */
export function normalize(p: any): Project {
  return {
    id: p.id || uid(),
    createdAt: p.createdAt || new Date().toISOString(),
    name: p.name || 'Untitled project',
    key: p.key || 'PRJ',
    desc: p.desc || '',
    members: (p.members || []).map((m: any) => ({ role: '', timeOff: {}, ...m })),
    sprints: p.sprints || [],
    epics: p.epics || [],
    milestones: p.milestones || [],
    risks: p.risks || [],
    retros: p.retros || [],
    impl: { phases: p.impl?.phases || [], tasks: p.impl?.tasks || [] },
    baseline: p.baseline || null,
    settings: p.settings || {},
    nextNum: p.nextNum || 1,
    tickets: Object.fromEntries(Object.entries<any>(p.tickets || {}).map(([k, t]) => [k, { deps: [], votes: 0, labels: '', desc: '', reporter: '', ...t } as Ticket])),
  };
}
/** The workspace is a shared collection: Calendar, People, Finance and Analytics read it too. */
function load(): Workspace {
  const shared = read<Workspace>('workspace');
  return { projects: Object.fromEntries(Object.entries(shared.projects).map(([k, p]) => [k, normalize(p)])) };
}

/* ---------- data store with undo ---------- */
interface Entry { ws: Workspace; label: string; at: number; key?: string }
interface DataState {
  ws: Workspace;
  past: Entry[];
  future: Entry[];
  saveError: boolean;
  /** True while applying a change that came from another app. */
  fromShared: boolean;
  /** Apply a change. `coalesce` merges rapid edits with the same key into one undo step; `silent` skips undo. */
  mutate: (label: string, fn: (d: Draft<Workspace>) => void, opts?: { coalesce?: string; silent?: boolean }) => void;
  undo: () => string | null;
  redo: () => string | null;
}

export const useData = create<DataState>((set, get) => ({
  ws: load(),
  past: [],
  future: [],
  saveError: false,
  fromShared: false,
  mutate(label, fn, opts = {}) {
    const { ws, past } = get();
    const next = produce(ws, fn);
    if (next === ws) return;
    if (opts.silent) return set({ ws: next });
    const last = past[past.length - 1];
    const now = Date.now();
    if (opts.coalesce && last && last.key === opts.coalesce && now - last.at < 1500) {
      last.at = now;
      return set({ ws: next, future: [] });
    }
    set({ ws: next, past: [...past.slice(-99), { ws, label, at: now, key: opts.coalesce }], future: [] });
  },
  undo() {
    const { past, ws, future } = get();
    const e = past[past.length - 1];
    if (!e) return null;
    set({ ws: e.ws, past: past.slice(0, -1), future: [...future, { ws, label: e.label, at: Date.now() }] });
    return e.label;
  },
  redo() {
    const { past, ws, future } = get();
    const e = future[future.length - 1];
    if (!e) return null;
    set({ ws: e.ws, future: future.slice(0, -1), past: [...past, { ws, label: e.label, at: Date.now() }] });
    return e.label;
  },
}));

let saveT: ReturnType<typeof setTimeout> | undefined, pending: string | null = null, saving = false;
function flush() {
  clearTimeout(saveT);
  if (pending === null) return;
  const note = pending;
  pending = null;
  saving = true;
  write('workspace', useData.getState().ws, note || undefined);
  saving = false;
}
useData.subscribe((s, prev) => {
  if (s.ws === prev.ws || s.fromShared) return;
  // Background bookkeeping (silent changes) adds no undo step, so it stays out of the shared activity list too.
  const step = s.past[s.past.length - 1];
  pending = step && step !== prev.past[prev.past.length - 1] ? step.label : pending || '';
  clearTimeout(saveT);
  saveT = setTimeout(flush, 250);
});
// Another app changed the workspace: show it here. Local edits still waiting to be saved go first.
subscribe('workspace', () => {
  if (saving) return;
  flush();
  useData.setState({ ws: load(), fromShared: true });
  useData.setState({ fromShared: false });
});
window.addEventListener('pagehide', flush);

/** Mutate a single project by id. */
export function mutP(pid: string, label: string, fn: (p: Draft<Project>) => void, opts?: { coalesce?: string; silent?: boolean }) {
  useData.getState().mutate(label, d => {
    const p = d.projects[pid];
    if (p) fn(p);
  }, opts);
}

export function blankProject(name: string, key: string, desc = ''): Project {
  const mon = nextMonday();
  return normalize({
    id: uid(),
    name,
    key,
    desc,
    sprints: [{ id: uid(), name: 'Sprint 1', start: mon, end: addDays(mon, 13), goal: '', status: 'planned' }],
    createdAt: new Date().toISOString(),
  });
}
export const todayStamp = TODAY;
