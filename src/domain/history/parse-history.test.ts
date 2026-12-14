import { describe, expect, it } from "vitest";
import { parseHistoryText } from "./parse-history";

describe("history importer", () => {
	it("accepts approved, enrolled and credit releases while normalizing aliases", () => {
		const result = parseHistoryText(`
      ALUNO DE TESTE\nCartão 000123
      2026/1 [ENG09025] SISTEMAS DE INFORMAÇÃO 4 60 0 - Matriculado
      2025/1 [ENG09008] ENGENHARIA DA QUALIDADE A 4 60 0 B Aprovado
      2024/2 [DIR04016] TOPICOS JURÍDICOS E SOCIAIS 2 30 0 - Liberação com crédito
      2024/2 [ENG01140] RESISTÊNCIA DOS MATERIAIS A 4 60 0 - Cancelado com Justificativa
    `);
		expect(result.items.map((item) => item.code)).toEqual([
			"ENG09025",
			"ENG09008",
			"DIR04423",
		]);
		expect(result.studentName).toBe("ALUNO DE TESTE");
		expect(result.enrollment).toBe("000123");
	});
});

it("counts alternatives and the renamed project course once each", () => {
	const result = parseHistoryText(`
    [MAT01214] Aprovado
    [MAT01355] Aprovado
    [MAT01215] Aprovado
    [ENG09X13] Aprovado
    [ENG09062] Aprovado
  `);
	expect(result.items.map((s) => s.code)).toEqual([
		"MAT01355",
		"MAT01169",
		"ENG09062",
	]);
	expect(result.ignoredCodes).toEqual([]);
});
