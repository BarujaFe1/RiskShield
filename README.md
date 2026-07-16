<div align="center">
  <img src="./assets/icon.png" alt="RiskShield Logo" width="120" height="120" />

  <h1>RiskShield</h1>

  <p><strong>Board de revisão de scores analíticos — performance, thresholds, subgrupos, explainability e aprovação.</strong></p>
  <p><strong>Review board for analytical scores — performance, thresholds, subgroups, explainability and approval.</strong></p>

  <p>
    <a href="#pt-br">PT-BR</a> ·
    <a href="#en">English</a> ·
    <a href="#live-demo">Live Demo</a> ·
    <a href="#stack--tecnologias">Stack</a> ·
    <a href="#arquitetura--architecture">Architecture</a> ·
    <a href="#quick-start--início-rápido">Quick Start</a> ·
    <a href="#autor--author">Author</a>
  </p>

  <p>
    <a href="https://barujafe1.github.io/RiskShield/"><img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-181717?style=for-the-badge&logo=github&logoColor=white" /></a>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-API-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img alt="Lab Demo" src="https://img.shields.io/badge/Status-Lab%20demo-2563EB?style=for-the-badge" />
    <img alt="MIT" src="https://img.shields.io/badge/License-MIT-111827?style=for-the-badge" />
  </p>

  <p>
    <a href="https://barujafe1.github.io/RiskShield/"><strong>Live Demo</strong></a> ·
    <a href="https://github.com/BarujaFe1/RiskShield"><strong>Repositório</strong></a> ·
    <a href="https://barujafe.vercel.app/"><strong>Portfólio</strong></a> ·
    <a href="https://www.linkedin.com/in/barujafe/"><strong>LinkedIn</strong></a>
  </p>
</div>

<p align="center">
  <img src="./assets/hero-cover.png" alt="RiskShield overview" width="100%" />
</p>

---

<a id="pt-br"></a>

## PT-BR

## Visão geral

**RiskShield** é um board de revisão humana para scores analíticos: performance, limiares, subgrupos, explainability, registro de riscos e fluxo de aprovação — com linguagem de revisão humana.

> **Aviso de lab:** demo de portfólio com dados sintéticos/amostra. Não é produto em produção com SLA, integrações reais de clientes ou garantia operacional.

---

## Problema

Modelos e scores entram em operação sem rito de revisão: thresholds opacos, subgrupos esquecidos e zero trilha de aprovação.

---

## Para quem

- Risk / model governance leve
- Data scientists apresentando scores
- Gestores que aprovam uso de score

---

## Funcionalidades

- Painéis de performance
- Thresholds e subgrupos
- Explainability resumida
- Risk register
- Fluxo de aprovação
- Demo GitHub Pages

---

## Escopo e limites

- **É:** lab de governança/revisão de scores.
- **Não é:** motor de crédito bancário, fair-lending certificate, MLOps enterprise.

---

<a id="en"></a>

## English

## Overview

**RiskShield** is a human-review board for analytical scores: performance, thresholds, subgroups, explainability, risk register and approval workflow — with human-review language.

> **Lab notice:** portfolio demo with synthetic/sample data. Not a production product with SLA, real customer integrations, or operational guarantees.

---

## Problem

Models and scores go live without review ritual: opaque thresholds, forgotten subgroups and no approval trail.

---

## Who it is for

- Light risk / model governance
- Data scientists presenting scores
- Managers approving score usage

---

## Features

- Performance panels
- Thresholds and subgroups
- Summarized explainability
- Risk register
- Approval workflow
- GitHub Pages demo

---

## Scope and limits

- **Is:** score review/governance lab.
- **Is not:** bank credit engine, fair-lending certificate, enterprise MLOps.

---

<a id="live-demo"></a>

## Live Demo

**URL:** [https://barujafe1.github.io/RiskShield/](https://barujafe1.github.io/RiskShield/)

Demo hospedada para avaliação de portfólio / Hosted for portfolio review.

> Lab demo — synthetic / sample data unless noted. Not a production SLA product.

---

<a id="stack--tecnologias"></a>

## Stack / Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| Next.js 15 / React 19 / TypeScript | UI |
| Recharts / Lucide | Charts |
| FastAPI / Pandas / NumPy / scikit-learn / SciPy | Scoring e API |
| Pytest / Ruff | Testes |

---

<a id="arquitetura--architecture"></a>

## Arquitetura / Architecture

Monorepo com pi/index.py, pps/api, pps/web e opção Netlify/Vercel configs.

`	xt
RiskShield/
├── api/index.py
├── apps/
│   ├── api/
│   └── web/
├── assets/
├── data/seed/
├── docs/
├── scripts/
├── netlify.toml
├── start.bat
└── vercel.json
`

---

<a id="quick-start--início-rápido"></a>

## Quick Start / Início rápido

### Pré-requisitos / Requirements

- Node.js 20+
- Python 3.12+
- npm

### Clonar / Clone

`ash
git clone https://github.com/BarujaFe1/RiskShield.git
cd RiskShield
`

### Windows (atalho)

`at
start.bat
`

Sobe API em :8000 e web em :3000.

### Manual

`ash
# API
cd apps/api
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
`

`ash
# Web (outro terminal)
cd apps/web
npm install
npm run dev
`

Abra http://localhost:3000

Copie .env.example se precisar de NEXT_PUBLIC_API_URL.


---

## Technical decisions / Decisões técnicas

- **Revisão humana** como requisito, não afterthought.
- **scikit-learn** para scores demonstráveis e auditáveis.
- **Pages** como Live Demo estável.

---

## Roadmap

### Implementado
- Performance, thresholds, subgrupos, explainability, aprovação, Pages

### Planejado
- Mais tipos de score
- Trilha de auditoria exportável
- Políticas de threshold versionadas

---

<a id="autor--author"></a>

## Autor / Author

Developed by **Felipe Alirio Baruja**.

- **Portfolio:** [https://barujafe.vercel.app/](https://barujafe.vercel.app/)
- **GitHub:** [github.com/BarujaFe1](https://github.com/BarujaFe1)
- **LinkedIn:** [linkedin.com/in/barujafe](https://www.linkedin.com/in/barujafe/)
- **Repository:** [github.com/BarujaFe1/RiskShield](https://github.com/BarujaFe1/RiskShield)

---

## License / Licença

MIT License.

See [LICENSE](./LICENSE) for details.

---

<div align="center">
  <p><strong>RiskShield</strong></p>
  <p>Scores com revisão humana e trilha de risco.</p>
  <p><em>Scores with human review and a risk trail.</em></p>
</div>
