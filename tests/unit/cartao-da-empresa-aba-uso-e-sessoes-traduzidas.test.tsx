/**
 * A aba "Uso" e a linha "WAHA sessions" do cartão da empresa no painel do dono
 * têm tradução (conferência de tela de 2026-11-08). Em português saem idênticas.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-query", () => ({
  useInfiniteQuery: () => ({ data: undefined, isLoading: true, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn() }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/admin/tenants/x", useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

import { TenantOverview } from "@/components/admin/tenants/TenantOverview";
import { TabNav } from "@/app/admin/(protected)/tenants/[id]/_tab-nav";
import { IdiomaProvider } from "@/lib/i18n/IdiomaProvider";
import type { TenantCounts, TenantOrganization } from "@/hooks/useTenantDetail";

afterEach(cleanup);

function noIdioma(locale: string, filho: ReactNode) {
  return render(createElement(IdiomaProvider, { locale, children: filho }));
}

const ORG: TenantOrganization = {
  id: "33333333-3333-4333-8333-333333333333",
  slug: "acme",
  display_name: "Acme",
  legal_name: "Acme BV",
  cnpj: null,
  status: "active",
  onboarded_at: null,
  suspended_at: null,
  created_at: "2026-01-01T12:00:00.000Z",
  settings: null,
  country: "BE",
  timezone: "Europe/Brussels",
  locale: "nl-BE",
  currency: "EUR",
  media_retention_days: 180,
  media_retention_enforced: true,
  dpo_email: null,
  privacy_policy_url: null,
};
const COUNTS: TenantCounts = {
  user_count: 1, conversations_count: 0, messages_count: 0, leads_count: 0,
  orders_count: 0, lgpd_requests_pending: 0, ai_invocations_30d: 0, waha_sessions_count: 2,
};
const INTEG = { nuvemshop_status: null, nuvemshop_connected_at: null };

describe("3. aba 'Uso' e linha 'WAHA sessions'", () => {
  it("turco: nenhuma das duas fica em português/inglês", () => {
    noIdioma(
      "tr",
      createElement(TabNav, { basePath: "/admin/tenants/x", tabs: [{ label: "Uso", href: "/usage", disabled: true }] }),
    );
    expect(screen.queryByText("Uso")).toBeNull();
    cleanup();
    noIdioma("tr", createElement(TenantOverview, { organization: ORG, counts: COUNTS, integrations: INTEG }));
    expect(screen.queryByText("WAHA sessions")).toBeNull();
  });

  it("português: as duas saem idênticas", () => {
    noIdioma(
      "pt-BR",
      createElement(TabNav, { basePath: "/admin/tenants/x", tabs: [{ label: "Uso", href: "/usage", disabled: true }] }),
    );
    expect(screen.getByText("Uso")).toBeTruthy();
    cleanup();
    noIdioma("pt-BR", createElement(TenantOverview, { organization: ORG, counts: COUNTS, integrations: INTEG }));
    expect(screen.getByText("WAHA sessions")).toBeTruthy();
  });
});
