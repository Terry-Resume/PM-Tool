// The numbers on the project overview: velocity, milestone forecasts and health.
import { describe, expect, it } from 'vitest';
import { TODAY, addDays } from '../src/lib/dates';
import { forecast, msStatus, projectHealth, velocity } from '../src/model/selectors';
import type { Project, Ticket } from '../src/model/types';

const ticket = (id: string, points: number, extra: Partial<Ticket> = {}): Ticket => ({
  id, key: `T-${id}`, title: id, type: 'task', status: 'todo', priority: 'medium', severity: null, points,
  assignee: null, sprintId: null, epicId: 'e1', start: null, due: null, deps: [], votes: 0, reporter: '', labels: '',
  desc: '', createdAt: addDays(TODAY, -30), startedAt: null, doneAt: null, rank: 0, ...extra,
} as Ticket);

/** A project with three closed sprints of 10 points each and one milestone. */
function project(remaining: number, milestoneInDays: number, extra: Partial<Project> = {}): Project {
  const tickets: Record<string, Ticket> = {};
  for (let i = 0; i < remaining; i++) tickets[`r${i}`] = ticket(`r${i}`, 1);
  tickets.done = ticket('done', 5, { status: 'done', doneAt: addDays(TODAY, -20) });
  return {
    id: 'p', createdAt: TODAY, name: 'Test', key: 'T', desc: '', members: [],
    sprints: [1, 2, 3].map(n => ({ id: `s${n}`, name: `Sprint ${n}`, start: addDays(TODAY, -14 * (4 - n) - 1), end: addDays(TODAY, -14 * (3 - n) - 2), goal: '', status: 'closed' as const, committed: 10, completed: 10 })),
    epics: [{ id: 'e1', title: 'Epic', start: TODAY, end: addDays(TODAY, 60), color: '', milestoneId: 'm1' }],
    milestones: [{ id: 'm1', title: 'Alpha', date: addDays(TODAY, milestoneInDays) }],
    risks: [], retros: [], impl: { phases: [], tasks: [] }, baseline: null, settings: { sprintDays: 14 }, nextNum: 1,
    tickets, ...extra,
  } as Project;
}

describe('velocity', () => {
  it('averages the last three closed sprints', () => {
    expect(velocity(project(0, 30))).toBe(10);
  });
  it('is zero before any sprint has closed', () => {
    expect(velocity(project(5, 30, { sprints: [] }))).toBe(0);
  });
});

describe('milestone forecast', () => {
  it('needs two sprints for 20 points at 10 a sprint', () => {
    const f = forecast(project(20, 60), ['e1']);
    expect(f.rem).toBe(20);
    expect(f.date).toBe(addDays(TODAY, 27));
  });
  it('is on track when the forecast lands before the date', () => {
    expect(msStatus(project(20, 60), project(20, 60).milestones[0]).st).toBe('On track');
  });
  it('is at risk within a week of the date', () => {
    const p = project(20, 23);
    expect(msStatus(p, p.milestones[0]).st).toBe('At risk');
  });
  it('is off track more than a week late', () => {
    const p = project(40, 30);
    expect(msStatus(p, p.milestones[0]).st).toBe('Off track');
  });
  it('is missed once the date has passed', () => {
    const p = project(5, -1);
    expect(msStatus(p, p.milestones[0]).st).toBe('Missed');
  });
});

describe('project health', () => {
  it('names the milestone that makes it off track', () => {
    const [cls, label, why] = projectHealth(project(40, 30));
    expect([cls, label]).toEqual(['bad', 'Off track']);
    expect(why).toMatch(/^Alpha forecast .*days? after its .* target$/);
  });
  it('says why it is on track', () => {
    const [cls, label, why] = projectHealth(project(5, 60));
    expect([cls, label]).toEqual(['ok', 'On track']);
    expect(why).toMatch(/on time/);
  });
  it('is not started with no tickets and no milestones', () => {
    expect(projectHealth(project(0, 30, { tickets: {}, milestones: [] }))[1]).toBe('Not started');
  });
});
