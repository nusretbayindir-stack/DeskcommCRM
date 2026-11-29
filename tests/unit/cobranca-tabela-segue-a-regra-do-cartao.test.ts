/**
 * A tabela de Cobrança do painel do dono segue a regra do cartão da empresa
 * (U33, "Eksik kaldı"): plano de 0 dia ou teste já acabado é "Aguardando o
 * primeiro pagamento", não "Teste grátis". A regra é uma só, em
 * lib/cobranca/rotulo-da-situacao.ts.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { rotuloDaSituacao } from "@/lib/cobranca/rotulo-da-situacao";

const RAIZ = join(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(join(RAIZ, rel), "utf8");

describe("4. a tabela de Cobrança segue a regra do cartão", () => {
  const agora = Date.parse("2026-11-29T00:00:00Z");

  it("teste já acabado (plano de 0 dia) → Aguardando o primeiro pagamento", () => {
    expect(rotuloDaSituacao({ estado: "trial", trial_ate: "2026-11-01T00:00:00Z" }, agora)).toBe(
      "Aguardando o primeiro pagamento",
    );
  });

  it("teste em curso continua Teste grátis; os outros estados não mudam", () => {
    expect(rotuloDaSituacao({ estado: "trial", trial_ate: "2026-12-01T00:00:00Z" }, agora)).toBe("Teste grátis");
    expect(rotuloDaSituacao({ estado: "ativa", trial_ate: null }, agora)).toBe("Em dia");
    expect(rotuloDaSituacao({ estado: "em_atraso", trial_ate: "2026-11-01T00:00:00Z" }, agora)).toBe("Em atraso");
  });

  it("a página de Cobrança e o cartão usam a mesma regra", () => {
    const pagina = ler("app/admin/(protected)/cobranca/page.tsx");
    expect(pagina).toContain("rotuloDaSituacao(");
    expect(pagina).not.toContain("t(ROTULO_DO_ESTADO[a.estado])");
    expect(ler("components/admin/tenants/CardDeCobranca.tsx")).toContain("rotuloDaSituacao(");
  });
});
