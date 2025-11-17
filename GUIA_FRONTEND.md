# Guia de Implementação do Frontend

## Páginas a Implementar

Este guia fornece a estrutura e os componentes necessários para implementar todas as páginas do frontend do Gestor de Cobranças WhatsApp.

### 1. Dashboard (Home)

**Localização:** `client/src/pages/Dashboard.tsx`

**Funcionalidades:**
- Exibir métricas-chave (Total de Clientes, Dívidas, Valores)
- Gráficos de distribuição de dívidas por status
- Gráficos de distribuição de valores
- Cards com resumo de valores (Pago, Atrasado, Aberto)

**Componentes Utilizados:**
- Card (shadcn/ui)
- Recharts (BarChart, PieChart)
- Lucide Icons

**Hook tRPC:**
```typescript
const { data: summary } = trpc.reports.summary.useQuery();
```

### 2. Gestão de Clientes

**Localização:** `client/src/pages/Customers.tsx`

**Funcionalidades:**
- Listar todos os clientes
- Criar novo cliente
- Editar cliente existente
- Deletar cliente
- Visualizar detalhes do cliente

**Componentes Utilizados:**
- Dialog (para formulário)
- Input, Label, Textarea (formulário)
- Card (para exibir cliente)
- Button (ações)

**Hooks tRPC:**
```typescript
const { data: customers } = trpc.customers.list.useQuery();
const createMutation = trpc.customers.create.useMutation();
const updateMutation = trpc.customers.update.useMutation();
const deleteMutation = trpc.customers.delete.useMutation();
```

### 3. Gestão de Dívidas

**Localização:** `client/src/pages/Debts.tsx`

**Funcionalidades:**
- Listar todas as dívidas
- Criar nova dívida
- Editar dívida existente
- Deletar dívida
- Filtrar por cliente
- Filtrar por status

**Componentes Utilizados:**
- Dialog (para formulário)
- Input, Label, Select (formulário)
- Card (para exibir dívida)
- Badge (para status)
- Button (ações)

**Hooks tRPC:**
```typescript
const { data: debts } = trpc.debts.list.useQuery();
const { data: debtsByCustomer } = trpc.debts.listByCustomer.useQuery({ customerId });
const createMutation = trpc.debts.create.useMutation();
const updateMutation = trpc.debts.update.useMutation();
const deleteMutation = trpc.debts.delete.useMutation();
```

### 4. Templates de Mensagens

**Localização:** `client/src/pages/MessageTemplates.tsx`

**Funcionalidades:**
- Listar todos os templates
- Criar novo template
- Editar template existente
- Deletar template
- Visualizar variáveis disponíveis

**Componentes Utilizados:**
- Dialog (para formulário)
- Textarea (para conteúdo)
- Input, Label (formulário)
- Card (para exibir template)
- Badge (para tipo)

**Hooks tRPC:**
```typescript
const { data: templates } = trpc.messageTemplates.list.useQuery();
const createMutation = trpc.messageTemplates.create.useMutation();
const updateMutation = trpc.messageTemplates.update.useMutation();
const deleteMutation = trpc.messageTemplates.delete.useMutation();
```

**Variáveis Disponíveis:**
- `{{nome_cliente}}` - Nome do cliente
- `{{valor_divida}}` - Valor da dívida
- `{{data_vencimento}}` - Data de vencimento
- `{{cpf_cnpj}}` - CPF ou CNPJ do cliente
- `{{email}}` - Email do cliente
- `{{telefone}}` - Telefone do cliente

### 5. Regras de Cobrança

**Localização:** `client/src/pages/CollectionRules.tsx`

**Funcionalidades:**
- Listar todas as regras
- Criar nova regra
- Editar regra existente
- Deletar regra
- Definir sequência de regras

**Componentes Utilizados:**
- Dialog (para formulário)
- Input, Label, Select (formulário)
- Card (para exibir regra)
- Button (ações)

**Hooks tRPC:**
```typescript
const { data: rules } = trpc.collectionRules.list.useQuery();
const createMutation = trpc.collectionRules.create.useMutation();
const updateMutation = trpc.collectionRules.update.useMutation();
const deleteMutation = trpc.collectionRules.delete.useMutation();
```

**Tipos de Disparo:**
- `on_due_date` - No dia do vencimento
- `days_before_due` - N dias antes do vencimento
- `days_after_due` - N dias após o vencimento
- `on_payment` - Quando pagamento é registrado
- `manual` - Disparo manual

### 6. Agendamentos de Mensagens

**Localização:** `client/src/pages/ScheduledMessages.tsx`

**Funcionalidades:**
- Listar mensagens agendadas
- Agendar nova mensagem
- Cancelar agendamento
- Visualizar status do agendamento

**Componentes Utilizados:**
- Dialog (para formulário)
- Input, Label, Select (formulário)
- Card (para exibir agendamento)
- Badge (para status)

**Hooks tRPC:**
```typescript
const { data: scheduled } = trpc.scheduledMessages.list.useQuery();
const createMutation = trpc.scheduledMessages.create.useMutation();
```

**Status Possíveis:**
- `pending` - Aguardando envio
- `sent` - Enviado
- `failed` - Falha no envio
- `cancelled` - Cancelado

### 7. Chat/Mensagens

**Localização:** `client/src/pages/Messages.tsx`

**Funcionalidades:**
- Listar mensagens por cliente
- Enviar nova mensagem
- Visualizar histórico de mensagens
- Processar respostas automaticamente

**Componentes Utilizados:**
- Card (para conversa)
- Input (para nova mensagem)
- Button (enviar)
- Scroll Area (para histórico)

**Hooks tRPC:**
```typescript
const { data: messages } = trpc.messages.listByCustomer.useQuery({ customerId });
const createMutation = trpc.messages.create.useMutation();
```

### 8. Links de Pagamento

**Localização:** `client/src/pages/PaymentLinks.tsx`

**Funcionalidades:**
- Gerar link de pagamento
- Listar links gerados
- Copiar link para clipboard
- Enviar link via WhatsApp

**Componentes Utilizados:**
- Dialog (para gerar link)
- Input, Label, Select (formulário)
- Card (para exibir link)
- Button (ações)

**Hooks tRPC:**
```typescript
const { data: links } = trpc.paymentLinks.listByDebt.useQuery({ debtId });
const createMutation = trpc.paymentLinks.create.useMutation();
```

### 9. Relatórios

**Localização:** `client/src/pages/Reports.tsx`

**Funcionalidades:**
- Relatório de dívidas por status
- Relatório de dívidas atrasadas
- Gráficos de análise
- Exportar relatórios (PDF/Excel)

**Componentes Utilizados:**
- Card (para seção)
- Recharts (gráficos)
- Button (exportar)
- Table (dados tabulares)

**Hooks tRPC:**
```typescript
const { data: debtsByStatus } = trpc.reports.debtsByStatus.useQuery();
const { data: overdue } = trpc.reports.overdueDebts.useQuery();
```

### 10. Configurações

**Localização:** `client/src/pages/Settings.tsx`

**Funcionalidades:**
- Configurar credenciais WhatsApp
- Configurar credenciais de pagamento
- Definir email de notificações
- Definir fuso horário
- Ativar/desativar envio automático

**Componentes Utilizados:**
- Input, Label (formulário)
- Select (seleção)
- Toggle (ativar/desativar)
- Button (salvar)
- Card (para seção)

**Hooks tRPC:**
```typescript
const { data: config } = trpc.config.get.useQuery();
const updateMutation = trpc.config.update.useMutation();
```

## Estrutura de Roteamento

**Localização:** `client/src/App.tsx`

```typescript
import { Route, Switch } from "wouter";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Debts from "./pages/Debts";
import MessageTemplates from "./pages/MessageTemplates";
import CollectionRules from "./pages/CollectionRules";
import ScheduledMessages from "./pages/ScheduledMessages";
import Messages from "./pages/Messages";
import PaymentLinks from "./pages/PaymentLinks";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/customers" component={Customers} />
      <Route path="/debts" component={Debts} />
      <Route path="/templates" component={MessageTemplates} />
      <Route path="/rules" component={CollectionRules} />
      <Route path="/scheduled" component={ScheduledMessages} />
      <Route path="/messages" component={Messages} />
      <Route path="/payments" component={PaymentLinks} />
      <Route path="/reports" component={Reports} />
      <Route path="/settings" component={Settings} />
    </Switch>
  );
}
```

## Estrutura de Navegação (Sidebar)

**Localização:** `client/src/components/DashboardLayout.tsx`

O projeto já inclui um componente `DashboardLayout` que fornece sidebar com navegação. Configure os itens de navegação:

```typescript
const navigationItems = [
  { label: "Dashboard", href: "/" },
  { label: "Clientes", href: "/customers" },
  { label: "Dívidas", href: "/debts" },
  { label: "Templates", href: "/templates" },
  { label: "Regras", href: "/rules" },
  { label: "Agendamentos", href: "/scheduled" },
  { label: "Mensagens", href: "/messages" },
  { label: "Pagamentos", href: "/payments" },
  { label: "Relatórios", href: "/reports" },
  { label: "Configurações", href: "/settings" },
];
```

## Padrões de Implementação

### Padrão de Formulário com Dialog

```typescript
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function MyPage() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "" });
  
  const mutation = trpc.feature.create.useMutation();
  
  const handleSubmit = async () => {
    try {
      await mutation.mutateAsync(formData);
      toast.success("Criado com sucesso!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao criar");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Novo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Item</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Nome</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <Button onClick={handleSubmit} className="w-full">
            Criar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

### Padrão de Lista com Ações

```typescript
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function MyList() {
  const { data: items, refetch } = trpc.feature.list.useQuery();
  const deleteMutation = trpc.feature.delete.useMutation();

  const handleDelete = async (id: number) => {
    if (confirm("Tem certeza?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("Deletado com sucesso!");
        refetch();
      } catch (error) {
        toast.error("Erro ao deletar");
      }
    }
  };

  return (
    <div className="space-y-4">
      {items?.map((item) => (
        <Card key={item.id}>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <CardTitle>{item.name}</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Conteúdo do item */}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

## Dicas e Boas Práticas

1. **Use Optimistic Updates:** Para operações locais (adicionar/editar/deletar), use `onMutate` para atualizar a UI imediatamente
2. **Tratamento de Erros:** Sempre use `toast.error()` para exibir erros ao usuário
3. **Loading States:** Mostre loading apenas em componentes específicos, não em toda a página
4. **Validação:** Use Zod no backend para validação, o frontend confia nos tipos tRPC
5. **Acessibilidade:** Use labels corretos, focus rings visíveis, navegação por teclado

## Próximos Passos

1. Implementar as páginas seguindo os padrões acima
2. Testar cada página com dados reais
3. Adicionar validações de negócio conforme necessário
4. Implementar webhooks para WhatsApp
5. Configurar agendador de tarefas para envio automático de mensagens

---

**Desenvolvido com ❤️ usando Manus Platform**
