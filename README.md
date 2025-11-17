# Gestor de Cobranças WhatsApp

Um sistema robusto e completo para gerenciar cobranças automatizadas via WhatsApp, desenvolvido com as tecnologias mais modernas.

## Características Principais

- **Gestão de Clientes:** Cadastro completo com CPF/CNPJ, telefone WhatsApp e email
- **Gestão de Dívidas:** Registro de valores, datas de vencimento e status
- **Templates de Mensagens:** Criação de templates com variáveis dinâmicas
- **Régua de Cobrança:** Workflow automático de sequências de mensagens
- **Agendamento:** Envio automático de mensagens em datas específicas
- **Integração WhatsApp:** Envio e recebimento de mensagens via WhatsApp Business API
- **Links de Pagamento:** Geração de links do Mercado Pago e PagSeguro
- **Chat Integrado:** Visualização e resposta de mensagens dos clientes
- **Relatórios:** Dashboard com gráficos e análises detalhadas
- **Auditoria:** Log completo de todas as ações do sistema

## Stack Tecnológico

- **Frontend:** React 19 + Tailwind CSS 4 + shadcn/ui
- **Backend:** Express.js 4 + tRPC 11
- **Banco de Dados:** MySQL/TiDB
- **Autenticação:** Manus OAuth
- **Hospedagem:** Manus Platform

## Instalação Rápida

### Pré-requisitos

- Node.js 22+
- pnpm (gerenciador de pacotes)
- MySQL/TiDB (banco de dados)

### Setup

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
DATABASE_URL=mysql://user:password@host:port/database
```

4. **Executar migrations:**
```bash
pnpm db:push
```

5. **Iniciar servidor de desenvolvimento:**
```bash
pnpm dev
```

A aplicação estará disponível em http://localhost:3000

## Documentação

- **[DOCUMENTACAO.md](./DOCUMENTACAO.md)** - Documentação completa do projeto
- **[GUIA_FRONTEND.md](./GUIA_FRONTEND.md)** - Guia de implementação do frontend
- **[GUIA_INTEGRACAO.md](./GUIA_INTEGRACAO.md)** - Guia de integração com WhatsApp e pagamentos

## Estrutura do Projeto

```
gestor_cobranca_whatsapp/
├── client/                 # Frontend React
├── server/                 # Backend Express + tRPC
├── drizzle/               # Schema e migrations
├── shared/                # Código compartilhado
├── storage/               # Integração S3
├── DOCUMENTACAO.md        # Documentação completa
├── GUIA_FRONTEND.md       # Guia de frontend
├── GUIA_INTEGRACAO.md     # Guia de integração
└── package.json           # Dependências
```

## Módulos Principais

### 1. Clientes e Dívidas
Gerencie clientes com seus dados completos e registre as dívidas com valores e datas de vencimento.

### 2. Comunicação e Automação
Crie templates de mensagens, configure regras de cobrança e agende envios automáticos.

### 3. Integração WhatsApp
Conecte com WhatsApp Business API para enviar e receber mensagens automaticamente.

### 4. Pagamentos
Gere links de pagamento do Mercado Pago e PagSeguro para enviar aos clientes.

### 5. Relatórios
Visualize métricas-chave e análises detalhadas no dashboard.

## Fluxo de Uso

1. **Cadastre um cliente** na página "Clientes"
2. **Registre uma dívida** na página "Dívidas"
3. **Crie um template** de mensagem na página "Templates"
4. **Configure uma regra** de cobrança na página "Regras"
5. **Agende mensagens** automaticamente ou envie manualmente
6. **Monitore** as respostas no chat integrado
7. **Gere links de pagamento** quando necessário
8. **Analise** os relatórios no dashboard

## APIs tRPC Disponíveis

### Clientes
- `trpc.customers.list` - Listar clientes
- `trpc.customers.create` - Criar cliente
- `trpc.customers.update` - Atualizar cliente
- `trpc.customers.delete` - Deletar cliente

### Dívidas
- `trpc.debts.list` - Listar dívidas
- `trpc.debts.create` - Criar dívida
- `trpc.debts.update` - Atualizar dívida
- `trpc.debts.delete` - Deletar dívida

### Templates
- `trpc.messageTemplates.list` - Listar templates
- `trpc.messageTemplates.create` - Criar template
- `trpc.messageTemplates.update` - Atualizar template
- `trpc.messageTemplates.delete` - Deletar template

### Regras de Cobrança
- `trpc.collectionRules.list` - Listar regras
- `trpc.collectionRules.create` - Criar regra
- `trpc.collectionRules.update` - Atualizar regra
- `trpc.collectionRules.delete` - Deletar regra

### Mensagens
- `trpc.messages.listByCustomer` - Listar mensagens por cliente
- `trpc.messages.create` - Criar mensagem

### Relatórios
- `trpc.reports.summary` - Resumo geral
- `trpc.reports.debtsByStatus` - Dívidas por status
- `trpc.reports.overdueDebts` - Dívidas atrasadas

## Integração com WhatsApp

Para integrar com WhatsApp Business API:

1. Acesse [Meta for Developers](https://developers.facebook.com)
2. Crie uma aplicação e configure WhatsApp Business
3. Obtenha as credenciais (Access Token, Phone Number ID, Business Account ID)
4. Configure no sistema através da página "Configurações"

Veja [GUIA_INTEGRACAO.md](./GUIA_INTEGRACAO.md) para instruções detalhadas.

## Integração com Pagamentos

Suporta integração com:
- **Mercado Pago** - Gere links de pagamento facilmente
- **PagSeguro** - Alternativa de pagamento

Configure as credenciais na página "Configurações".

## Banco de Dados

O projeto inclui 10 tabelas principais:

- `users` - Usuários do sistema
- `customers` - Clientes
- `debts` - Dívidas
- `messageTemplates` - Templates de mensagens
- `collectionRules` - Regras de cobrança
- `scheduledMessages` - Mensagens agendadas
- `messages` - Histórico de mensagens
- `paymentLinks` - Links de pagamento
- `userConfigs` - Configurações do usuário
- `auditLogs` - Log de auditoria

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

# WhatsApp
WHATSAPP_API_KEY=sua_chave_aqui
WHATSAPP_PHONE_NUMBER_ID=seu_phone_id
WHATSAPP_BUSINESS_ACCOUNT_ID=seu_account_id

# Pagamentos
MERCADO_PAGO_ACCESS_TOKEN=seu_token_aqui
PAGSEGURO_TOKEN=seu_token_aqui
```

## Desenvolvimento

### Adicionar Nova Funcionalidade

1. Atualize o schema em `drizzle/schema.ts`
2. Execute `pnpm db:push`
3. Adicione funções em `server/db.ts`
4. Crie APIs em `server/routers.ts`
5. Implemente componentes em `client/src/`

### Executar Testes

```bash
pnpm test
```

### Build para Produção

```bash
pnpm build
```

## Deploy

Para publicar no Manus Platform:

1. Crie um checkpoint do projeto
2. Clique no botão "Publish" no painel de controle
3. A aplicação será deployada automaticamente

## Troubleshooting

### Erro: "Database not available"
- Verifique se `DATABASE_URL` está configurada corretamente
- Certifique-se de que o banco de dados está acessível

### Erro: "Unauthorized"
- Verifique se o usuário está autenticado
- Certifique-se de que o token JWT é válido

### Erro: "WhatsApp API error"
- Verifique as credenciais do WhatsApp
- Certifique-se de que o número está verificado

## Suporte

Para dúvidas ou sugestões, entre em contato com a equipe de desenvolvimento.

## Licença

Este projeto é propriedade da empresa e está protegido por direitos autorais.

---

**Desenvolvido com ❤️ usando Manus Platform**

**Versão:** 1.0.0  
**Última Atualização:** Novembro de 2025
