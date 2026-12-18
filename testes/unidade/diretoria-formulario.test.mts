import assert from "node:assert/strict";
import test from "node:test";
import { lerMembroDoFormulario } from "../../src/lib/gravacao/diretoria.ts";

function form(campos: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(campos)) f.set(k, v);
  return f;
}

test("membro válido: texto aparado e ordem numérica", () => {
  const r = lerMembroDoFormulario(form({ nome: "  Ana   Souza ", cargo: "Presidente", periodo: "2027-2029", ordem: "2", ativo: "sim" }));
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.dados, { nome: "Ana Souza", cargo: "Presidente", periodo: "2027-2029", ordem: 2, ativo: true, fotoMidiaId: null });
});

test("campos obrigatórios e ordem inválida geram erros", () => {
  const r = lerMembroDoFormulario(form({ nome: "", cargo: "", periodo: "", ordem: "-1" }));
  assert.ok(!r.ok);
  if (!r.ok) assert.deepEqual(Object.keys(r.erros).sort(), ["cargo", "nome", "ordem", "periodo"]);
});
