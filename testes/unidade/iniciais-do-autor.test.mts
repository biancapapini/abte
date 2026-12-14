import { test } from "node:test";
import assert from "node:assert/strict";
import { iniciaisDoNome } from "../../src/lib/texto.ts";

test("iniciais do autor ignoram tratamentos e acentos", () => {
  assert.equal(iniciaisDoNome("Dra. Aline Granato"), "AG");
  assert.equal(iniciaisDoNome("Dr. Fernando Melo Filho"), "FF");
  assert.equal(iniciaisDoNome("Ft. Ana Cristina Sakamoto"), "AS");
  assert.equal(iniciaisDoNome("Érica"), "É");
  assert.equal(iniciaisDoNome("Dra."), "?");
  assert.equal(iniciaisDoNome(""), "?");
});
