/**
 * O cabeçalho do número da empresa na lista de empresas do painel do dono
 * passa por t(): a lista mistura empresas de vários países e a linha não sabe
 * o país, então o cabeçalho usa a chave "CNPJ", cujas traduções já são neutras
 * ("Vergi numarası", "Ondernemingsnummer", "Numéro d'entreprise"). No Brasil
 * continua "CNPJ".
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { traduzir } from "@/lib/i18n/dicionario";

const RAIZ = join(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(join(RAIZ, rel), "utf8");

describe("2. cabeçalho do número da empresa na lista de empresas", () => {
  it("o cabeçalho passa por t() nas duas tabelas (carregando e carregada)", () => {
    const tabela = ler("components/admin/tenants/TenantsTable.tsx");
    expect(tabela).not.toMatch(/"CNPJ",/);
    expect(tabela).not.toMatch(/>CNPJ</);
    expect(tabela.match(/t\("CNPJ"\)/g)?.length).toBe(2);
  });

  it("turco mostra o termo do glossário; português continua CNPJ", () => {
    expect(traduzir("CNPJ", "tr")).toBe("Vergi numarası");
    expect(traduzir("CNPJ", "pt-BR")).toBe("CNPJ");
  });
});
