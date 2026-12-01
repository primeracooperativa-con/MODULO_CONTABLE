import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const source = await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html', import.meta.url), 'utf8');
const start = source.indexOf('   const oldTotal=duplicate.total');
const end = source.indexOf('   const keepStatus=', start);
assert.ok(start >= 0 && end > start, 'Debe existir el bloque de revalidacion de duplicados');
const block = source.slice(start, end);
assert.match(block, /readerDateToISO\(duplicate\.date\)!==record\.date/);
assert.match(block, /oldTotal!==record\.total/);
assert.match(block, /String\(duplicate\.currency\|\|"No determinada"\).*String\(record\.currency\)/);
const evaluate = new Function('duplicate', 'record', 'readerDateToISO', block + '\nreturn {dateChanged, amountChanged, needsRevalidation};');
const date = value => value;
const duplicate = (status='Validado', total=100, currency='ARS', fecha='2026-11-01') => ({status,total,currency,date:fecha});
const record = (total=100, currency='ARS', fecha='2026-11-01') => ({total,currency,date:fecha});

test('mantiene Validado cuando fecha, importe y moneda no cambian', () => {
  const d=duplicate(), r=record(), out=evaluate(d,r,date);
  assert.equal(out.needsRevalidation,false);
});
test('revalida si cambia la fecha', () => {
  const out=evaluate(duplicate(),record(100,'ARS','2026-11-02'),date);
  assert.equal(out.dateChanged,true);
  assert.equal(out.needsRevalidation,true);
});
test('revalida si cambia el importe', () => {
  const out=evaluate(duplicate(),record(101),date);
  assert.equal(out.amountChanged,true);
  assert.equal(out.needsRevalidation,true);
});
test('revalida si cambia la moneda con importe previo informado', () => {
  const out=evaluate(duplicate(),record(100,'USD'),date);
  assert.equal(out.amountChanged,true);
  assert.equal(out.needsRevalidation,true);
});
test('revalida si cambia la moneda aunque el importe previo este vacio', () => {
  const out=evaluate(duplicate('Validado',null,'No determinada'),record(null,'USD'),date);
  assert.equal(out.amountChanged,true);
  assert.equal(out.needsRevalidation,true);
});
test('no revalida un registro Por revisar solo por la diferencia de campos', () => {
  const out=evaluate(duplicate('Por revisar'),record(101,'USD','2026-11-02'),date);
  assert.equal(out.needsRevalidation,false);
});
test('revalida tambien un registro Vinculado si cambian sus datos principales', () => {
  const out=evaluate(duplicate('Vinculado'),record(99),date);
  assert.equal(out.needsRevalidation,true);
});
