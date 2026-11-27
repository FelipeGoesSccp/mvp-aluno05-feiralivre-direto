# mvp-aluno05-feiralivre-direto

**FeiraLivre Direto** — Aplicativo híbrido MVP para conectar pequenos produtores e feirantes locais aos clientes do bairro, permitindo fotografar produtos frescos colhidos no dia e publicá-los em uma vitrine em tempo real.

---

## 📋 Briefing do Card (Aluno 05)

### 1. Problema Real (Situação-Problema)
Pequenos produtores e feirantes locais perdem vendas por não divulgarem os produtos frescos colhidos no dia para os clientes do bairro.

### 2. Hardware Nativo (Capacitor)
- **Recurso:** Câmera
- **Plugin:** `@capacitor/camera`

### 3. Repositório Oficial GitHub
- **Nome:** `mvp-aluno05-feiralivre-direto`
- **Visibilidade:** Público + First Commit

### 4. Modelagem Mínima Supabase (Tabela & Colunas)
```sql
create table banca_ofertas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  produto text not null,
  unidade text not null,
  valor numeric(10,2),
  foto_base64 text
);
```
> O script completo com habilitação de **Row Level Security (RLS)** e políticas de leitura pública / escrita autenticada está disponível em [`supabase/schema.sql`](./supabase/schema.sql).

### 5. Jornada de Telas (Protótipo Mobile-First)
- **TELA 01:** Login (Login / Cadastro de feirante)
- **TELA 02:** Vitrine Fresca do Dia (Feed / Listagem principal com busca e CRUD)
- **TELA 03:** Fotografar & Anunciar Item (Captura nativa com `@capacitor/camera` e publicação/edição)

---

## 🗺️ Fluxo das Telas Principais (Planejamento)

```mermaid
flowchart LR
    T1["TELA 01: Login / Cadastro"] -->|Autentica Feirante| T2["TELA 02: Vitrine Fresca do Dia (CRUD)"]
    T1 -->|Espiar como Cliente| T2
    T2 -->|"+ Anunciar / Editar"| T3["TELA 03: Fotografar & Anunciar Item (@capacitor/camera)"]
    T3 -->|"Salva em banca_ofertas"| T2
```

---

## 🛠️ Stack Tecnológica

- **Frontend:** React + Vite + Tailwind CSS + Lucide Icons
- **Camada Híbrida Nativa:** Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/camera`)
- **Backend as a Service:** Supabase (`@supabase/supabase-js` — Auth + PostgreSQL + RLS)

---

## 🚀 Como Executar o Projeto

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar o Supabase
1. Crie um novo projeto no [Supabase](https://supabase.com/).
2. Abra o **SQL Editor** e execute o conteúdo de [`supabase/schema.sql`](./supabase/schema.sql).
3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

> **Modo Protótipo Local:** caso o `.env` ainda não esteja configurado, o aplicativo funciona automaticamente em modo de demonstração local (`localStorage`) com dados iniciais para testar e capturar prints das 3 telas.

### 3. Rodar em desenvolvimento
```bash
npm run dev
```

### 4. Gerar build e sincronizar com Capacitor
```bash
npm run build
npx cap sync
```
