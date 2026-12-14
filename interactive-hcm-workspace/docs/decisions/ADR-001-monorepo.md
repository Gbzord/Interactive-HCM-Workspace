# ADR-001 — Monorepositório para o protótipo HCM

## Contexto
A Fase 1 foi desenvolvida utilizando React, TypeScript e Vite. A Fase 2 acrescentará backend Symfony, persistência relacional, ontologia empresarial e representação computacional de grafos.

## Decisão
Manter as camadas do protótipo em um único repositório, preservando a estrutura existente do frontend e isolando o backend PHP em um diretório próprio.

## Consequências positivas
- Histórico unificado de desenvolvimento.
- Documentação centralizada.
- Integração facilitada entre frontend e backend.
- Facilidade de reprodução do ambiente.
- Evolução incremental dos projetos.

## Consequências e limitações
- Dependências de diferentes ecossistemas coexistirão.
- A execução dos componentes deverá ser documentada separadamente.
- A organização de commits e testes deverá respeitar as fronteiras de cada camada.