import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function harness(initial) {
  const state = { row: initial, updates: [], predicates: [], removeAfterWrite:false };
  const db = {
    select: () => ({ from: () => ({ where: (predicate) => ({ get: () => state.row && state.row.id === predicate.id ? state.row : null, all: () => [] }) }) }),
    update: () => ({ set: (data) => ({ where: predicate => ({ run: () => { state.predicates.push(predicate);state.updates.push(data); if (state.row) state.row = { ...state.row, ...data };if(state.removeAfterWrite)state.row=null; } }) }) }),
  };
  const stubs = {
    'next/server': { NextResponse: { json: (body, init = {}) => ({ body, status: init.status ?? 200 }) }, NextRequest: class {} },
    '@/db': { db },
    '@/db/schema': { experiments: { id: 'id' }, evaluations: {}, logEntries: {} },
    'drizzle-orm': { eq: (column, id) => ({ column, id }), desc: () => ({}) },
  };
  return { state, stubs };
}

test('missing PATCH returns 404 without update', async () => {
  const h = harness(null);
  const { PATCH } = await loadTypeScript('src/app/api/experiments/[id]/route.ts', { root, stubs: h.stubs });
  const response = await PATCH({ json: async () => ({ title: 'x' }) }, { params: Promise.resolve({ id: 'missing' }) });
  assert.equal(response.status, 404);
  assert.equal(h.state.updates.length, 0);
});

test('missing DELETE returns 404 without update', async () => {
  const h = harness(null);
  const { DELETE } = await loadTypeScript('src/app/api/experiments/[id]/route.ts', { root, stubs: h.stubs });
  const response = await DELETE({}, { params: Promise.resolve({ id: 'missing' }) });
  assert.equal(response.status, 404);
  assert.equal(h.state.updates.length, 0);
});

test('existing DELETE archives the experiment', async () => {
  const h = harness({ id: 'exp-1', status: 'active' });
  const { DELETE } = await loadTypeScript('src/app/api/experiments/[id]/route.ts', { root, stubs: h.stubs });
  const response = await DELETE({}, { params: Promise.resolve({ id: 'exp-1' }) });
  assert.equal(response.status, 200);
  assert.equal(JSON.stringify(h.state.updates), JSON.stringify([{ status: 'archived' }]));
});

test('existing PATCH serializes tags, scopes update and returns merged fields',async()=>{
 const h=harness({id:'exp-1',title:'Old',tags:'[]',status:'active'});const {PATCH}=await loadTypeScript('src/app/api/experiments/[id]/route.ts',{root,stubs:h.stubs});
 const response=await PATCH({json:async()=>({title:'New',tags:['crud'],status:'completed',unexpected:'ignored'})},{params:Promise.resolve({id:'exp-1'})});
 assert.equal(response.status,200);assert.equal(response.body.title,'New');assert.deepEqual(Array.from(response.body.tags),['crud']);assert.equal(h.state.updates[0].tags,'["crud"]');assert.equal(Object.hasOwn(h.state.updates[0],'unexpected'),false);assert.ok(Number.isInteger(h.state.updates[0].completedAt));assert.equal(h.state.predicates[0].id,'exp-1');
});
test('PATCH returns404 if reread disappears after write adapter',async()=>{
 const h=harness({id:'exp-1',tags:'[]'});h.state.removeAfterWrite=true;const {PATCH}=await loadTypeScript('src/app/api/experiments/[id]/route.ts',{root,stubs:h.stubs});const response=await PATCH({json:async()=>({title:'New'})},{params:Promise.resolve({id:'exp-1'})});assert.equal(response.status,404);assert.equal(h.state.updates.length,1);
});
