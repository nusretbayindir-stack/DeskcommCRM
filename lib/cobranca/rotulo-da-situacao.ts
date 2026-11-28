import { ROTULO_DO_ESTADO } from "./rotulos";
import type { EstadoDaAssinatura } from "./vocabulario";

/**
 * `trial` com a data de fim já passada: o plano de 0 dia nasce assim (a
 * atribuição grava `trial_ate = agora`), e chamar isso de "Teste grátis" diz à
 * empresa que ela ainda tem um teste que já acabou. O estado gravado não muda;
 * só o rótulo conta o que de fato falta: o primeiro pagamento.
 *
 * Mora aqui, e não no cartão (`components/admin/tenants/CardDeCobranca.tsx`,
 * "use client"), para que a tabela de Cobrança — Server Component — use a
 * MESMA regra: função exportada de módulo cliente não se chama no servidor.
 */
export function testeJaAcabou(
  a: { estado: EstadoDaAssinatura; trial_ate: string | null },
  agora = Date.now(),
): boolean {
  return a.estado === "trial" && a.trial_ate !== null && new Date(a.trial_ate).getTime() <= agora;
}

/** A chave de `t()` da situação da assinatura, a mesma no cartão e na tabela. */
export function rotuloDaSituacao(
  a: { estado: EstadoDaAssinatura; trial_ate: string | null },
  agora = Date.now(),
): string {
  return testeJaAcabou(a, agora) ? "Aguardando o primeiro pagamento" : ROTULO_DO_ESTADO[a.estado];
}
