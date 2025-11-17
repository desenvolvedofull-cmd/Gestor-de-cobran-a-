import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Phone, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";

interface Conversation {
  id: string;
  cliente: string;
  telefone: string;
  ultimaMensagem: string;
  dataUltimaMensagem: Date;
  naoLidas: number;
  status: "ativo" | "inativo";
}

interface Message {
  id: string;
  remetente: "cliente" | "usuario";
  conteudo: string;
  data: Date;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "1",
    cliente: "João Silva",
    telefone: "(11) 98765-4321",
    ultimaMensagem: "Vou pagar amanhã",
    dataUltimaMensagem: new Date(Date.now() - 1000 * 60 * 30),
    naoLidas: 2,
    status: "ativo",
  },
  {
    id: "2",
    cliente: "Maria Santos",
    telefone: "(21) 99876-5432",
    ultimaMensagem: "Obrigada pela mensagem",
    dataUltimaMensagem: new Date(Date.now() - 1000 * 60 * 60 * 2),
    naoLidas: 0,
    status: "ativo",
  },
  {
    id: "3",
    cliente: "Pedro Costa",
    telefone: "(31) 98765-4321",
    ultimaMensagem: "Já enviei o comprovante",
    dataUltimaMensagem: new Date(Date.now() - 1000 * 60 * 60 * 24),
    naoLidas: 0,
    status: "inativo",
  },
];

const MOCK_MESSAGES: Message[] = [
  {
    id: "1",
    remetente: "usuario",
    conteudo: "Olá João, você possui uma dívida de R$ 1.500,00 vencida.",
    data: new Date(Date.now() - 1000 * 60 * 60),
  },
  {
    id: "2",
    remetente: "cliente",
    conteudo: "Oi, sim, eu sei. Vou pagar amanhã.",
    data: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: "3",
    remetente: "usuario",
    conteudo: "Tudo bem, aguardamos o pagamento.",
    data: new Date(Date.now() - 1000 * 60 * 20),
  },
  {
    id: "4",
    remetente: "cliente",
    conteudo: "Pode deixar, já está agendado.",
    data: new Date(Date.now() - 1000 * 60 * 10),
  },
];

export default function Chat() {
  const [selectedConversation, setSelectedConversation] = useState<string>("1");
  const [messageInput, setMessageInput] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);

  const currentConversation = conversations.find((c) => c.id === selectedConversation);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    toast.success("Mensagem enviada!");
    setMessageInput("");
  };

  const timeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "agora";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m atrás`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h atrás`;
    return `${Math.floor(seconds / 86400)}d atrás`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Chat</h1>
        <p className="text-gray-400 mt-2">Converse com seus clientes via WhatsApp</p>
      </div>

      {/* Chat Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <Card className="bg-gray-800 border-gray-700 lg:col-span-1 overflow-hidden flex flex-col">
          <CardHeader className="border-b border-gray-700">
            <CardTitle className="text-white">Conversas</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <div className="space-y-1">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full text-left p-3 transition-colors border-l-4 ${
                    selectedConversation === conv.id
                      ? "bg-gray-700 border-blue-500"
                      : "border-transparent hover:bg-gray-700"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{conv.cliente}</p>
                      <p className="text-xs text-gray-500 truncate">{conv.ultimaMensagem}</p>
                    </div>
                    {conv.naoLidas > 0 && (
                      <Badge className="bg-blue-600 text-white ml-2">{conv.naoLidas}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{timeAgo(conv.dataUltimaMensagem)}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        {currentConversation && (
          <Card className="bg-gray-800 border-gray-700 lg:col-span-2 overflow-hidden flex flex-col">
            {/* Chat Header */}
            <CardHeader className="border-b border-gray-700">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-white">{currentConversation.cliente}</CardTitle>
                  <CardDescription className="text-gray-400 mt-1 flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    {currentConversation.telefone}
                  </CardDescription>
                </div>
                <Badge
                  className={
                    currentConversation.status === "ativo"
                      ? "bg-green-900/30 text-green-400 border-green-700"
                      : "bg-gray-700 text-gray-400"
                  }
                >
                  {currentConversation.status === "ativo" ? "Ativo" : "Inativo"}
                </Badge>
              </div>
            </CardHeader>

            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {MOCK_MESSAGES.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.remetente === "usuario" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      msg.remetente === "usuario"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-100"
                    }`}
                  >
                    <p className="text-sm">{msg.conteudo}</p>
                    <p className="text-xs opacity-70 mt-1">{msg.data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                </div>
              ))}
            </CardContent>

            {/* Message Input */}
            <div className="border-t border-gray-700 p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Digite sua mensagem..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  className="bg-gray-700 border-gray-600 text-white"
                />
                <Button
                  onClick={handleSendMessage}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
