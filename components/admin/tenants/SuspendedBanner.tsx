"use client";
import { Warning } from "@/lib/ui/icons";
import { useT } from "@/hooks/i18n/useT";

interface SuspendedBannerProps {
  suspendedAt: string;
  reason?: string;
}

function formatRelativePtBr(
  isoDate: string,
  t: (texto: string) => string = (texto) => texto,
): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return t("hoje");
  if (diffDays === 1) return t("ontem");
  if (diffDays < 7) return t("há {tempo}").replace("{tempo}", `${diffDays} ${t("dias")}`);
  if (diffDays < 30) {
    const n = Math.floor(diffDays / 7);
    return t("há {tempo}").replace("{tempo}", `${n} ${n > 1 ? t("semanas") : t("semana")}`);
  }
  if (diffDays < 365) {
    const n = Math.floor(diffDays / 30);
    return t("há {tempo}").replace("{tempo}", `${n} ${n > 1 ? t("meses") : t("mês")}`);
  }
  const n = Math.floor(diffDays / 365);
  return t("há {tempo}").replace("{tempo}", `${n} ${n > 1 ? t("anos") : t("ano")}`);
}

/**
 * O motivo que o PRÓPRIO SISTEMA grava em `organizations.suspended_reason` é
 * um texto fixo em português: "Falta de pagamento" (`MOTIVO_DA_SUSPENSAO`,
 * `lib/cobranca/sincronizar.ts`) e "Aguardando o primeiro pagamento" (a
 * cobrança de entrada, no banco). Esses dois saem no idioma de quem lê, cada
 * um pela sua chave literal; o motivo que um administrador digitou é dado
 * dele e sai como foi digitado. Em português o texto sai idêntico.
 */
function motivoNoIdioma(motivo: string, t: (texto: string) => string): string {
  if (motivo === "Falta de pagamento") return t("Falta de pagamento");
  if (motivo === "Aguardando o primeiro pagamento") return t("Aguardando o primeiro pagamento");
  return motivo;
}

export function SuspendedBanner({ suspendedAt, reason }: SuspendedBannerProps) {
  const t = useT();
  return (
    <div
      role="region"
      aria-label={t("Tenant Suspenso")}
      className="sticky top-0 z-10 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
    >
      <Warning size={18} weight="fill" className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      <p className="text-sm">
        <span className="font-semibold">{t("Tenant suspenso")}</span>{" "}
        {formatRelativePtBr(suspendedAt, t)}.{" "}
        <span className="text-amber-800 dark:text-amber-300">
          {reason == null ? t("Sem razão registrada.") : motivoNoIdioma(reason, t)}
        </span>
      </p>
    </div>
  );
}
