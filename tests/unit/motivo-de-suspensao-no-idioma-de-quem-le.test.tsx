/**
 * O motivo de suspensão que o PRÓPRIO SISTEMA grava sai no idioma de quem lê
 * (conferência de tela de 2026-11-08 na Bélgica: "Aguardando o primeiro
 * pagamento" aparecia em português numa tela em turco). O motivo digitado à
 * mão sai como foi digitado; o português é o controle e sai idêntico.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { SuspendedBanner } from "@/components/admin/tenants/SuspendedBanner";
import { IdiomaProvider } from "@/lib/i18n/IdiomaProvider";
import { traduzir } from "@/lib/i18n/dicionario";

afterEach(cleanup);

const RAIZ = join(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(join(RAIZ, rel), "utf8");

function noIdioma(locale: string, filho: ReactNode) {
  return render(createElement(IdiomaProvider, { locale, children: filho }));
}

describe("1. motivo de suspensão gravado pelo sistema", () => {
  it("turco: 'Aguardando o primeiro pagamento' sai em turco", () => {
    noIdioma("tr", createElement(SuspendedBanner, { suspendedAt: "2026-11-01T00:00:00Z", reason: "Aguardando o primeiro pagamento" }));
    expect(screen.getByText("İlk ödeme bekleniyor")).toBeTruthy();
    expect(screen.queryByText("Aguardando o primeiro pagamento")).toBeNull();
  });

  it("holandês e francês: 'Falta de pagamento' sai no idioma", () => {
    noIdioma("nl", createElement(SuspendedBanner, { suspendedAt: "2026-11-01T00:00:00Z", reason: "Falta de pagamento" }));
    expect(screen.queryByText("Falta de pagamento")).toBeNull();
    cleanup();
    noIdioma("fr", createElement(SuspendedBanner, { suspendedAt: "2026-11-01T00:00:00Z", reason: "Falta de pagamento" }));
    expect(screen.queryByText("Falta de pagamento")).toBeNull();
  });

  it("português: o motivo sai idêntico", () => {
    noIdioma("pt-BR", createElement(SuspendedBanner, { suspendedAt: "2026-11-01T00:00:00Z", reason: "Falta de pagamento" }));
    expect(screen.getByText("Falta de pagamento")).toBeTruthy();
  });

  it("motivo digitado à mão sai como foi digitado, em qualquer idioma", () => {
    noIdioma("tr", createElement(SuspendedBanner, { suspendedAt: "2026-11-01T00:00:00Z", reason: "Pedido do cliente por telefone" }));
    expect(screen.getByText("Pedido do cliente por telefone")).toBeTruthy();
  });

  it("os motivos que o sistema grava são os que a faixa conhece", () => {
    // Se um destes textos mudar onde é gravado, a faixa deixa de traduzi-lo
    // em silêncio: este teste aponta a divergência.
    expect(ler("lib/cobranca/sincronizar.ts")).toContain('const MOTIVO_DA_SUSPENSAO = "Falta de pagamento";');
    const baseline = ler("supabase/baseline.sql");
    // A ÚLTIMA definição de cada função é a que o banco instala (baseline =
    // dump + apêndice): procurar no arquivo inteiro acharia o corpo antigo.
    for (const fn of ["fn_trial_na_criacao_da_org", "fn_create_tenant_with_owner"]) {
      const i = baseline.lastIndexOf(`create or replace function public.${fn}`);
      expect(i, fn).toBeGreaterThan(-1);
      const corpo = baseline.slice(i, baseline.indexOf("$$;", i));
      expect(corpo, fn).toContain("'cobranca', 'Aguardando o primeiro pagamento', null");
    }
    // E nenhum motivo FIXO novo passa por fn_suspender_organizacao sem a faixa conhecê-lo.
    const fixos = new Set(
      [...baseline.matchAll(/fn_suspender_organizacao\([^,()]+,\s*'[a-z_]+',\s*'([^']+)'/g)].map((m) => m[1]),
    );
    expect([...fixos].sort()).toEqual(["Aguardando o primeiro pagamento"]);
    const faixa = ler("components/admin/tenants/SuspendedBanner.tsx");
    expect(faixa).toContain('"Falta de pagamento"');
    expect(faixa).toContain('"Aguardando o primeiro pagamento"');
  });

  it("os dois motivos têm tradução em tr, nl, fr e es", () => {
    for (const motivo of ["Falta de pagamento", "Aguardando o primeiro pagamento"]) {
      for (const idioma of ["tr", "nl", "fr", "es"] as const) {
        expect(traduzir(motivo, idioma), `${motivo} em ${idioma}`).not.toBe(motivo);
      }
    }
  });
});

