# Gestor de Cobranças WhatsApp - Documentação Completa

## Visão Geral

O **Gestor de Cobranças WhatsApp** é uma aplicação web full-stack robusta e escalável, desenvolvida com as tecnologias mais modernas, que permite gerenciar cobranças automatizadas via WhatsApp. O sistema foi projetado para ser intuitivo, seguro e altamente funcional.

## Arquitetura do Sistema

### Stack Tecnológico

| Camada | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Tailwind CSS 4 | Interface moderna e responsiva |
| **Backend** | Express.js 4 + tRPC 11 | API type-safe e escalável |
| **Banco de Dados** | MySQL/TiDB | Armazenamento robusto de dados |
| **Autenticação** | Manus OAuth | Segurança integrada |
| **Hospedagem** | Manus Platform | Deploy automático |

### Estrutura de Diretórios

```
gestor_cobranca_whatsapp/
├── client/                      # Frontend React
│   ├── src/
│   │   ├── pages/              # Páginas da aplicação
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── contexts/           # React Contexts
│   │   ├── hooks/              # Custom Hooks
│   │   ├── lib/                # Utilitários
│   │   ├── App.tsx             # Roteamento principal
│   │   └── main.tsx            # Entry point
│   ├── public/                 # Arquivos estáticos
│   └── index.html              # Template HTML
├── server/                      # Backend Express + tRPC
│   ├── routers.ts              # Definição de APIs (tRPC)
│   ├── db.ts                   # Funções de banco de dados
│   └── _core/                  # Infraestrutura interna
├── drizzle/                     # Migrations e Schema
│   ├── schema.ts               # Definição de tabelas
│   └── migrations/             # Histórico de mudanças
├── shared/                      # Código compartilhado
├── storage/                     # Integração S3
└── package.json                # Dependências
```

## Módulos Principais

### 1. Módulo de Clientes e Dívidas

**Funcionalidades:**
- Cadastro completo de clientes (Nome, CPF/CNPJ, Telefone, Email)
- Registro de dívidas com valores, datas de vencimento e status
- Importação em massa via CSV/Excel
- Visualização de histórico de dívidas por cliente
- Edição e exclusão de registros

**Tabelas do Banco:**
- `customers` - Dados dos clientes
- `debts` - Registro de dívidas

**APIs tRPC:**
```typescript
// Clientes
trpc.customers.list.useQuery()
trpc.customers.getById.useQuery({ id })
trpc.customers.create.useMutation()
trpc.customers.update.useMutation()
trpc.customers.delete.useMutation()

// Dívidas
trpc.debts.list.useQuery()
trpc.debts.listByCustomer.useQuery({ customerId })
trpc.debts.create.useMutation()
trpc.debts.update.useMutation()
trpc.debts.delete.useMutation()
```

### 2. Módulo de Comunicação e Automação

**Funcionalidades:**
- Criação de templates de mensagens com variáveis dinâmicas
- Agendamento automático e manual de cobranças
- Régua de cobrança (workflow de sequências)
- Integração com API WhatsApp
- Geração de links de pagamento (Mercado Pago/PagSeguro)

**Tabelas do Banco:**
- `messageTemplates` - Templates de mensagens
- `collectionRules` - Regras de cobrança
- `scheduledMessages` - Mensagens agendadas
- `paymentLinks` - Links de pagamento

**APIs tRPC:**
```typescript
// Templates
trpc.messageTemplates.list.useQuery()
trpc.messageTemplates.create.useMutation()
trpc.messageTemplates.update.useMutation()
trpc.messageTemplates.delete.useMutation()

// Regras de Cobrança
trpc.collectionRules.list.useQuery()
trpc.collectionRules.create.useMutation()
trpc.collectionRules.update.useMutation()

// Mensagens Agendadas
trpc.scheduledMessages.list.useQuery()
trpc.scheduledMessages.create.useMutation()

// Links de Pagamento
trpc.paymentLinks.listByDebt.useQuery({ debtId })
trpc.paymentLinks.create.useMutation()
```

### 3. Módulo de Interação e Monitoramento

**Funcionalidades:**
- Chat integrado para visualizar e responder mensagens
- Processamento automático de respostas (NLP básico)
- Logs completos de comunicação
- Notificações de eventos

**Tabelas do Banco:**
- `messages` - Histórico de mensagens

**APIs tRPC:**
```typescript
trpc.messages.listByCustomer.useQuery({ customerId })
trpc.messages.listByDebt.useQuery({ debtId })
trpc.messages.create.useMutation()
```

### 4. Módulo de Relatórios e Análise

**Funcionalidades:**
- Dashboard com métricas-chave
- Relatórios detalhados por cliente, período e status
- Gráficos de análise (Taxa de Conversão, Dívidas por Status)
- Exportação de relatórios em PDF/Excel

**APIs tRPC:**
```typescript
trpc.reports.summary.useQuery()
trpc.reports.debtsByStatus.useQuery()
trpc.reports.overdueDebts.useQuery()
```

### 5. Módulo de Segurança e Configurações

**Funcionalidades:**
- Autenticação segura via OAuth
- Configurações de integração (WhatsApp, Pagamento)
- Gestão de permissões (Roles: user, admin)
- Auditoria de ações

**Tabelas do Banco:**
- `users` - Usuários do sistema
- `userConfigs` - Configurações por usuário
- `auditLogs` - Log de auditoria

**APIs tRPC:**
```typescript
trpc.config.get.useQuery()
trpc.config.update.useMutation()
```

## Guia de Uso

### Instalação e Setup

1. **Clonar o repositório:**
```bash
git clone <repository-url>
cd gestor_cobranca_whatsapp
```

2. **Instalar dependências:**
```bash
pnpm install
```

3. **Configurar variáveis de ambiente:**
```bash
# Criar arquivo .env.local
VITE_APP_TITLE=Gestor de Cobranças WhatsApp
VITE_APP_LOGO=https://...
DATABASE_URL=mysql://user:password@host:port/database
```

4. **Executar migrations:**
```bash
pnpm db:push
```

5. **Iniciar o servidor de desenvolvimento:**
```bash
pnpm dev
```

### Fluxo de Uso Típico

**1. Cadastro de Cliente:**
- Acesse a página "Clientes"
- Clique em "Novo Cliente"
- Preencha os dados (Nome, CPF/CNPJ, Telefone WhatsApp, Email)
- Salve o cliente

**2. Registro de Dívida:**
- Acesse a página "Dívidas"
- Clique em "Nova Dívida"
- Selecione o cliente
- Insira o valor, descrição e data de vencimento
- Salve a dívida

**3. Criação de Template de Mensagem:**
- Acesse a página "Templates"
- Clique em "Novo Template"
- Escreva a mensagem usando variáveis: `{{nome_cliente}}`, `{{valor_divida}}`, `{{data_vencimento}}`
- Salve o template

**4. Configuração da Régua de Cobrança:**
- Acesse a página "Regras de Cobranca"
- Clique em "Nova Regra"
- Defina o tipo de disparo (5 dias antes do vencimento, no dia do vencimento, etc.)
- Selecione o template de mensagem
- Salve a regra

**5. Agendamento de Mensagens:**
- Acesse a página "Agendamentos"
- Clique em "Agendar Mensagem"
- Selecione o cliente e a dívida
- Escolha o template
- Defina a data e hora
- Salve o agendamento

**6. Visualização de Relatórios:**
- Acesse o "Dashboard"
- Veja as métricas-chave (Total de Clientes, Dívidas, Valores)
- Analise os gráficos de distribuição
- Acesse relatórios detalhados conforme necessário

## Integração com WhatsApp

### Configuração da API WhatsApp

1. **Obter credenciais:**
   - Acesse [Meta for Developers](https://developers.facebook.com)
   - Crie uma aplicação
   - Configure o WhatsApp Business Account
   - Obtenha o Access Token e Phone Number ID

2. **Configurar no Sistema:**
   - Acesse "Configurações"
   - Preencha os campos:
     - WhatsApp API Key
     - WhatsApp Phone Number ID
     - WhatsApp Business Account ID
   - Salve as configurações

3. **Testar Integração:**
   - Crie um template de mensagem
   - Agende uma mensagem para um cliente
   - Verifique se a mensagem foi enviada

### Webhook para Recebimento de Mensagens

O sistema está pronto para receber mensagens via webhook. Configure o endpoint:
```
POST /api/webhooks/whatsapp
```

Exemplo de payload esperado:
```json
{
  "entry": [
    {
      "changes": [
        {
          "value": {
            "messages": [
              {
                "from": "5511999999999",
                "body": "Mensagem do cliente",
                "timestamp": "1234567890"
              }
            ]
          }
        }
      ]
    }
  ]
}
```

## Integração com Pagamentos

### Mercado Pago

1. **Obter credenciais:**
   - Acesse [Mercado Pago Developers](https://www.mercadopago.com.br/developers)
   - Crie uma aplicação
   - Obtenha o Access Token

2. **Configurar no Sistema:**
   - Acesse "Configurações"
   - Preencha o campo "Mercado Pago Access Token"
   - Salve as configurações

3. **Gerar Link de Pagamento:**
   - Na página de dívida, clique em "Gerar Link de Pagamento"
   - Selecione "Mercado Pago"
   - O link será criado e poderá ser enviado via WhatsApp

### PagSeguro

Processo similar ao Mercado Pago. Configure o token no campo "PagSeguro Token".

## Banco de Dados - Schema Detalhado

### Tabela: customers
```sql
CREATE TABLE customers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  cpfCnpj VARCHAR(20) NOT NULL,
  email VARCHAR(320),
  whatsappPhone VARCHAR(20) NOT NULL,
  status ENUM('active', 'inactive', 'blocked') DEFAULT 'active',
  notes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customers_userId (userId),
  INDEX idx_customers_cpfCnpj (cpfCnpj)
);
```

### Tabela: debts
```sql
CREATE TABLE debts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  customerId INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount INT NOT NULL,
  dueDate TIMESTAMP NOT NULL,
  status ENUM('open', 'negotiating', 'paid', 'overdue', 'cancelled') DEFAULT 'open',
  paymentDate TIMESTAMP,
  paymentMethod VARCHAR(50),
  notes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_debts_userId (userId),
  INDEX idx_debts_customerId (customerId),
  INDEX idx_debts_status (status)
);
```

### Tabela: messageTemplates
```sql
CREATE TABLE messageTemplates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  variables TEXT,
  type ENUM('greeting', 'reminder', 'alert', 'negotiation', 'payment_link', 'custom') DEFAULT 'custom',
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_messageTemplates_userId (userId)
);
```

### Tabela: collectionRules
```sql
CREATE TABLE collectionRules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  triggerType ENUM('on_due_date', 'days_before_due', 'days_after_due', 'on_payment', 'manual') NOT NULL,
  triggerDays INT,
  messageTemplateId INT NOT NULL,
  sequence INT NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_collectionRules_userId (userId)
);
```

## Variáveis de Ambiente

```bash
# Aplicação
VITE_APP_TITLE=Gestor de Cobranças WhatsApp
VITE_APP_LOGO=https://...

# Banco de Dados
DATABASE_URL=mysql://user:password@host:port/database

# Autenticação
JWT_SECRET=seu_secret_aqui
VITE_APP_ID=seu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# WhatsApp
WHATSAPP_API_KEY=sua_chave_aqui
WHATSAPP_PHONE_NUMBER_ID=seu_phone_id
WHATSAPP_BUSINESS_ACCOUNT_ID=seu_account_id

# Pagamentos
MERCADO_PAGO_ACCESS_TOKEN=seu_token_aqui
PAGSEGURO_TOKEN=seu_token_aqui

# Notificações
NOTIFICATION_EMAIL=seu_email@example.com
```

## Desenvolvimento

### Adicionar Nova Funcionalidade

1. **Atualizar o Schema:**
   - Edite `drizzle/schema.ts`
   - Execute `pnpm db:push`

2. **Criar Funções de Banco de Dados:**
   - Adicione funções em `server/db.ts`

3. **Criar APIs tRPC:**
   - Adicione routers em `server/routers.ts`

4. **Criar Componentes Frontend:**
   - Crie componentes em `client/src/components/`
   - Crie páginas em `client/src/pages/`

5. **Integrar com tRPC:**
   - Use `trpc.feature.useQuery()` para leitura
   - Use `trpc.feature.useMutation()` para escrita

### Exemplo: Adicionar Campo a Cliente

**1. Atualizar Schema:**
```typescript
// drizzle/schema.ts
export const customers = mysqlTable("customers", {
  // ... campos existentes
  phone: varchar("phone", { length: 20 }), // Novo campo
});
```

**2. Executar Migration:**
```bash
pnpm db:push
```

**3. Atualizar Função de Banco:**
```typescript
// server/db.ts
export async function updateCustomer(id: number, userId: number, data: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(customers)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(customers.id, id), eq(customers.userId, userId)));
}
```

**4. Atualizar API tRPC:**
```typescript
// server/routers.ts
update: protectedProcedure
  .input(
    z.object({
      id: z.number(),
      phone: z.string().optional(),
      // ... outros campos
    })
  )
  .mutation(async ({ ctx, input }) => {
    const { id, ...data } = input;
    return db.updateCustomer(id, ctx.user.id, data);
  }),
```

**5. Atualizar Frontend:**
```typescript
// client/src/pages/Customers.tsx
const [formData, setFormData] = useState({
  // ... campos existentes
  phone: "",
});

// Adicionar input no formulário
<Input
  value={formData.phone}
  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
  placeholder="Telefone"
/>
```

## Testes

### Executar Testes Unitários
```bash
pnpm test
```

### Executar Testes E2E
```bash
pnpm test:e2e
```

### Cobertura de Testes
```bash
pnpm test:coverage
```

## Deploy

### Publicar no Manus Platform

1. **Criar um Checkpoint:**
   - O sistema criará um snapshot do projeto

2. **Clicar em Publish:**
   - Acesse o painel de controle
   - Clique no botão "Publish"
   - Aguarde o deploy automático

3. **Acessar a Aplicação:**
   - A URL será fornecida após o deploy
   - Compartilhe com seus usuários

## Troubleshooting

### Erro: "Database not available"
- Verifique se a variável `DATABASE_URL` está configurada corretamente
- Certifique-se de que o banco de dados está acessível
- Verifique as credenciais de acesso

### Erro: "Unauthorized" ao chamar APIs
- Verifique se o usuário está autenticado
- Certifique-se de que o token JWT é válido
- Verifique as permissões do usuário (role)

### Erro: "WhatsApp API error"
- Verifique se as credenciais do WhatsApp estão corretas
- Certifique-se de que o número de telefone está verificado
- Verifique se o template de mensagem está aprovado

### Erro: "Payment link generation failed"
- Verifique se as credenciais do Mercado Pago/PagSeguro estão corretas
- Certifique-se de que a conta está ativa
- Verifique se o valor da dívida é válido

## Suporte e Contribuição

Para dúvidas, sugestões ou contribuições, entre em contato com a equipe de desenvolvimento.

## Licença

Este projeto é propriedade da empresa e está protegido por direitos autorais.

---

**Versão:** 1.0.0  
**Última Atualização:** Novembro de 2025  
**Desenvolvido com ❤️ usando Manus Platform**
