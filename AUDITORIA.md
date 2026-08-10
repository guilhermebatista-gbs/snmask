# SNMask v1.1.0 — Tabela de Verificação de Formatos (Fase 1)

Auditoria realizada em agosto/2026. Critério de postais UE: os 6 países mais populosos da zona (DE, FR, IT, ES, NL, PL) + PT (relevância lusófona) + IE (único postal alfanumérico da UE). Fontes oficiais priorizadas; onde a fonte primária é PDF pesado (SWIFT IBAN Registry), fonte técnica secundária foi usada para extração e cruzada com a primária.

## Legenda de tokens
`0` dígito · `A` letra maiúscula · `W` alfanumérico maiúsculo · `K` dígito ou letra K (novo token, criado para o RUT chileno)

| preset | formato vigente em 2026 | exemplo válido | fonte oficial | status |
|---|---|---|---|---|
| **US** |||||
| `phone` | NANP: (NXX) NXX-XXXX, 10 dígitos | (555) 123-4567 | ITU/NANPA (plano NANP inalterado) | confirmado |
| `ssn` | 000-00-0000 (9 dígitos) | 123-45-6789 | SSA.gov | confirmado |
| `ein` | 00-0000000 (9 dígitos) | 12-3456789 | IRS.gov | confirmado |
| `zip` / `zip4` | 00000 / 00000-0000 | 90210-1234 | USPS | confirmado |
| `credit_card` | 16 dígitos em grupos de 4 (Visa/MC) | 4532 1234 5678 9012 | ISO/IEC 7812 | confirmado |
| `date_us` | mm/dd/yyyy | 12/25/2025 | — (convenção) | confirmado |
| `license_plate` | varia por estado; AAA-0000 mantido como exemplo genérico | ABC-1234 | — (sem padrão federal) | confirmado |
| **EU** |||||
| `iban_de` | DE + 2 DV + 18 dígitos (22 chars, BBAN 100% numérico) | DE89 3704 0044 0532 0130 00 | [SWIFT IBAN Registry](https://www.swift.com/sites/default/files/documents/iban_registry_0.pdf) | novo |
| `iban_fr` | FR + 2 DV + 10 díg + 11 alfanum + 2 díg (27) | FR14 2004 1010 0505 0001 3M02 606 | SWIFT IBAN Registry | novo |
| `iban_es` | ES + 2 DV + 20 dígitos (24) | ES91 2100 0418 4502 0005 1332 | SWIFT IBAN Registry | novo |
| `iban_it` | IT + 2 DV + 1 letra CIN + 10 díg + 12 alfanum (27) | IT60 X054 2811 1010 0000 0123 456 | SWIFT IBAN Registry | novo |
| `iban_nl` | NL + 2 DV + 4 LETRAS (banco) + 10 dígitos (18) | NL91 ABNA 0417 1643 00 | SWIFT IBAN Registry | novo |
| `iban_pt` | PT + 2 DV + 21 dígitos (25) | PT50 0002 0123 1234 5678 9015 4 | SWIFT IBAN Registry | novo |
| `iban` (genérico) | AA + 2 DV + até 30 alfanum (máx 34, ISO 13616) | — | ISO 13616 / SWIFT | novo |
| `vat_de` | DE + 9 dígitos | DE123456789 | [VIES/EC](https://europa.eu/youreurope/business/taxation/vat/check-vat-number-vies/index_en.htm) (estruturas na tabela VIES da EC) | novo |
| `vat_fr` | FR + 2 alfanum + 9 dígitos | FRXX123456789 | VIES/EC | novo |
| `vat_es` | ES + alfanum + 7 díg + alfanum | ESX1234567X | VIES/EC | novo |
| `vat_it` | IT + 11 dígitos | IT12345678901 | VIES/EC | novo |
| `vat_nl` | NL + 9 díg + 'B' + 2 díg | NL123456789B01 | VIES/EC | novo |
| `vat_pt` | PT + 9 dígitos | PT123456789 | VIES/EC | novo |
| `vat_pl` | PL + 10 dígitos | PL1234567890 | VIES/EC | novo |
| `postal_de/fr/it/es` | 5 dígitos | 10115 | correios nacionais/UPU | novo |
| `postal_nl` | 4 dígitos + espaço + 2 letras | 1234 AB | PostNL/UPU | novo |
| `postal_pt` | 0000-000 | 1000-205 | CTT | novo |
| `postal_pl` | 00-000 | 00-950 | Poczta Polska | novo |
| `eircode` (IE) | routing key (letra + 2 alfanum) + espaço + 4 alfanum | D02 AF30 | [Eircode product guide](https://s3.amazonaws.com/helpscout.net/docs/assets/6344286c4bb0327cee7a64d7/attachments/63f73fe80064af3c7159e289/eircode-address-database-product-guide-edition-2-version-13.pdf) | novo |
| `phone_fr` | 10 dígitos em pares (0X XX XX XX XX) | 01 42 68 53 00 | ARCEP | novo |
| `phone_es` | 9 dígitos (000 000 000) | 612 345 678 | CNMC | novo |
| `phone_pt` | 9 dígitos | 212 345 678 | ANACOM | novo |
| `phone_de` | **comprimento variável** (BNetzA) — máscara fixa inviável; usar `phone_e164` | — | BNetzA | limitação documentada |
| `phone_e164` | + e até 15 dígitos (ITU-T E.164) | +4915123456789 | ITU-T E.164 | novo |
| `date_eu` | dd/mm/yyyy | 25/12/2025 | convenção majoritária UE | novo |
| `date_de` | dd.mm.yyyy | 25.12.2025 | DIN 5008 | novo |
| `currency_eur` | 1.234,56 € (símbolo APÓS o valor na maioria dos locales; IE/MT/EN usam €1,234.56 — exceção documentada, não default) | 1.234,56 € | [EU Interinstitutional Style Guide 7.3.3](https://style-guide.europa.eu/en/content/-/isg/topic?identifier=7.3.3-rules-for-expressing-monetary-units) | novo |
| **LATAM — Brasil** |||||
| `cpf` | 000.000.000-00 (numérico, sem mudança) | 123.456.789-01 | Receita Federal | confirmado |
| `cnpj` | **ALFANUMÉRICO desde jul/2026**: posições 1–8 (raiz) e 9–12 (ordem) aceitam letras E números; DV (13–14) permanece numérico; módulo 11 com ASCII−48; CNPJs antigos seguem válidos | 12.ABC.345/01DE-35 e 12.345.678/0001-99 | [Receita Federal (gov.br)](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2024/outubro/cnpj-tera-letras-e-numeros-a-partir-de-julho-de-2026) | **corrigido** (era `00.000.000/0000-00`) |
| `cpf_cnpj` | dinâmico: CPF numérico OU CNPJ alfanumérico; seleção agora considera CONTEÚDO (letra → CNPJ) além do comprimento | — | idem | **corrigido** |
| `cep` | 00000-000 | 01310-100 | Correios | confirmado |
| `phone_br` | (00) 0000-0000 fixo / (00) 00000-0000 móvel | (11) 98765-4321 | Anatel | confirmado |
| `placa` | Mercosul AAA0A00 (vigente desde 2018, obrigatório em transferência); AAA-0000 sobrevive em veículos não convertidos — array dinâmico correto, agora com seleção por conteúdo | BRA2E19 / ABC-1234 | [CONTRAN/Denatran via CNM](https://cnm.org.br/comunicacao/noticias/placas-de-veiculos-com-padrao-do-mercosul-entram-em-vigencia-nesta-sexta-feira-31-em-todo-o-pais) | confirmado |
| **LATAM — México** |||||
| `rfc` | 12 chars pessoa moral (3 letras+6 díg+3 alfanum) / 13 física (4 letras+6 díg+3 alfanum), dinâmico por conteúdo | GODE561231GR8 | SAT | novo |
| `curp` | 18: 4 letras + 6 díg + 6 letras (sexo+estado+consoantes) + 1 alfanum + 1 díg | GOMC900514HDFRRL09 | RENAPO/gob.mx | novo |
| `cp_mx` | 5 dígitos | 06600 | SEPOMEX | novo |
| `phone_mx` | 10 dígitos, marcação uniforme desde 2019 | 55 1234 5678 | [IFT](https://www.ift.org.mx/comunicacion-y-medios/marcacion-a-10-digitos) | novo |
| `currency_mxn` | $ 1,234.56 | $ 1,234.56 | Banxico (convenção) | novo |
| **LATAM — Argentina** |||||
| `cuit` | 00-00000000-0 (11 dígitos; AFIP → ARCA desde 2024, formato inalterado) | 20-12345678-6 | ARCA | novo |
| `dni_ar` | 7–8 dígitos com pontos, dinâmico | 12.345.678 | RENAPER | novo |
| `currency_ars` | $ 1.234,56 (milhar ponto, decimal vírgula) | $ 1.234,56 | BCRA (convenção) | novo |
| **LATAM — Chile** |||||
| `rut` | 0.000.000-K / 00.000.000-K — DV aceita dígito OU letra K → exigiu token novo `K` no engine | 12.345.678-5 e 9.876.543-K | [SII](https://lookuptax.com/docs/how-to-verify/rut-verification-chile) (estrutura SII) | novo + token novo |
| **LATAM — Colômbia** |||||
| `nit_co` | 9 dígitos + DV: 000.000.000-0 | 900.123.456-7 | [DIAN](https://lookuptax.com/docs/tax-identification-number/colombia-tax-id-guide) | novo |
| **LATAM — Perú** |||||
| `ruc_pe` | 11 dígitos, sem separadores | 20123456789 | SUNAT | novo |
| `dni_pe` | 8 dígitos | 12345678 | RENIEC | novo |

## Decisões documentadas

1. **IBAN**: presets POR PAÍS (6 maiores da zona euro) + genérico ISO. Justificativa: o genérico de grupos de 4 não valida comprimento nem posições letra/dígito; os por país sim (NL tem 4 LETRAS de banco, IT tem letra CIN — um genérico numérico rejeitaria IBANs válidos).
2. **CNPJ**: máscara única `WW.WWW.WWW/WWWW-00` — dígitos são subconjunto do alfanumérico, então UMA máscara aceita formato antigo e novo. DV forçado numérico pelas duas últimas posições `00`.
3. **phone_de**: BNetzA permite comprimento variável (3–11 dígitos de assinante) — máscara fixa mentiria. Documentado; fallback `phone_e164`.
4. **currency_eur**: default `1.234,56 €` conforme prática majoritária dos locales da zona euro; exceção IE/MT (€ antes) documentada no README — quem precisar usa `definePreset`.
5. **phone_ar**: 10 dígitos nacionais com área de 2–4 dígitos; agrupamento fixo escolhido para Buenos Aires (2+8), limitação documentada; alternativa `phone_e164`.
