#!/usr/bin/env node
// Exercise the actual embedded state store with a minimal localStorage fallback.
const fs = require('fs');
const vm = require('vm');
const app = fs.readFileSync(process.argv[2], 'utf8');
const start = app.indexOf('/* ---------- Автосохранение автономного состояния');
const end = app.indexOf('function curYear()', start);
if (start < 0 || end < 0) throw new Error('Could not isolate state store from app.js');
const values = new Map();
const localStorage = {
  getItem: key => values.has(key) ? values.get(key) : null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: key => values.delete(key)
};
const S = { loggedIn: true, user: 'Учебный оператор', records: [{id: 1, value: 'initial'}], nested: {flag: true}, secretPass: 'never-save' };
const context = {
  S,
  window: {Data: {records: S.records}},
  localStorage,
  console,
  Date,
  JSON,
  Object,
  Promise,
  Error,
  setTimeout,
  clearTimeout,
  toast() {},
  render() {}
};
vm.createContext(context);
vm.runInContext(app.slice(start, end) + '\nglobalThis.__storage=window.SimStorage;', context);
(async () => {
  const api = context.__storage;
  await api.ready;
  const snapshot = api.captureState();
  if (snapshot.schema !== 'scuo.simulator.state' || snapshot.version !== 1) throw new Error('Snapshot schema missing');
  if ('secretPass' in snapshot.state || 'loggedIn' in snapshot.state || 'user' in snapshot.state) throw new Error('Session secrets were included in the snapshot');
  S.records[0].value = 'mutated';
  S.nested.flag = false;
  if (!await api.saveNow()) throw new Error('saveNow did not complete');
  api.restoreState(snapshot);
  if (S.records[0].value !== 'initial' || S.nested.flag !== true) throw new Error('State restore did not recover serialized values');
  if (!S.loggedIn || S.user !== 'Учебный оператор') throw new Error('Explicit restore unexpectedly changed current session');
  await api.saveNamed('mission-test', snapshot);
  const named = await api.loadNamed('mission-test');
  if (!named || named.state.records[0].value !== 'initial') throw new Error('Named snapshot round-trip failed');
  if (!await api.deleteNamed('mission-test') || await api.loadNamed('mission-test')) throw new Error('Named snapshot delete failed');
  let rejected = false;
  try { api.restoreState({schema: 'scuo.simulator.state', version: 99, state: {records: []}}); } catch (_) { rejected = true; }
  if (!rejected) throw new Error('Unsupported state version was accepted');
  console.log('state serialization, fallback save/load, version guard and restore: PASS');
})().catch(e => { console.error(e); process.exitCode = 1; });
