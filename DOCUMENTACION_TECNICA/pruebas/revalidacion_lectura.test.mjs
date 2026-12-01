import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const source = await fs.readFile(new URL('../../VERSION_ACTUAL/DEMO_CONTABLE_V0.2/index.html', import.meta.url), 'utf8');
const start = source.indexOf('   const oldTotal=duplicate.total');
const end = source.indexOf('   const keepSector=', start);
assert.ok(start >= 0 && end > start, 'Debe existir el bloque de revalidacion de duplicados');
const block = source.slice(start, end);
assert.match(block, /readerDateToISO\(duplicate\.date\)!==record\.date/);
assert.match(block, /oldTotal!==record\.total/);
assert.match(block, /String\(duplicate\.currency\|\|"No determinada"\).*String\(record\.currency\)/);
const evaluate = new Function('duplicate', 'record', 'readerDateToISO', 'oldStatus',
  block + '\nreturn {dateChanged, amountChanged, needsRevalidation, keepStatus};');
const date = value => value;
const duplicate = (status='Validado', total=100, currency='ARS', fecha='2026-11-01') => ({status,total,currency,date:fecha});
const record = (total=100, currency='ARS', fecha='2026-11-01') => ({total,currency,date:fecha});
const run = (d,r) => evaluate(d,r,date,d.status);

test('mantiene Validado cuando fecha, importe y moneda no cambian', () => {
  const out=run(duplicate(),record());
  assert.equal(out.needsRevalidation,false);
  assert.equal(out.keepStatus,'Validado');
});
test('revalida si cambia la fecha', () => {
  const out=run(duplicate(),record(100,'ARS','2026-11-02'));
  assert.equal(out.dateChanged,true);
  assert.equal(out.keepStatus,'Por revisar');
});
test('revalida si cambia el importe', () => {
  const out=run(duplicate(),record(101));
  assert.equal(out.amountChanged,true);
  assert.equal(out.keepStatus,'Por revisar');
});
test('revalida si cambia la moneda con importe previo informado', () => {
  const out=run(duplicate(),record(100,'USD'));
  assert.equal(out.amountChanged,true);
  assert.equal(out.keepStatus,'Por revisar');
});
test('revalida si cambia la moneda aunque el importe previo este vacio', () => {
  const out=run(duplicate('Validado',null,'No determinada'),record(null,'USD'));
  assert.equal(out.amountChanged,true);
  assert.equal(out.keepStatus,'Por revisar');
});
test('no revalida un registro Por revisar solo por la diferencia de campos', () => {
  const out=run(duplicate('Por revisar'),record(101,'USD','2026-11-02'));
  assert.equal(out.needsRevalidation,false);
  assert.equal(out.keepStatus,'Por revisar');
});
test('revalida tambien un registro Vinculado si cambian sus datos principales', () => {
  const out=run(duplicate('Vinculado'),record(99));
  assert.equal(out.needsRevalidation,true);
  assert.equal(out.keepStatus,'Por revisar');
});
