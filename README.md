# Interactive HCM Workspace

O Interactive HCM Workspace é um protótipo local de uma experiência de gestão de talentos com tabela operacional e interface conversacional. A Fase 1 visa demonstrar como uma solicitação em linguagem natural pode atualizar componentes interativos sem acoplar a interface a um modelo de IA ou backend específico.

## Funcionalidades

- Dashboard responsivo com indicadores de candidatos, status e processos.
- Tabela de candidatos com busca por nome, cargo ou departamento.
- Filtros combináveis por status e ordenação por pontuação.
- Seleção de candidato com painel de detalhes e fechamento por `Escape`.
- Assistente demonstrativo com comandos para ranking, status e limpeza de filtros.
- Serviço assíncrono desacoplado que fornece dados fictícios.
- Estados de carregamento, erro, nova tentativa e resultado vazio.

## Tecnologias

- React 19
- TypeScript 6
- Vite 8
- CSS responsivo

## Requisitos

- Node.js compatível com Vite 8
- npm

## Instalação e execução

```bash
npm install
npm run dev
```

O Vite informará a URL local (normalmente `http://localhost:5173`).

## Verificações

| Verificação | Critério |
| --- | --- |
| Build | `npm run build` sem erros |
| Testes | `npm test` aprovado |
| Lint | `npm run lint` aprovado |

```bash
npm test
npm run build
npm run lint
```

`npm test` executa os testes de domínio e os testes de componentes e integração em ambiente DOM. A cobertura verifica busca sem acento, filtros combinados, ordenação sem mutação dos dados, interpretação de comandos, estados e seleção da tabela de candidatos e o fluxo integrado de carregamento de candidatos e atualização da tabela pelo assistente.

## Arquitetura

```text
src/
├── app/                 # Composição da aplicação
├── components/
│   ├── candidates/      # Filtros, tabela, linhas e detalhes
│   ├── chat/            # Entrada, mensagens e workspace conversacional
│   ├── dashboard/       # Indicadores e visão principal
│   └── layout/          # Navegação, cabeçalho e layout geral
├── hooks/               # Estado assíncrono reutilizável
├── mocks/               # Dados sintéticos
├── services/            # Acesso à camada de dados
├── styles/              # Estilos globais e de componentes
├── types/               # Contratos TypeScript
└── utils/               # Filtros, ordenação e roteamento demonstrativo
```

O `Dashboard` mantém o estado da experiência e compõe os componentes. `useCandidates` carrega os registros por meio de `candidateService`; tabela e filtros recebem dados por props. `interpretCandidateRequest` roteia comandos determinísticos e devolve uma resposta discriminada (`text` ou `candidate_table`).

## CHAT
<img width="756" height="484" alt="Captura de tela 2026-12-13 161347" src="https://github.com/user-attachments/assets/b4fb57c3-a58d-4de0-a01c-6a7738de5c2c" />

Na Fase 1, o mecanismo de interpretação será simulado. \
Na Fase 3, deve-se substituir essa camada por um agente com LLM e Function Calling.

---
 Essa separação é fundamental: a interface não deve depender de um modelo específico de inteligência artificial.
---
## Comandos demonstrativos

- “Mostre os cinco candidatos com maiores pontuações do processo seletivo 001”
- “Quais candidatos estão pendentes?”
- “Mostre os candidatos aprovados”
- “Limpar filtros”

Também é possível pesquisar por nome, cargo ou departamento no campo de busca do cabeçalho e manipular os resultados diretamente nos filtros da tabela.

## Contrato previsto para a API

A aplicação ainda utiliza mocks. A camada de serviços poderá ser substituída por uma implementação HTTP que preserve o contrato abaixo:

```http
GET /api/candidates
Accept: application/json
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Ana Martins",
      "position": "Engenheira de Software",
      "department": "Tecnologia",
      "email": "ana.martins@example.test",
      "location": "São Paulo, SP",
      "experience": "6 anos",
      "score": 96,
      "stage": "Entrevista final",
      "status": "approved",
      "processId": "001",
      "updatedAt": "2026-12-08T15:40:00.000Z"
    }
  ]
}
```

`status` aceita `approved`, `pending` ou `rejected`; `score` é numérico. Na integração HTTP, o serviço deve verificar `response.ok` e validar os dados recebidos em tempo de execução antes de retorná-los aos componentes.

## Limitações e próximos passos

- A interpretação conversacional usa regras determinísticas e suporta um conjunto pequeno de solicitações.
- Os dados são locais e são reinicializados ao atualizar a página.
- Não há autenticação, persistência, escrita de dados ou backend nesta fase.
- Próxima fase: implementar o endpoint REST e validar o payload recebido;
