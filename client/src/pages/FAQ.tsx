import { useState } from "react";
import { ChevronDown, Search, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  // Cobranças
  {
    id: "1",
    category: "Cobranças",
    question: "Como criar uma nova cobrança?",
    answer:
      "Para criar uma nova cobrança, clique no botão 'Nova Cobrança' na página de Cobranças. Preencha os dados do cliente, descrição, valor e data de vencimento. Clique em 'Salvar' para registrar a cobrança.",
  },
  {
    id: "2",
    category: "Cobranças",
    question: "Como enviar SMS para cobranças?",
    answer:
      "Na página de Cobranças, clique no botão verde 'Enviar SMS Agora' para abrir o WhatsApp Web com a mensagem pré-preenchida. Você também pode agendar mensagens usando o botão 'Agendar Mensagem'.",
  },
  {
    id: "3",
    category: "Cobranças",
    question: "Como editar uma cobrança?",
    answer:
      "Clique no botão azul 'Editar' na cobrança que deseja modificar. Altere os dados necessários e clique em 'Salvar' para confirmar as mudanças.",
  },
  {
    id: "4",
    category: "Cobranças",
    question: "Como deletar uma cobrança?",
    answer:
      "Clique no botão vermelho 'Deletar' na cobrança que deseja remover. Confirme a exclusão quando solicitado. Esta ação não pode ser desfeita.",
  },

  // Clientes
  {
    id: "5",
    category: "Clientes",
    question: "Como adicionar um novo cliente?",
    answer:
      "Acesse a página 'Clientes' e clique em 'Novo Cliente'. Preencha o nome, email, telefone WhatsApp e outros dados. Clique em 'Salvar' para registrar o cliente.",
  },
  {
    id: "6",
    category: "Clientes",
    question: "Como atualizar dados de um cliente?",
    answer:
      "Na página de Clientes, clique no cliente que deseja editar. Modifique os dados necessários e clique em 'Salvar' para atualizar.",
  },
  {
    id: "7",
    category: "Clientes",
    question: "Por que não consigo enviar SMS para um cliente?",
    answer:
      "Certifique-se de que o cliente tem um número de telefone WhatsApp registrado. Acesse a página de Clientes, edite o cliente e adicione o número no formato (11) 98765-4321.",
  },

  // Templates
  {
    id: "8",
    category: "Templates",
    question: "Como criar um template de mensagem?",
    answer:
      "Acesse 'Templates SMS' no menu lateral. Clique em 'Novo Template' e preencha o nome, tipo de template, conteúdo e variáveis dinâmicas. O limite é de 160 caracteres.",
  },
  {
    id: "9",
    category: "Templates",
    question: "Quais são os tipos de templates disponíveis?",
    answer:
      "Existem 5 tipos: Primeira Notificação, Segunda Notificação, Aviso de Vencimento, Confirmação de Pagamento e Personalizado. Cada tipo tem um propósito específico.",
  },
  {
    id: "10",
    category: "Templates",
    question: "Como usar variáveis dinâmicas nos templates?",
    answer:
      "Use {{cliente}}, {{valor}}, {{data}} para inserir dados dinâmicos. Exemplo: 'Olá {{cliente}}, sua dívida de R$ {{valor}} vence em {{data}}'.",
  },

  // Agendamentos
  {
    id: "11",
    category: "Agendamentos",
    question: "Como agendar uma mensagem?",
    answer:
      "Na página de Cobranças, clique em 'Agendar Mensagem'. Selecione a data e hora, escolha o tipo de mensagem e escreva o conteúdo. Clique em 'Agendar' para confirmar.",
  },
  {
    id: "12",
    category: "Agendamentos",
    question: "Posso cancelar um agendamento?",
    answer:
      "Sim, acesse a página 'Agendamentos', encontre a mensagem agendada e clique em 'Cancelar'. A ação é imediata.",
  },

  // Automações
  {
    id: "13",
    category: "Automações",
    question: "Como criar uma automação?",
    answer:
      "Acesse 'Automações' no menu. Clique em 'Nova Automação' e configure o gatilho (evento que inicia), a ação (o que fazer) e a frequência. Salve para ativar.",
  },
  {
    id: "14",
    category: "Automações",
    question: "Quais eventos posso usar como gatilho?",
    answer:
      "Você pode usar: Cobrança criada, Cobrança vencida, Pagamento recebido, Cliente adicionado, e outros eventos do sistema.",
  },

  // Configurações
  {
    id: "15",
    category: "Configurações",
    question: "Como configurar minhas credenciais do Twilio?",
    answer:
      "Acesse 'Config. SMS' no menu. Insira seu Account SID, Auth Token e número de telefone do Twilio. Clique em 'Salvar' para confirmar.",
  },
  {
    id: "16",
    category: "Configurações",
    question: "Como alterar minha senha?",
    answer:
      "Clique no seu perfil no canto inferior esquerdo. Selecione 'Configurações' e procure pela opção 'Alterar Senha'. Insira a senha atual e a nova senha.",
  },
];

const CATEGORIES = [
  "Todos",
  "Cobranças",
  "Clientes",
  "Templates",
  "Agendamentos",
  "Automações",
  "Configurações",
];

export default function FAQ() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredFAQ = FAQ_DATA.filter((item) => {
    const matchesCategory =
      selectedCategory === "Todos" || item.category === selectedCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Centro de Ajuda
        </h1>
        <p className="text-gray-400">
          Encontre respostas para suas dúvidas sobre o Gestor de Cobranças
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
        <Input
          type="text"
          placeholder="Pesquise por palavras-chave..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500"
        />
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === category
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* FAQ Items */}
      <div className="space-y-3">
        {filteredFAQ.length > 0 ? (
          filteredFAQ.map((item) => (
            <Card
              key={item.id}
              className="bg-gray-800 border-gray-700 cursor-pointer hover:border-gray-600 transition-colors"
              onClick={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-blue-400 bg-blue-900 px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </div>
                    <CardTitle className="text-white text-lg">
                      {item.question}
                    </CardTitle>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-gray-400 transition-transform ${
                      expandedId === item.id ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </CardHeader>

              {expandedId === item.id && (
                <CardContent className="pt-0">
                  <p className="text-gray-300 leading-relaxed">
                    {item.answer}
                  </p>
                </CardContent>
              )}
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">
              Nenhuma pergunta encontrada para sua busca.
            </p>
            <Button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("Todos");
              }}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Limpar filtros
            </Button>
          </div>
        )}
      </div>

      {/* Contact Support */}
      <Card className="bg-blue-900 border-blue-700 mt-12">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold mb-1">
                Não encontrou o que procurava?
              </h3>
              <p className="text-blue-200 text-sm">
                Entre em contato com nosso time de suporte via WhatsApp
              </p>
            </div>
            <a
              href="https://wa.me/5521998484383?text=Olá%2C%20preciso%20de%20suporte"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Suporte WhatsApp
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
