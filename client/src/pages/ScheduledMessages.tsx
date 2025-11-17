import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { Calendar, Clock, MessageSquare, Mail, Trash2, Edit2, CheckCircle, AlertCircle, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ScheduledMessages() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    messageType: 'whatsapp' as 'whatsapp' | 'email',
    subject: '',
    body: '',
    scheduledFor: ''
  });

  // Queries
  const { data: messages, refetch: refetchMessages, isLoading: messagesLoading } = trpc.scheduledMessages.list.useQuery({
    limit: 50
  });

  const { data: stats } = trpc.scheduledMessages.stats.useQuery();
  const { data: customers = [] } = trpc.customers.list.useQuery();

  // Mutations
  const scheduleMutation = trpc.scheduledMessages.schedule.useMutation({
    onSuccess: () => {
      toast.success('Mensagem agendada com sucesso!');
      setShowForm(false);
      setFormData({
        customerId: '',
        messageType: 'whatsapp',
        subject: '',
        body: '',
        scheduledFor: ''
      });
      refetchMessages();
    },
    onError: (error: any) => {
      console.error('Erro ao agendar:', error);
      const errorMessage = error?.message || 'Erro ao agendar mensagem';
      toast.error(errorMessage);
    }
  });

  const cancelMutation = trpc.scheduledMessages.cancel.useMutation({
    onSuccess: () => {
      toast.success('Mensagem cancelada com sucesso!');
      refetchMessages();
    },
    onError: (error: any) => {
      console.error('Erro ao cancelar:', error);
      const errorMessage = error?.message || 'Erro ao cancelar mensagem';
      toast.error(errorMessage);
    }
  });

  const updateMutation = trpc.scheduledMessages.update.useMutation({
    onSuccess: () => {
      toast.success('Mensagem atualizada com sucesso!');
      setEditingId(null);
      setShowForm(false);
      setFormData({
        customerId: '',
        messageType: 'whatsapp',
        subject: '',
        body: '',
        scheduledFor: ''
      });
      refetchMessages();
    },
    onError: (error: any) => {
      console.error('Erro ao atualizar:', error);
      const errorMessage = error?.message || 'Erro ao atualizar mensagem';
      toast.error(errorMessage);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerId || !formData.body || !formData.scheduledFor) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const customerId = parseInt(formData.customerId);
    if (isNaN(customerId)) {
      toast.error('ID do cliente deve ser um número válido');
      return;
    }

    const scheduledFor = new Date(formData.scheduledFor);
    if (isNaN(scheduledFor.getTime())) {
      toast.error('Data e hora inválidas');
      return;
    }

    if (scheduledFor < new Date()) {
      toast.error('A data de agendamento deve ser no futuro');
      return;
    }

    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        subject: formData.subject || undefined,
        body: formData.body,
        scheduledFor
      });
    } else {
      // Obter o número de telefone do cliente
      const customer = customers.find(c => c.id === customerId);
      if (!customer || !customer.phoneNumber) {
        toast.error('Cliente não possui número de telefone cadastrado');
        return;
      }

      scheduleMutation.mutate({
        customerId,
        phoneNumber: customer.phoneNumber,
        messageType: formData.messageType,
        subject: formData.subject || undefined,
        body: formData.body,
        scheduledFor
      });
    }
  };

  const handleCancel = (id: number) => {
    if (confirm('Tem certeza que deseja cancelar esta mensagem?')) {
      cancelMutation.mutate({ id });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-50 border-yellow-200';
      case 'sent':
        return 'bg-green-50 border-green-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      case 'cancelled':
        return 'bg-gray-50 border-gray-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mensagens Agendadas</h1>
          <p className="text-gray-600 mt-1">Gerencie suas mensagens agendadas para clientes</p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="gap-2"
        >
          <Send className="w-4 h-4" />
          Agendar Mensagem
        </Button>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="text-sm text-gray-600">Total</div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Pendentes</div>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Enviadas</div>
            <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Falhas</div>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          </Card>
        </div>
      )}

      {/* Formulário */}
      {showForm && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">
            {editingId ? 'Editar Mensagem' : 'Agendar Nova Mensagem'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Cliente *</label>
                <Input
                  type="text"
                  placeholder="ID do cliente"
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData({ ...formData, customerId: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tipo de Mensagem *</label>
                <select
                  value={formData.messageType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      messageType: e.target.value as 'whatsapp' | 'email'
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                </select>
              </div>
            </div>

            {formData.messageType === 'email' && (
              <div>
                <label className="block text-sm font-medium mb-2">Assunto</label>
                <Input
                  placeholder="Assunto do email"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Mensagem *</label>
              <Textarea
                placeholder="Digite sua mensagem aqui..."
                value={formData.body}
                onChange={(e) =>
                  setFormData({ ...formData, body: e.target.value })
                }
                rows={5}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Data e Hora *</label>
              <Input
                type="datetime-local"
                value={formData.scheduledFor}
                onChange={(e) =>
                  setFormData({ ...formData, scheduledFor: e.target.value })
                }
                required
              />
            </div>

            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={scheduleMutation.isPending || updateMutation.isPending}
                className="gap-2"
              >
                {scheduleMutation.isPending || updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  editingId ? 'Atualizar' : 'Agendar'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Lista de Mensagens */}
      <div className="space-y-3">
        {messagesLoading ? (
          <Card className="p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            <p className="text-gray-600">Carregando mensagens...</p>
          </Card>
        ) : messages && messages.length > 0 ? (
          messages.map((message) => (
            <Card
              key={message.id}
              className={`p-4 border-l-4 ${getStatusColor(message.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {message.messageType === 'whatsapp' ? (
                      <MessageSquare className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                    <span className="font-medium">
                      {message.messageType === 'whatsapp' ? 'WhatsApp' : 'Email'}
                    </span>
                    <span className="text-sm text-gray-600">
                      Cliente #{message.customerId}
                    </span>
                    {getStatusIcon(message.status)}
                    <span className="text-sm font-medium capitalize">
                      {message.status === 'pending'
                        ? 'Pendente'
                        : message.status === 'sent'
                        ? 'Enviada'
                        : message.status === 'failed'
                        ? 'Falha'
                        : 'Cancelada'}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-2">{message.body}</p>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(message.scheduledFor).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(message.scheduledFor).toLocaleTimeString('pt-BR')}
                    </div>
                    {message.sentAt && (
                      <div className="text-green-600">
                        Enviada em{' '}
                        {new Date(message.sentAt).toLocaleString('pt-BR')}
                      </div>
                    )}
                    {message.errorMessage && (
                      <div className="text-red-600">Erro: {message.errorMessage}</div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  {message.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingId(message.id);
                          setFormData({
                            customerId: message.customerId.toString(),
                            messageType: message.messageType,
                            subject: message.subject || '',
                            body: message.body,
                            scheduledFor: new Date(message.scheduledFor)
                              .toISOString()
                              .slice(0, 16)
                          });
                          setShowForm(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleCancel(message.id)}
                        disabled={cancelMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center">
            <p className="text-gray-600">Nenhuma mensagem agendada</p>
          </Card>
        )}
      </div>

      {/* Aviso */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-800">
          ℹ️ As mensagens agendadas serão enviadas automaticamente quando você estiver logado no sistema.
          Se você fizer logout, as mensagens não serão enviadas até que você faça login novamente.
        </p>
      </Card>
    </div>
  );
}
