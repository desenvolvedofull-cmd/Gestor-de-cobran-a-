import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Plus, Trash2, Edit2, Copy } from "lucide-react";
import { useState } from "react";

/**
 * Página de Templates de Email
 * Gerencia templates de email para campanhas e automações
 */
export default function EmailTemplates() {
  const [templates, setTemplates] = useState([
    {
      id: 1,
      name: "Bem-vindo",
      subject: "Bem-vindo ao nosso serviço!",
      preview: "Obrigado por se cadastrar. Estamos felizes em tê-lo conosco.",
      createdAt: "2025-11-10",
    },
    {
      id: 2,
      name: "Confirmação de Pedido",
      subject: "Seu pedido foi confirmado",
      preview: "Seu pedido #{orderId} foi confirmado e será processado em breve.",
      createdAt: "2025-11-08",
    },
    {
      id: 3,
      name: "Recuperação de Senha",
      subject: "Recupere sua senha",
      preview: "Clique no link abaixo para recuperar sua senha.",
      createdAt: "2025-11-05",
    },
  ]);

  const [newTemplate, setNewTemplate] = useState({
    name: "",
    subject: "",
    preview: "",
  });

  const handleAddTemplate = () => {
    if (newTemplate.name && newTemplate.subject) {
      setTemplates([
        ...templates,
        {
          id: Math.max(...templates.map((t) => t.id), 0) + 1,
          ...newTemplate,
          createdAt: new Date().toISOString().split("T")[0],
        },
      ]);
      setNewTemplate({ name: "", subject: "", preview: "" });
    }
  };

  const handleDeleteTemplate = (id: number) => {
    setTemplates(templates.filter((t) => t.id !== id));
  };

  const handleCopyTemplate = (template: any) => {
    const text = `Nome: ${template.name}\nAssunto: ${template.subject}\nPreview: ${template.preview}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Templates de Email</h1>
        <p className="text-gray-400 mt-1">Crie e gerencie templates de email para suas campanhas</p>
      </div>

      {/* Formulário de Novo Template */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Criar Novo Template
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Template</label>
              <Input
                placeholder="Ex: Bem-vindo"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Assunto do Email</label>
              <Input
                placeholder="Ex: Bem-vindo ao nosso serviço!"
                value={newTemplate.subject}
                onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Preview do Conteúdo</label>
            <textarea
              placeholder="Digite o conteúdo do email aqui..."
              value={newTemplate.preview}
              onChange={(e) => setNewTemplate({ ...newTemplate, preview: e.target.value })}
              className="w-full bg-gray-700 border border-gray-600 text-white placeholder-gray-500 rounded-md p-3 h-24 resize-none"
            />
          </div>

          <Button onClick={handleAddTemplate} className="w-full bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Criar Template
          </Button>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Total de Templates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{templates.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Último Criado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {templates.length > 0 ? templates[templates.length - 1].createdAt : "-"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Templates */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Seus Templates
          </CardTitle>
          <CardDescription className="text-gray-400">
            {templates.length} templates disponíveis
          </CardDescription>
        </CardHeader>
        <CardContent>
          {templates.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Nenhum template criado ainda.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {templates.map((template) => (
                <div key={template.id} className="p-4 bg-gray-700 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-white font-medium">{template.name}</h3>
                      <p className="text-sm text-gray-300 mt-1">
                        <span className="font-medium">Assunto:</span> {template.subject}
                      </p>
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">{template.preview}</p>
                      <p className="text-xs text-gray-500 mt-2">Criado em: {template.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-600 text-gray-300 hover:bg-gray-600"
                        onClick={() => handleCopyTemplate(template)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-600 text-gray-300 hover:bg-gray-600"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-600 text-red-400 hover:bg-red-600"
                        onClick={() => handleDeleteTemplate(template.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
