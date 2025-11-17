import { useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Olá! 👋 Como posso ajudá-lo? Digite sua dúvida ou clique em uma das opções abaixo.",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const quickOptions = [
    { label: "Dúvida sobre cobranças", value: "cobranças" },
    { label: "Problema técnico", value: "técnico" },
    { label: "Falar com suporte", value: "suporte" },
  ];

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate bot response
    setTimeout(() => {
      let botResponse = "";

      if (messageText.toLowerCase().includes("cobranças")) {
        botResponse =
          "Para dúvidas sobre cobranças, visite nossa página de FAQ ou fale com nosso suporte via WhatsApp: +55 21 99848-4383";
      } else if (messageText.toLowerCase().includes("técnico")) {
        botResponse =
          "Desculpe pelos problemas técnicos! Por favor, descreva o erro que está ocorrendo para que possamos ajudá-lo.";
      } else if (messageText.toLowerCase().includes("suporte")) {
        botResponse =
          "Clique no botão 'Suporte WhatsApp' no menu lateral para falar diretamente com nosso time de suporte!";
      } else {
        botResponse =
          "Obrigado pela sua mensagem! Nossa equipe de suporte responderá em breve. Para urgências, clique em 'Falar com suporte'.";
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 500);
  };

  const handleQuickOption = (option: string) => {
    handleSendMessage(option);
  };

  return (
    <div className="fixed bottom-24 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-96 bg-gray-800 border border-gray-700 rounded-lg shadow-lg flex flex-col h-96">
          {/* Header */}
          <div className="bg-blue-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold">Suporte ao Cliente</h3>
              <p className="text-xs text-blue-100">Responderemos em breve</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-blue-700 p-1 rounded transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-gray-700 text-gray-100 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-700 text-gray-100 px-3 py-2 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Options */}
          {messages.length === 1 && !isLoading && (
            <div className="px-4 py-2 space-y-2 border-t border-gray-700">
              {quickOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleQuickOption(option.value)}
                  className="w-full text-left text-xs bg-gray-700 hover:bg-gray-600 text-gray-100 px-2 py-2 rounded transition-colors"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-700 p-3 flex gap-2">
            <Input
              type="text"
              placeholder="Digite sua mensagem..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 text-sm"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white p-2 rounded transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold shadow-lg transition-all hover:scale-110 ${
          isOpen
            ? "bg-gray-700 hover:bg-gray-600"
            : "bg-blue-600 hover:bg-blue-700 animate-pulse"
        }`}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
