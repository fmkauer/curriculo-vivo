import { describe, expect, it } from 'vitest'
import { parseHistoryText } from './parse-history'

describe('history importer', () => {
  it('accepts approved, enrolled and credit releases while normalizing aliases', () => {
    const result = parseHistoryText(`
      FELIPE MAZZUCO KAUER\nCartão 334153
      2026/1 [ENG09025] SISTEMAS DE INFORMAÇÃO 4 60 0 - Matriculado
      2025/1 [ENG09008] ENGENHARIA DA QUALIDADE A 4 60 0 B Aprovado
      2024/2 [DIR04016] TOPICOS JURÍDICOS E SOCIAIS 2 30 0 - Liberação com crédito
      2024/2 [ENG01140] RESISTÊNCIA DOS MATERIAIS A 4 60 0 - Cancelado com Justificativa
    `)
    expect(result.items.map((item) => item.code)).toEqual(['ENG09025', 'ENG09008', 'DIR04423'])
    expect(result.studentName).toBe('FELIPE MAZZUCO KAUER')
    expect(result.enrollment).toBe('334153')
  })
})
