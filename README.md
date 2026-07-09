<div align="center">
  <img src="./assets/icon.png" alt="RiskShield Logo" width="120" height="120" />

  <h1>RiskShield Model Board</h1>

  <p><strong>Board de revisão para modelos analíticos e sistemas de score: evidência, risco, fairness e aprovação responsável.</strong></p>
  <p><strong>A review board for analytical models and score systems: evidence, risk, fairness and responsible approval.</strong></p>

  <p>
    <a href="https://barujafe1.github.io/RiskShield/"><strong>Live Demo</strong></a> •
    <a href="#1-visão-geral--overview">PT-BR / English Overview</a> •
    <a href="#-product-preview">Preview</a> •
    <a href="#-screenshots">Screenshots</a> •
    <a href="#️-stack--tecnologias">Stack</a> •
    <a href="#-arquitetura--architecture">Architecture</a> •
    <a href="#-quick-start--início-rápido">Quick Start</a> •
    <a href="#-autor--author">Author</a>
  </p>

  <p>
    <a href="https://barujafe1.github.io/RiskShield/">
      <img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-d4a017?style=for-the-badge" />
    </a>
  </p>

  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="Python" src="https://img.shields.io/badge/Python-Analytics-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-API-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-Model%20Review-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white" />
    <img alt="Responsible ML" src="https://img.shields.io/badge/Responsible-Model%20Governance-22C55E?style=for-the-badge" />
  </p>
</div>

<p align="center">
  <img src="./assets/hero-cover.png" alt="RiskShield product overview" width="100%" />
</p>

---

## 1. Visão Geral / Overview

O **RiskShield Model Board** é um board de revisão para modelos analíticos e sistemas de score. Ele documenta objetivo, dados, limitações, thresholds, desempenho, fairness, explicabilidade e aprovação.

Ele existe porque modelos **não deveriam ir para produção apenas porque têm boa métrica média**. Em crédito, RH, atendimento, saúde, educação ou churn, um score pode parecer forte no agregado e falhar por subgrupo, threshold, uso indevido ou falta de documentação.

O projeto foi desenvolvido por **Felipe Alirio Baruja** como peça de portfólio que demonstra avaliação responsável, governança, risco, explicabilidade e comunicação executiva — sem repetir um projeto de data quality e sem virar MLOps completo.

> **Responsible Model Review Notice**  
> O RiskShield é um **MVP lab de revisão humana**. Ele documenta evidências e limites explícitos para comitês de risco.  
> **Revisão humana é obrigatória.** Ele **não automatiza** crédito, lending nem decisões de risco real sobre indivíduos.

### Live Demo
- **Live Demo (GitHub Pages):** [https://barujafe1.github.io/RiskShield/](https://barujafe1.github.io/RiskShield/)
- **Vercel (quando o quota diário permitir):** [https://riskshield.vercel.app](https://riskshield.vercel.app)
- **API opcional:** [https://riskshield-api.vercel.app](https://riskshield-api.vercel.app) — o board também roda 100% no browser (engine client-side) se a API estiver indisponível
- **Scores demo:** Credit Default + Customer Churn Risk (sintéticos)
- **Regra de linguagem:** revisão humana obrigatória; sem automação de crédito/risco real

---

## ✨ Product Preview

<p align="center">
  <img src="./assets/screenshots/01-model-review-board.png" alt="RiskShield Model Review Board" width="100%" />
</p>

O RiskShield apresenta uma experiência de comitê de risco premium: scorecards, semáforos de aprovação, matriz de impacto, cards de evidência, model card vivo e fluxo de auditoria.

---

## 2. Por que este projeto importa? / Why this project matters

* **Métrica média engana:** AUC global alto pode esconder falhas por segmento, região ou threshold.
* **Threshold é decisão de negócio:** Precision, recall e volume de positivos mudam com o ponto de operação.
* **Governança fecha a lacuna de trust:** Model card, risk register e checklist de readiness tornam a aprovação auditável.
* **Portfólio acima do notebook:** Em vez de só treinar modelo, o produto demonstra revisão responsável e comunicação executiva.

---

## 🧠 O diferencial do RiskShield / What makes RiskShield different

### Português
O RiskShield não é um treino de modelo. Ele é um **board de revisão**:
- avalia desempenho e calibração;
- explora thresholds;
- inspeciona subgrupos;
- registra riscos e limitações;
- gera model card;
- registra decisão de aprovação com semáforo.

### English
RiskShield is not a model-training playground. It is a **review board**:
- evaluates performance and calibration;
- explores thresholds;
- inspects subgroups;
- registers risks and limitations;
- generates a model card;
- records an approval decision with a traffic light.

---

## 🎯 Problema que resolve / The problem it solves

Em fluxos reais, scores e modelos costumam falhar por:
- boa métrica média com buracos por subgrupo;
- threshold escolhido sem trade-off explícito;
- falta de documentação de uso pretendido e uso proibido;
- explicabilidade ausente ou opaca;
- aprovação informal sem risk register;
- ausência de checklist de readiness antes do deploy.

O **RiskShield** cria uma camada auditável entre “o modelo parece bom” e “o comitê autoriza um piloto controlado”.

---

## 🧩 Proposta / Analytical Pipeline

```txt
Score + Outcome Dataset (upload/seed)
  ↓
Performance evaluation (AUC, Precision, Recall, F1, Brier, ECE)
  ↓
Threshold explorer (operating-point trade-offs)
  ↓
Subgroup performance grid (segment / region flags)
  ↓
Explainability panel (feature importance; SHAP optional later)
  ↓
Model card + Risk register
  ↓
Approval workflow + Deployment readiness checklist
```

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/02-threshold-explorer.png" alt="Threshold Explorer" />
      <br />
      <sub><strong>Threshold Explorer</strong> — precision, recall and F1 across operating points.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/03-subgroup-performance-grid.png" alt="Subgroup Performance Grid" />
      <br />
      <sub><strong>Subgroup Grid</strong> — segment/region metrics with ok / watch / risk flags.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/04-explainability-panel.png" alt="Explainability Panel" />
      <br />
      <sub><strong>Explainability</strong> — transparent feature importance for board discussion.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/05-risk-register.png" alt="Risk Register" />
      <br />
      <sub><strong>Risk Register</strong> — severity, status and mitigation for residual risks.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/06-model-card-builder.png" alt="Model Card Builder" />
      <br />
      <sub><strong>Model Card</strong> — intended use, prohibited use, performance and limitations.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/07-approval-workflow.png" alt="Approval Workflow" />
      <br />
      <sub><strong>Approval Workflow</strong> — traffic-light decision with audit id and conditions.</sub>
    </td>
  </tr>
</table>

---

## 📄 Deployment Readiness

<p align="center">
  <img src="./assets/screenshots/08-deployment-readiness.png" alt="RiskShield Deployment Readiness Checklist" width="70%" />
</p>

O checklist de readiness consolida uso pretendido, threshold, subgrupos, limitações, risco residual e dono de rollback antes de qualquer piloto.

---

## 📌 Estudo de Caso / Case Study

### 📌 Estudo de Caso: Score Sintético de Crédito
O dataset demo simula 800 candidatos com `model_score`, outcome `defaulted`, segmentos (`retail`, `sme`, `payroll`) e regiões. O board avalia AUC, precision/recall no threshold, gaps por subgrupo, importância de features, risk register e recomenda aprovação **com condições** — nunca um “go” cego.

### 📌 Case Study: Synthetic Credit Score
The demo dataset simulates 800 applicants with `model_score`, `defaulted` outcome, segments (`retail`, `sme`, `payroll`) and regions. The board evaluates AUC, precision/recall at threshold, subgroup gaps, feature importance, risk register and recommends approval **with conditions** — never a blind green light.

---

## 🧭 Visual Story / Jornada Analítica

```txt
1. Carregar o dataset demo de score + outcome
2. Ler o scorecard global (AUC, Precision, Recall, F1, Brier, ECE)
3. Explorar thresholds e o trade-off de volume vs qualidade
4. Inspecionar a grade de desempenho por subgrupo
5. Revisar o painel de explicabilidade
6. Abrir o risk register e o model card
7. Percorrer o checklist de readiness
8. Registrar a decisão do board (semáforo + audit id)
```

---

## ⚙️ Funcionalidades Principais / Core Features

### Performance Scorecard
Métricas de classificação e calibração no threshold escolhido.

### Threshold Explorer
Curva de precision / recall / F1 para tornar o ponto de operação explícito.

### Subgroup Performance Grid
Comparativo por segmento e região com flags `ok` / `watch` / `risk`.

### Explainability Panel
Importância transparente de features (correlação absoluta no MVP; SHAP opcional na evolução).

### Model Card Builder
Documento vivo com uso pretendido, uso proibido, performance, fairness e limitações.

### Risk Register & Approval Workflow
Riscos com severidade/status/mitigação e decisão auditável com semáforo.

---

## 🛠️ Stack / Tecnologias

### Frontend
- **Framework:** Next.js 15 (App Router) & React 19
- **Linguagem:** TypeScript
- **Gráficos:** Recharts
- **Ícones:** Lucide Icons

### Backend
- **Framework API:** FastAPI & Uvicorn (Python 3.12)
- **Modelagem & Validação:** Pydantic v2
- **Processamento:** Pandas / NumPy
- **Avaliação:** scikit-learn (métricas de classificação)
- **Suite de Testes:** Pytest

---

## 🧱 Arquitetura / Architecture

```text
RiskShield/
├── apps/
│   ├── web/                         # Frontend Next.js (App Router)
│   │   ├── app/                     # Página do board
│   │   ├── components/              # Threshold chart e UI
│   │   ├── lib/                     # API client
│   │   └── types/                   # Tipos TypeScript
│   │
│   └── api/                         # Backend FastAPI
│       ├── app/
│       │   ├── api/                 # /demo /evaluate /model-card /approve
│       │   ├── models/              # Schemas Pydantic
│       │   └── services/            # Avaliação, model card, approval
│       └── tests/                   # Pytest
│
├── data/
│   └── seed/                        # credit_score_review_demo.csv
│
├── docs/                            # Pitch, metodologia e roadmap
├── assets/                          # Ícone, hero, screenshots
├── scripts/                         # Geração de seed e assets
├── start.bat                        # Inicializador Windows
└── README.md                        # Esta documentação
```

---

## 🧱 Visual Architecture

<p align="center">
  <img src="./assets/architecture-pipeline.png" alt="RiskShield visual architecture" width="100%" />
</p>

RiskShield follows a traceable review flow: score+outcome data enters evaluation, threshold exploration, subgroup diagnostics, explainability, model card/risk register and board approval.

---

## 🔁 Review Flow Pipeline

```txt
Raw score + outcome table
  ↓
Schema / demo load
  ↓
Global metrics @ threshold
  ↓
Threshold sweep
  ↓
Subgroup diagnostics
  ↓
Explainability + risk register
  ↓
Model card
  ↓
Board decision (traffic light + audit id)
```

---

## 🚀 Quick Start / Início Rápido

### Live Demo (produção)
Abra o board publicado:
- Live Demo: [https://barujafe1.github.io/RiskShield/](https://barujafe1.github.io/RiskShield/)
- API health (opcional, quando deployada): [https://riskshield-api.vercel.app/health](https://riskshield-api.vercel.app/health)

### Pré-requisitos (local)
- **Node.js** v20 ou superior.
- **Python** v3.10 ou superior (preferencialmente Python 3.12).
- **Git**

### Opção 1 — Execução integrada no Windows
Na pasta raiz do projeto, dê dois cliques ou execute no console:
```bash
start.bat
```
Este script inicializa o ambiente virtual Python (`.venv`), instala dependências, sobe o backend FastAPI na porta `8000`, o frontend Next.js na porta `3000` e abre o navegador.

### Opção 2 — Execução manual

#### 1. Backend FastAPI (`apps/api`)
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate            # Windows
source .venv/bin/activate          # Linux/macOS
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
*API ativa em [http://127.0.0.1:8000](http://127.0.0.1:8000). Docs interativos em `/docs`.*

#### 2. Frontend Next.js (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```
*Frontend ativo em [http://localhost:3000](http://localhost:3000).*

Para apontar o frontend para a API publicada:
```bash
set NEXT_PUBLIC_API_URL=https://riskshield-api.vercel.app
npm run dev
```

#### 3. (Opcional) Regenerar seed e assets
```bash
python scripts/generate_assets_and_seed.py
```

---

## 🧪 Scripts e Testes / Scripts and Testing

### Rodar Testes de Backend (FastAPI/Pytest)
```bash
cd apps/api
.venv\Scripts\python -m pytest
```

### Validações de Frontend (Next.js)
```bash
cd apps/web
npm run lint         # Verificação de lint
npm run typecheck    # Verificação estrita de TypeScript
npm run build        # Compilação de produção
```

---

## 📊 Metodologia / Review Methodology

O RiskShield prioriza revisão responsável sobre “métrica única”:
* **AUC-ROC:** qualidade de ranking independente de um único corte.
* **Precision / Recall / F1:** trade-offs no threshold escolhido.
* **Brier & ECE:** sinais de calibração.
* **Subgroup flags:** gaps diagnósticos (`ok` / `watch` / `risk`), não veredito jurídico de bias.
* **Model card + risk register:** documentação viva e risco residual explícito.

Detalhes em [docs/technical_methodology.md](./docs/technical_methodology.md).

---

## 🛡️ Segurança, Governança e Boas Práticas

* **Uso pretendido vs proibido** documentado no model card.
* **Semáforo de aprovação** com condições e audit id.
* **Dataset sintético** — não usar para decisões reais de crédito.
* **Foco em revisão humana** — não automatiza decisões individuais.
* **Segredos fora do Git** via `.gitignore` e `.env.example`.

---

## 🧭 Roadmap do Produto

* **MVP:** scorecard, threshold explorer, subgroups, explainability, model card, risk register, approval.
* **Fase 2:** drift, challenger, robustez, risk acceptance, kill-switch simulado.
* **Fase 3:** model registry, API de scoring com logs, monitoramento pós-deploy, incident review.
* **Fora de escopo:** MLOps completo e treino massivo de modelos.

---

## 💼 Valor para Portfólio / Portfolio Value

O RiskShield demonstra competências críticas para **Data Science, Analytics Engineering e Model Risk / Governance**:
- métricas de classificação e calibração;
- fairness diagnóstica por subgrupo;
- explicabilidade e comunicação executiva;
- governança, risco e responsabilidade analítica;
- arquitetura full-stack Next.js + FastAPI.

---

## 📚 Documentação Complementar

- [docs/portfolio_pitch.md](./docs/portfolio_pitch.md) — roteiros de entrevista e LinkedIn.
- [docs/technical_methodology.md](./docs/technical_methodology.md) — metodologia de avaliação.
- [docs/product_roadmap.md](./docs/product_roadmap.md) — fases MVP → 3.

---

## 🖼️ GitHub Social Preview

Uma imagem para visualização social está disponível em:
```txt
assets/social-preview.png
```
*Dimensão recomendada: 1280x640, <1MB. Faça upload em: Repository Settings → Social Preview.*

---

## 🔖 GitHub Repository Metadata

### About sugerido
```txt
Review board for analytical scores — performance, thresholds, subgroups, explainability, risk register and approval workflow.
```

### Topics sugeridos
```txt
model-risk
responsible-ai
model-governance
fairness
explainability
scikit-learn
fastapi
nextjs
typescript
python
threshold-tuning
model-card
portfolio-project
risk-management
machine-learning
```

---

## 👤 Autor / Author

Desenvolvido por **Felipe Alirio Baruja**.

- **Portfolio:** [barujafe.vercel.app](https://barujafe.vercel.app/)
- **GitHub:** [@BarujaFe1](https://github.com/BarujaFe1)
- **LinkedIn:** [Gustavo Felipe Alirio Baruja](https://www.linkedin.com/in/barujafe/)

---

## 📄 Licença / License

MIT License. Copyright (c) 2026 Felipe Alirio Baruja.
O código está disponível sob a licença MIT caso o arquivo `LICENSE` esteja presente no repositório.
