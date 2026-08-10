# Changelog

## 1.1.0 — 2026-08-10

### Corrigido (auditoria de dados 2026 — ver AUDITORIA.md)
- **CNPJ (BR) agora alfanumérico**: `00.000.000/0000-00` → `WW.WWW.WWW/WWWW-00`, conforme
  Receita Federal (vigente jul/2026). Uma única máscara aceita CNPJs antigos numéricos e
  novos alfanuméricos; DV permanece estritamente numérico.
- **`cpf_cnpj`**: seleção dinâmica agora considera CONTEÚDO além do comprimento — uma letra
  digitada muda para o padrão CNPJ imediatamente, mesmo com ≤ 11 caracteres.
- **`placa` (BR)**: seleção por conteúdo distingue Mercosul (`BRA2E19`) do formato antigo
  (`ABC-1234`) — antes a escolha era só por comprimento e ambos têm 7 caracteres.
- **Bug de parsing**: o literal `S` em padrões como `ES…` era interpretado como token
  (qualquer caractere). Corrigido com escape `\S` nos presets espanhóis; documentado.
- **Prefixos literais** (`DE`, `NL`…) agora são reconhecidos case-insensitive ao colar.

### Adicionado
- **Pacote EU**: `iban` genérico + `iban_de/fr/es/it/nl/pt` (SWIFT IBAN Registry),
  `vat_de/fr/es/it/nl/pt/pl` (EC/VIES), `postal_de/fr/it/es/nl/pt/pl`, `eircode`,
  `phone_fr/es/pt`, `phone_e164` (fallback documentado para DE), `date_eu`, `date_de`,
  `currency_eur` (`1.234,56 €`).
- **Pacote LATAM**: México (`rfc` dinâmico 12/13, `curp`, `cp_mx`, `phone_mx`,
  `currency_mxn`), Argentina (`cuit`, `dni_ar`, `currency_ars`), Chile (`rut`),
  Colômbia (`nit_co`), Perú (`ruc_pe`, `dni_pe`).
- **Token `K`**: dígito OU letra K, criado para o DV do RUT chileno.
- **Metadado `region`** em todos os presets (`us` / `eu` / `latam` / `generic`).
- Playground reorganizado em três seções: European Union, United States, Latin America.

### Números
- 158 testes de lógica (+80) e 17 de DOM, 100% verdes.
- 42 campos verificados por digitação real em Chromium headless.
- Tamanho: 5,3 KB gzipped (antes 4,7 KB) — +0,6 KB para 40+ presets novos e engine melhorado.

## 1.0.0 — 2026-07-30
- Release inicial.
