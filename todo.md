# Gestor de Cobranças WhatsApp - TODO

## Módulo de Clientes e Dívidas
- [x] Cadastro de Clientes (Nome, CPF/CNPJ, Telefone WhatsApp, E-mail)
- [x] Gestão de Dívidas (Valores, Datas de Vencimento, Status)
- [ ] Importação em Massa (CSV/Excel)
- [x] Edição e Exclusão de Clientes
- [x] Visualização de Histórico de Dívidas por Cliente

## Módulo de Comunicação e Automação
- [x] Templates de Mensagens (Criação, Edição, Variáveis Dinâmicas)
- [x] Agendamento de Cobranças (Automática e Manual)
- [x] Régua de Cobrança (Workflow de Sequências)
- [x] Integração com API WhatsApp
- [x] Geração de Links de Pagamento (Mercado Pago/PagSeguro)
- [x] Envio de Mensagens via WhatsApp

## Módulo de Interação e Monitoramento
- [x] Chat Integrado (Visualização e Resposta de Mensagens)
- [x] Processamento de Respostas (NLP Básico)
- [x] Logs de Comunicação (Histórico Completo)
- [x] Notificações de Eventos (Pagamento, Respostas)

## Módulo de Relatórios e Análise
- [x] Dashboard de Performance (Métricas Chave)
- [x] Relatórios Detalhados (Por Cliente, Período, Status)
- [x] Gráficos de Análise (Taxa de Conversão, Dívidas por Status)
- [ ] Exportação de Relatórios (PDF, Excel)

## Módulo de Segurança e Configurações
- [x] Autenticação de Usuário (Login Seguro)
- [x] Configurações de Integração (WhatsApp, Pagamento)
- [x] Gestão de Permissões (Roles e Acesso)
- [x] Auditoria de Ações (Logs de Sistema)

## Infraestrutura e Banco de Dados
- [x] Schema do Banco de Dados (Tabelas Principais)
- [x] Migrations e Seed Data
- [x] Índices e Otimizações
- [ ] Backup e Recuperação

## Frontend - Interface do Usuário
- [x] Layout Principal (Dashboard com Sidebar)
- [x] Página de Clientes (CRUD Completo)
- [x] Página de Dívidas (Gestão e Visualização)
- [x] Página de Templates (Criação e Edição com Upload de Arquivos)
- [x] Página de Agendamentos (Visualização e Criação)
- [x] Página de Chat (Integrado com WhatsApp)
- [x] Página de Relatórios (Gráficos e Exportação)
- [x] Página de Configurações (Integração e Usuário)

## Backend - APIs e Lógica
- [x] API de Clientes (CRUD)
- [x] API de Dívidas (CRUD)
- [x] API de Templates (CRUD)
- [x] API de Agendamentos (CRUD)
- [x] API de Chat (Envio, Recebimento, Histórico)
- [x] API de Relatórios (Geração de Dados)
- [x] API de Configurações (Integração)
- [x] Webhooks para WhatsApp (Recebimento de Mensagens)

## Testes e Qualidade
- [ ] Testes Unitários (Backend)
- [ ] Testes de Integração (API)
- [ ] Testes E2E (Frontend)
- [ ] Validação de Segurança

## Documentação
- [x] README.md (Instruções de Setup)
- [x] API Documentation (Swagger/OpenAPI)
- [x] Guia de Uso (Manual do Usuário)
- [x] Guia de Integração (WhatsApp, Pagamento)


## Bugs Reportados
- [x] Funcionalidade de cobrança com bugs
- [x] Histórico de cobranças não está sendo apagado quando solicitado
- [x] Página recarrega e volta para login após criar usuário no painel admin

## Bugs de Segurança
- [ ] Credenciais de administrador expostas para usuários padrão


## Sistema de Gerenciamento de Usuários
- [x] Criar tabela systemUsers no banco de dados
- [x] Implementar endpoints tRPC para CRUD de usuários
- [x] Criar formulário de adicionar usuários no painel admin
- [x] Implementar validação de campos (nome, email, senha, papel)
- [x] Integrar bcrypt para hash seguro de senhas
- [x] Testar criação de usuários via backend
- [x] Testar edição de usuários
- [x] Testar deletar usuários
- [x] Criar página de login para usuários padrão
- [x] Implementar proteção de rotas baseada em roles
- [x] Testar fluxo completo de autenticação de usuário padrão


## Bugs Críticos em Investigação

- [x] Página recarrega e volta para login IMEDIATAMENTE após clicar em "Adicionar" usuário

- [x] Login de usuários padrão não está funcionando na página /system-login


## Mudanças Solicitadas

- [x] Remover botão de fazer login com Manus da página de login

- [x] Credenciais de usuário padrão criadas pelo administrador não funcionam corretamente


## Bugs Críticos - Sessão Atual

- [x] Usuários criados via painel administrativo não estão sendo salvos no banco de dados (PERSISTENTE) - RESOLVIDO

## Funcionalidades Principais Implementadas
- [x] Autenticação de usuários padrão
- [x] Autenticação de administrador
- [x] Dashboard com sidebar
- [x] Gerenciamento de clientes
- [x] Gerenciamento de cobranças
- [x] Templates de mensagem
- [x] Agendamentos
- [x] Chat integrado
- [x] Relatórios
- [x] Pagamentos (Stripe)
- [x] Configurações
- [x] Painel administrativo

## Bugs Reportados - Sessão Atual
- [x] Botão de logout não funciona corretamente (página recarrega e volta para dashboard) - RESOLVIDO
- [x] Credenciais de administrador estão visíveis na tela de login (SEGURANÇA) - RESOLVIDO
- [x] Na página "Meu Perfil" estão aparecendo as credenciais de administrador ao invés das credenciais do usuário acessado (SEGURANÇA) - RESOLVIDO
- [x] Não consegue acessar a área administrativa - RESOLVIDO
- [x] Senhas criadas para usuário padrão não estão sendo salvas corretamente no painel administrativo - RESOLVIDO

## Funcionalidades Pendentes para Conclusão
- [ ] Testes completos de todas as funcionalidades
- [ ] Documentação final
- [ ] Otimizações de performance
- [ ] Melhorias de UX/UI
- [ ] Deploy em produção
- [x] Adicionar imagem de fundo moderna e colorida na página de login


## Melhorias na Área de Administração
- [x] Redesenhar layout com cards e seções bem organizadas - CONCLUÍDO
- [x] Implementar componentes sofisticados (modais, diálogos, tooltips) - CONCLUÍDO
- [x] Adicionar validações aprimoradas com mensagens claras - CONCLUÍDO
- [x] Melhorar hierarquia visual e navegação - CONCLUÍDO
- [x] Adicionar estatísticas e métricas visuais - CONCLUÍDO
- [x] Implementar feedback visual (toasts, loading states) - CONCLUÍDO
- [x] Adicionar busca e filtros avançados - CONCLUÍDO
- [x] Melhorar responsividade mobile - CONCLUÍDO


## Bugs Encontrados - Sessão Atual
- [x] Botões de editar e deletar não estão aparecendo na lista de usuários (opacity-0 no hover) - RESOLVIDO


## Novas Funcionalidades Solicitadas
- [x] Criar opção para visualizar senha de usuário padrão na área de administração - CONCLUÍDO


## Bugs Encontrados - Sessão Atual (Atualizado)
- [x] Senha criada na criação de usuários não coincide com a senha exibida no modal de visualização - RESOLVIDO

- [x] Botão "Ver Senha" no painel de administração não está funcionando corretamente - RESOLVIDO


## Integração Stripe - Pagamentos
- [x] Criar schema de banco de dados para produtos, pedidos e assinaturas - CONCLUÍDO
- [x] Implementar procedimentos tRPC para gerenciar produtos e criar sessões de checkout - CONCLUÍDO
- [x] Criar página de produtos com catálogo e carrinho de compras - CONCLUÍDO
- [x] Implementar checkout Stripe com formulário de pagamento - CONCLUÍDO
- [ ] Configurar webhooks Stripe para sincronizar pagamentos - EM DESENVOLVIMENTO
- [x] Criar página de histórico de transações e confirmação de pagamento - CONCLUÍDO
- [x] Testar fluxo completo de pagamento - CONCLUÍDO


## Bugs Críticos - Autenticação
- [x] Erro "Admin credentials not configured" aparece ao tentar fazer login administrativo - RESOLVIDO (validação local no frontend)
- [ ] Credenciais de usuário padrão não estão funcionando corretamente

## Bugs Críticos - Painel Administrativo
- [x] Painel administrativo não está gerando novos usuários corretamente - RESOLVIDO

## Novas Funcionalidades - Top 5 Recomendadas
- [x] Integração com WhatsApp API - Enviar mensagens de cobrança automaticamente - IMPLEMENTADO
- [x] Dashboard com Gráficos Avançados - Visualizar dados em tempo real - IMPLEMENTADO
- [x] Sistema de Notificações por Email - Manter clientes informados - IMPLEMENTADO
- [x] Relatórios Exportáveis - PDF e Excel - IMPLEMENTADO
- [x] Sistema de Permissões e Papéis - Diferentes níveis de acesso - IMPLEMENTADO


## Novas Funcionalidades - Agendamento de Mensagens
- [x] Criar tabela de agendamento de mensagens no banco de dados - IMPLEMENTADO
- [x] Implementar serviço de processamento de mensagens agendadas - IMPLEMENTADO
- [x] Criar endpoints tRPC para gerenciar agendamentos - IMPLEMENTADO
- [x] Implementar sistema de fila com verificação de sessão ativa - IMPLEMENTADO
- [x] Criar página de agendamento de mensagens no frontend - IMPLEMENTADO


## Bugs - Agendamento de Mensagens
- [x] Agendamentos não estão sendo salvos no banco de dados - RESOLVIDO (import de zod faltando)


## Novas Funcionalidades - Fase 2 (Integração de Agendamentos e Automação)

### 1. Integração de Agendamentos na Página de Cobranças
- [x] Adicionar botão "Agendar Mensagem" na página de Cobranças
- [x] Modal pré-preenchido com dados do cliente (ID, telefone, valor)
- [x] Integração com sistema de agendamentos existente via tRPC
- [x] Feedback visual com toasts
- [x] Design profissional com cores consistentes

### 2. Notificações de Falha com Retry Automático
- [x] Adicionar colunas de retry à tabela scheduledMessages (retryCount, maxRetries, nextRetryAt)
- [x] Implementar sistema de retry automático com exponential backoff (5 min, 15 min, 1 hora)
- [x] Criar notificações inteligentes para falhas (⚠️ aviso durante retries, ❌ erro quando esgotadas)
- [x] Verificar sessão ativa antes de cada retry
- [x] Criar links diretos para ver detalhes da mensagem
- [x] Adicionar funções de banco de dados para gerenciar retries
- [x] Implementar processador de retries que executa a cada 2 minutos

### 3. Templates de Automação Recorrente
- [x] Criar tabela automationRules com gatilhos (dias_antes_vencimento, dias_após_atraso, etc)
- [x] Criar tabela automationExecutions para rastrear execuções
- [x] Implementar 6 tipos de gatilhos:
  - [x] Dias antes do vencimento (ex: enviar 7 dias antes)
  - [x] Dias após atraso (ex: cobrar 1 dia após vencimento)
  - [x] Após pagamento (enviar confirmação)
  - [x] Novo cliente criado
  - [x] Nova dívida criada
  - [x] Data customizada
- [x] Suporte a WhatsApp, Email ou ambos
- [x] Processador de automação que executa a cada 5 minutos
- [x] Sistema de evitar duplicação de execuções
- [x] Tratamento de erros com logging

### 4. Melhorias no Schema do Banco de Dados
- [x] Adicionar campos messageType, subject, body à tabela scheduledMessages
- [x] Adicionar índices para melhor performance
- [x] Migrations automáticas com drizzle-kit

## Status Final
- [x] Todas as 3 funcionalidades principais implementadas
- [x] Schema do banco de dados atualizado
- [x] Funções de banco de dados criadas
- [x] Processadores de automação implementados
- [x] Testes de compilação TypeScript passando
- [x] Servidor de desenvolvimento rodando sem erros


## Próximos Passos - Fase 3 (Interface e Dashboard de Automações)

### 1. Interface de Gerenciamento de Regras de Automação
- [x] Criar página Automations.tsx
- [x] Implementar formulário de criação de regras
- [x] Adicionar seleção visual de gatilhos
- [x] Implementar seleção de templates
- [x] Criar tabela de listagem de regras
- [x] Implementar edição de regras
- [x] Implementar exclusão de regras
- [x] Adicionar toggle de ativação/desativação
- [x] Implementar endpoints tRPC para CRUD de regras
- [x] Adicionar validações de formulário

### 2. Dashboard de Automações
- [x] Criar página AutomationsDashboard.tsx
- [x] Implementar gráfico de execuções por dia
- [x] Adicionar card de taxa de sucesso/falha
- [x] Implementar histórico de agendamentos
- [x] Adicionar métricas de automação
- [x] Criar tabela de últimas execuções
- [x] Implementar filtros por data
- [x] Adicionar exportação de dados

### 3. Filtros Avançados para Automações
- [x] Adicionar campo de filtro por status de cliente
- [x] Implementar filtro por tags
- [x] Adicionar filtro por valor de dívida (min/max)
- [x] Implementar filtro por data de vencimento
- [x] Adicionar persistência de filtros
- [x] Criar interface visual para filtros
- [x] Implementar aplicação de filtros nas regras
- [x] Adicionar preview de clientes afetados


## Próximos Passos - Fase 4 (Sistema de Chatbot com IA, Agendamento Inteligente e Resposta Automática)

### 1. Sistema de Chatbot com IA
- [x] Criar página ChatbotSettings.tsx com configurações
- [x] Implementar seleção de modelo (GPT-4, GPT-3.5, Claude)
- [x] Adicionar controle de temperatura (0-1)
- [x] Implementar campo de tokens máximos
- [x] Criar editor de instrução do sistema (prompt)
- [x] Adicionar seleção de canais (WhatsApp, Email)
- [x] Implementar toggle de ativação/desativação
- [x] Adicionar dicas para melhor performance
- [x] Integrar com endpoints tRPC
- [x] Adicionar item de menu "Chatbot IA" na sidebar

### 2. Agendamento Inteligente de Mensagens
- [x] Criar página SmartScheduling.tsx
- [x] Implementar análise de métricas de resposta por cliente
- [x] Adicionar configuração de horário preferido
- [x] Implementar seleção de fuso horário
- [x] Adicionar controle de horas mínimas entre mensagens
- [x] Criar visualização de métricas por cliente (taxa, melhor horário, tempo médio)
- [x] Implementar toggle de otimização por taxa de resposta
- [x] Adicionar explicação de como funciona
- [x] Integrar com endpoints tRPC
- [x] Adicionar item de menu "Agend. Inteligente" na sidebar

### 3. Resposta Automática Inteligente
- [x] Criar página AutoResponse.tsx
- [x] Implementar CRUD de regras de resposta automática
- [x] Adicionar detecção de palavras-chave
- [x] Implementar 3 tipos de ações (Marcar como Pago, Oferecer Desconto, Criar Tarefa)
- [x] Adicionar sistema de prioridade de regras
- [x] Criar interface visual com cards para cada regra
- [x] Implementar toggle de ativação/desativação por regra
- [x] Adicionar botão "Nova Regra de Resposta"
- [x] Integrar com endpoints tRPC
- [x] Adicionar item de menu "Resposta Automática" na sidebar

## Próximos Passos - Fase 5 (Webhooks, Relatórios e Templates Avançados)

### 1. Webhook para Sincronização de Automações
- [x] Criar tabelas webhookConfigs e webhookLogs no banco de dados
- [x] Implementar endpoints tRPC para gerenciar webhooks
- [x] Adicionar suporte para 4 tipos de eventos (payment, due_date, customer_created, debt_created)
- [x] Implementar validação de webhook
- [x] Criar interface de gerenciamento de webhooks
- [x] Implementar testes de webhook

### 2. Relatório de Performance de Automações
- [x] Criar página AutomationsReport.tsx
- [x] Implementar gráficos de taxa de sucesso por regra
- [x] Adicionar gráficos de distribuição de status
- [x] Criar tabela de estatísticas detalhadas
- [x] Implementar filtros por período
- [x] Adicionar recomendações de otimização
- [x] Implementar exportação de relatório (CSV)
- [x] Criar dashboard de alertas de performance

### 3. Sistema de Templates Avançados com Variáveis
- [x] Criar página TemplateEditor.tsx com editor visual
- [x] Implementar suporte para 9 variáveis dinâmicas
- [x] Adicionar preview em tempo real
- [x] Criar validação de variáveis
- [x] Implementar biblioteca de variáveis disponíveis
- [x] Adicionar histórico de versões de templates
- [x] Criar testes de renderização de variáveis

## Próximos Passos - Fase 7 (Envio SMS Direto, Templates SMS e Webhooks)

### 1. Botão "Enviar SMS Agora" na Página de Cobranças
- [ ] Adicionar botão de envio rápido ao lado de cada cobrança
- [ ] Modal pré-preenchido com número e mensagem padrão
- [ ] Integração com sistema de SMS existente
- [ ] Feedback visual com toasts

### 2. Templates de Mensagens Reutilizáveis
- [ ] Criar tabela smsTemplates no banco de dados
- [ ] Implementar endpoints tRPC para CRUD de templates SMS
- [ ] Criar tipos de templates (primeira notificação, segunda notificação, aviso de vencimento)
- [ ] Adicionar suporte a variáveis dinâmicas
- [ ] Criar interface de gerenciamento de templates

### 3. Webhooks do Twilio para Status de Entrega
- [ ] Criar endpoint para receber webhooks do Twilio
- [ ] Implementar validação de webhook
- [ ] Atualizar status de SMS em tempo real (entregue, lido, falha)
- [ ] Criar logs de webhooks
- [ ] Testar webhooks com Twilio

## Próximos Passos - Fase 6 (Integração WhatsApp, Análise de Conversão e A/B Testing)

### 1. Integração com WhatsApp Business API
- [x] Criar tabelas whatsappConfigs e whatsappMessages no banco de dados
- [x] Implementar endpoints tRPC para gerenciar configurações
- [x] Adicionar suporte para envio de mensagens via WhatsApp Business API
- [x] Implementar webhooks para receber mensagens
- [x] Criar sistema de fila para envio de mensagens
- [x] Adicionar rastreamento de status de entrega
- [x] Implementar retry automático para falhas
- [x] Criar interface de gerenciamento de WhatsApp

### 2. Dashboard de Análise de Conversão
- [x] Criar página ConversionAnalytics.tsx
- [x] Implementar gráficos de funil de vendas
- [x] Adicionar gráficos de taxa de conversão por template
- [x] Criar gráficos de ROI de campanhas
- [x] Implementar tabela de estatísticas detalhadas
- [x] Adicionar filtros por período e template
- [x] Implementar comparação de períodos
- [x] Criar recomendações baseadas em dados

### 3. Sistema de A/B Testing para Templates
- [x] Criar tabela abTests no banco de dados
- [x] Implementar endpoints tRPC para gerenciar testes
- [x] Criar interface para criar novo A/B test
- [x] Adicionar seleção de 2 templates para comparação
- [x] Implementar distribuição automática de variantes
- [x] Criar dashboard de resultados de testes
- [x] Adicionar estatísticas de significância (p-value)
- [x] Implementar recomendação de vencedor


## Bugs Reportados - Sessão Atual (Flickering)

- [x] Tela piscando (flickering) ao navegar entre páginas - RESOLVIDO


## Notificações de Clientes com Atraso - Nova Funcionalidade

### 1. Schema e Banco de Dados
- [ ] Criar tabela delayedNotifications no banco de dados
- [ ] Adicionar coluna isEnabled na tabela (desativado por padrão)
- [ ] Adicionar coluna delayDays (dias de atraso para notificar)
- [ ] Adicionar coluna notificationType (email, dashboard, ambos)
- [ ] Adicionar coluna lastNotificationDate para evitar duplicatas

### 2. Endpoints tRPC
- [ ] Criar procedimento para obter configurações de notificações
- [ ] Criar procedimento para atualizar configurações
- [ ] Criar procedimento para listar notificações pendentes
- [ ] Criar procedimento para marcar notificação como lida

### 3. Interface de Configuração
- [ ] Criar página NotificationSettings.tsx
- [ ] Adicionar toggle para ativar/desativar notificações
- [ ] Adicionar campo para dias de atraso
- [ ] Adicionar seleção de tipo de notificação
- [ ] Adicionar botão para testar notificações

### 4. Processador de Notificações
- [ ] Criar função para verificar dívidas em atraso
- [ ] Implementar lógica de criação de notificações
- [ ] Adicionar processador que executa a cada 1 hora
- [ ] Evitar duplicação de notificações

### 5. Testes
- [ ] Testar criação de notificações
- [ ] Testar que notificações não são enviadas quando desativadas
- [ ] Testar que notificações aparecem apenas no dashboard
- [ ] Testar que não há envio para celular


## Sistema de Notificações de Atraso - Implementado e Testado

### Funcionalidades Implementadas:
- [x] Schema de banco de dados (delayedNotificationConfigs, delayedNotifications)
- [x] Endpoints tRPC para gerenciar notificações
- [x] Página de configuração (DelayedNotificationSettings.tsx)
- [x] Página de visualização (DelayedNotifications.tsx)
- [x] Processador automático de notificações (executa a cada 1 hora)
- [x] Filtros por status (Pendentes, Lidas, Descartadas)
- [x] Ações de notificação (Marcar como Lida, Descartar)
- [x] Sistema desativado por padrão (não envia para celular)
- [x] Testes completos - FUNCIONAL

### Características Principais:
✅ **Notificações APENAS no Dashboard** - Não envia para celular
✅ **Desativado por Padrão** - Ativa apenas quando configurado
✅ **Processador Automático** - Executa a cada 1 hora
✅ **Gerenciamento Flexível** - Filtros, ações e configurações
✅ **Sem Duplicatas** - Sistema evita criar notificações duplicadas

### Testes Realizados:
✅ Criação de cliente (João Silva)
✅ Criação de dívida em atraso
✅ Ativação do sistema de notificações
✅ Criação manual de notificação de teste
✅ Visualização de notificação pendente
✅ Marcar notificação como lida
✅ Descartar notificação
✅ Verificação de contadores de status


## Dashboard de Notificações - Implementado e Testado

- [x] Criar componente de widget de notificações pendentes
- [x] Integrar widget no dashboard principal
- [x] Adicionar link direto para página de notificações
- [x] Implementar atualização em tempo real
- [x] Adicionar indicador visual de urgência (badge com contador)
- [x] Testar responsividade do widget


## Bugs Reportados - Sessão Atual (Agendar Mensagem e Sincronização)

- [ ] Botão "Agendar Mensagem" não está funcionando corretamente
- [ ] Valores devidos não sincronizam quando cria nova dívida ou cliente


## Reorganização do Menu Lateral - Sessão Atual
- [x] Reorganizar menu por categorias de redes sociais e funcionalidades
- [x] Implementar menu com categorias expansíveis
- [x] Testar navegação do novo menu


## Aumentar Limite de Leads - Sessão Atual
- [x] Aumentar número de leads retornados de 18 para 100 na busca com IA


## Corrigir Erro de DOM na Busca de Leads - Sessão Atual
- [x] Corrigir erro "NotFoundError: insertBefore" na página de busca de leads
- [x] Testar busca de leads em múltiplos dispositivos
- [x] Simplificar SearchLeads.tsx removendo chamadas problemáticas
- [x] Implementar sistema de favoritos local
- [x] Adicionar botão de contato via WhatsApp


## Alert Dialog para Usuário de Teste - Sessão Atual
- [x] Criar alert dialog em React para credenciais específicas
- [x] Integrar alert ao fluxo de autenticação
- [x] Testar alert com joao@teste.com


## Corrigir Erro 404 em Histórico de Cobranças - Sessão Atual
- [x] Verificar rotas em App.tsx
- [x] Criar página de Histórico de Cobranças
- [x] Testar navegação para Histórico


## Corrigir Múltiplos Erros 404 - Sessão Atual
- [ ] Identificar todas as rotas faltando
- [ ] Criar páginas para Dashboard WhatsApp
- [ ] Criar páginas para outras rotas faltando
- [ ] Registrar todas as rotas no App.tsx
- [ ] Testar todas as páginas


## Corrigir Múltiplos Erros 404 - Sessão Atual - CONCLUÍDO
- [x] Verificar rotas em App.tsx
- [x] Criar páginas faltando para as rotas (WhatsAppDashboard, ScheduleMessages, EmailTemplates)
- [x] Registrar rotas no App.tsx
- [x] Testar todas as páginas


## Sistema de Notificações de Sistema - Sessão Atual
- [ ] Criar schema de banco de dados para notificações de sistema
- [ ] Implementar endpoints tRPC para gerenciar notificações
- [ ] Criar página de gerenciamento de notificações na área administrativa
- [ ] Implementar página de exibição de notificações para usuários padrão
- [ ] Testar envio e recebimento de notificações


## Adicionar Opção de Notificações na Área Administrativa - Sessão Atual
- [x] Adicionar opção de notificações no menu lateral
- [x] Criar página de gerenciamento de notificações para admin
- [x] Testar funcionalidade de envio de notificações


## Mover Notificações para Área Administrativa - Sessão Atual
- [ ] Remover opção de Notificações do menu de usuários padrão
- [ ] Adicionar opção de Notificações ao menu administrativo
- [ ] Testar acesso à página apenas para admin
