import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Search, Upload, X, FileIcon, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface FileAttachment {
  name: string;
  size: number;
  type: string;
  data: string; // Base64 encoded
}

interface Template {
  id: string;
  name: string;
  category: "cobranca" | "aviso" | "confirmacao" | "negociacao";
  content: string;
  variables: string[];
  attachments?: FileAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const MOCK_TEMPLATES: Template[] = [
  {
    id: "1",
    name: "Cobrança Profissional - 1ª Notificação",
    category: "cobranca",
    content: `Prezado(a) {{cliente}},

Esperamos que esteja bem. Identificamos um saldo em aberto em sua conta no valor de R$ {{valor}}, com vencimento em {{data}}.

Como parceiro de confiança, queremos manter nossa relação comercial em perfeito funcionamento. A regularização desta pendência é fundamental para:

✓ Manter seu histórico de crédito limpo e sem restrições
✓ Garantir acesso contínuo aos nossos serviços e benefícios
✓ Evitar juros e multas adicionais
✓ Fortalecer a confiança entre nossas empresas

Dispomos de diversas opções de pagamento para sua conveniência:

• Pagamento à vista com desconto de 5%
• Parcelamento em até 3x sem juros
• Negociação de prazos especiais

Por favor, efetue o pagamento no prazo de 5 dias úteis. Caso tenha dúvidas ou necessite de um plano personalizado, nossa equipe está à sua disposição para auxiliar.

Agradecemos sua atenção e confiança em nossos serviços.`,
    variables: ["cliente", "valor", "data"],
    attachments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
  },
  {
    id: "2",
    name: "Cobrança Urgente - 2ª Notificação",
    category: "cobranca",
    content: `Prezado(a) {{cliente}},

Esperamos que esteja bem. Notificamos que a pendência de R$ {{valor}} em sua conta ainda não foi regularizada, com vencimento original em {{data}}.

Compreendemos que situações inesperadas podem ocorrer. No entanto, é importante que resolvamos esta questão com urgência para evitar consequências legais e financeiras mais sérias.

Impactos de não regularizar a pendência:

⚠ Inclusão em registros de inadimplência (SPC/Serasa)
⚠ Restrição de crédito e dificuldades futuras em financiamentos
⚠ Acúmulo de juros e multas conforme legislação vigente
⚠ Possível ação judicial para recuperação do débito
⚠ Danos à reputação comercial da sua empresa

Oferecemos uma última oportunidade de regularização com condições especiais:

• Desconto de 10% para pagamento imediato
• Parcelamento em até 6x com juros reduzidos
• Análise de casos especiais com nossa equipe de cobrança

AÇÃO NECESSÁRIA: Regularize sua pendência nos próximos 3 dias úteis.

Caso não seja possível efetuar o pagamento completo, entre em contato conosco imediatamente para negociar uma solução. Estamos dispostos a trabalhar com você, mas precisamos de um retorno rápido.

Contato direto: [seu telefone/email]

Atenciosamente,
Departamento de Cobrança`,
    variables: ["cliente", "valor", "data"],
    attachments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    name: "Aviso de Vencimento - Preventivo",
    category: "aviso",
    content: `Prezado(a) {{cliente}},

Vimos informar que sua fatura no valor de R$ {{valor}} vencerá em {{data}}.

Para garantir a continuidade de nossos serviços sem interrupções e manter seu cadastro em dia, recomendamos efetuar o pagamento com antecedência.

Benefícios de pagar antes do vencimento:

✓ Evita atrasos e possíveis multas
✓ Mantém seu histórico de pagamentos impecável
✓ Garante acesso ininterrupto aos serviços
✓ Demonstra responsabilidade comercial

Canais de pagamento disponíveis:

• Online: Acesso direto ao portal de pagamentos
• Transferência bancária: Dados disponíveis na fatura
• Débito automático: Configure para não se preocupar mais
• Cartão de crédito: Parcelamento disponível
• Presencialmente: Visite nossas agências

Dúvidas sobre a fatura?

Nossa equipe de atendimento está pronta para esclarecer qualquer dúvida sobre os valores, serviços prestados ou opções de pagamento.

Obrigado por ser um cliente valorizado. Sua pontualidade é fundamental para a qualidade de nossos serviços.`,
    variables: ["cliente", "valor", "data"],
    attachments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
  },
  {
    id: "4",
    name: "Oferta de Negociação - Solução Flexível",
    category: "negociacao",
    content: `Prezado(a) {{cliente}},

Valorizamos profundamente nossa parceria e reconhecemos que às vezes situações financeiras desafiadoras podem surgir. Por isso, estamos aqui para oferecer uma solução flexível e personalizada.

Sua situação atual:

• Débito pendente: R$ {{valor}}
• Data original de vencimento: {{data}}
• Status: Pendente de regularização

Nossa proposta especial de negociação:

OPÇÃO 1 - Parcelamento Estendido
• Até 12 parcelas mensais com juros reduzidos
• Primeira parcela com desconto de 5%
• Sem multa adicional

OPÇÃO 2 - Desconto por Liquidação Rápida
• 15% de desconto para pagamento em 7 dias
• 10% de desconto para pagamento em 15 dias
• 5% de desconto para pagamento em 30 dias

OPÇÃO 3 - Plano Customizado
• Análise individual de sua situação
• Condições negociáveis conforme sua capacidade de pagamento
• Possibilidade de combinar as opções acima

Por que aceitar esta proposta agora?

✓ Evita inclusão em registros de inadimplência
✓ Mantém seu relacionamento comercial conosco
✓ Reduz custos com juros e multas
✓ Oferece previsibilidade financeira
✓ Demonstra boa fé comercial

Próximos passos:

1. Responda este mensagem confirmando interesse
2. Nossa equipe entrará em contato em 24 horas
3. Finalizamos a negociação e você recebe o boleto/contrato
4. Inicia o parcelamento conforme acordado

Não deixe essa oportunidade passar. Estamos genuinamente interessados em encontrar uma solução que funcione para ambos.

Aguardamos seu retorno com urgência.`,
    variables: ["cliente", "valor", "data"],
    attachments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    name: "Confirmação de Recebimento - Agradecimento",
    category: "confirmacao",
    content: `Prezado(a) {{cliente}},

Confirmamos com satisfação o recebimento de seu pagamento no valor de R$ {{valor}}, realizado em {{data}}.

Detalhes da transação:

• Valor recebido: R$ {{valor}}
• Data do pagamento: {{data}}
• Status: PROCESSADO COM SUCESSO
• Seu saldo: EM DIA

Próximas ações:

✓ Seu saldo foi atualizado em nosso sistema
✓ Você receberá um comprovante de pagamento por email
✓ Sua conta está liberada para novos acessos/serviços
✓ Nenhuma ação adicional é necessária

Agradecemos sinceramente:

• Sua pontualidade e responsabilidade
• A confiança depositada em nossos serviços
• A oportunidade de continuar servindo você

Continuaremos à sua disposição:

Nossa equipe está sempre pronta para:
• Responder dúvidas sobre seus serviços
• Oferecer novos produtos e soluções
• Resolver qualquer questão que possa surgir
• Melhorar continuamente nossa qualidade de atendimento

Você é um cliente valorizado!

Seu histórico de pagamentos impecável e relacionamento profissional conosco são muito importantes. Esperamos continuar esta parceria de sucesso por muitos anos.

Caso tenha qualquer dúvida ou necessidade, não hesite em entrar em contato.

Atenciosamente,
Equipe de Atendimento ao Cliente`,
    variables: ["cliente", "valor", "data"],
    attachments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "6",
    name: "Reativação de Cliente Inativo",
    category: "aviso",
    content: `Prezado(a) {{cliente}},

Notamos que você não utiliza nossos serviços há algum tempo. Sentimos sua ausência!

O que você pode estar perdendo:

✓ Novas funcionalidades e melhorias implementadas
✓ Promoções exclusivas para clientes antigos
✓ Serviços premium com preços especiais
✓ Suporte prioritário e dedicado
✓ Benefícios de fidelização

Sua conta ainda está ativa:

• Status: Ativa e pronta para uso
• Saldo anterior: Disponível
• Histórico: Preservado com segurança
• Acesso: Imediato sem necessidade de reativação

Oferecemos uma volta especial:

• 20% de desconto no primeiro mês de reativação
• Consulta gratuita com nosso especialista
• Migração facilitada de dados antigos
• Treinamento personalizado para novas funcionalidades

Reative sua conta em 3 passos simples:

1. Clique no link de reativação
2. Confirme seus dados
3. Comece a usar imediatamente

Dúvidas sobre por que saiu?

Gostaríamos de entender melhor. Se houve algum problema com nossos serviços, estamos dispostos a resolver. Sua opinião é valiosa para nós.

Volte conosco. Temos muito a oferecer!`,
    variables: ["cliente"],
    attachments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>(MOCK_TEMPLATES);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    category: "cobranca" | "aviso" | "confirmacao" | "negociacao";
    content: string;
  }>({
    name: "",
    category: "cobranca",
    content: "",
  });
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);

  // Carregar templates do localStorage ao montar
  useEffect(() => {
    const saved = localStorage.getItem("templates");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const templatesWithDates = parsed.map((t: any) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          updatedAt: new Date(t.updatedAt),
        }));
        setTemplates(templatesWithDates);
      } catch (error) {
        console.error("Erro ao carregar templates:", error);
      }
    }
  }, []);

  // Salvar templates no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem("templates", JSON.stringify(templates));
  }, [templates]);

  const handleAddFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(",")[1] || "";
        const fileAttachment: FileAttachment = {
          name: file.name,
          size: file.size,
          type: file.type,
          data: base64,
        };
        setAttachments((prev) => [...prev, fileAttachment]);
      };
      reader.readAsDataURL(file);
    });

    toast.success(`${files.length} arquivo(s) adicionado(s)`);
  };

  const handleRemoveFile = (index: number) => {
    const newAttachments = attachments.filter((_, i) => i !== index);
    setAttachments(newAttachments);
    toast.success("Arquivo removido");
  };

  const handleDownloadFile = (file: FileAttachment) => {
    const link = document.createElement("a");
    link.href = `data:${file.type};base64,${file.data}`;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${file.name} baixado!`);
  };

  const handleDownloadAll = (files: FileAttachment[]) => {
    files.forEach((file) => {
      setTimeout(() => handleDownloadFile(file), 100);
    });
    toast.success(`${files.length} arquivo(s) baixado(s)!`);
  };

  const handleSave = () => {
    if (!formData.name || !formData.content) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const variables = (formData.content.match(/\{\{(\w+)\}\}/g) || []).map((v) =>
      v.replace(/\{\{|\}\}/g, "")
    );

    if (editingId) {
      setTemplates(
        templates.map((t) =>
          t.id === editingId
            ? {
                ...t,
                name: formData.name,
                category: formData.category,
                content: formData.content,
                variables,
                attachments,
                updatedAt: new Date(),
              }
            : t
        )
      );
      toast.success("Template atualizado!");
    } else {
      const newTemplate: Template = {
        id: Date.now().toString(),
        name: formData.name,
        category: formData.category,
        content: formData.content,
        variables,
        attachments,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setTemplates([...templates, newTemplate]);
      toast.success("Template criado!");
    }

    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", category: "cobranca", content: "" });
    setAttachments([]);
  };

  const handleEdit = (template: Template) => {
    setEditingId(template.id);
    setFormData({
      name: template.name,
      category: template.category,
      content: template.content,
    });
    setAttachments(template.attachments || []);
    setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    setTemplates(templates.filter((t) => t.id !== id));
    toast.success("Template deletado!");
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", category: "cobranca", content: "" });
    setAttachments([]);
  };

  const filteredTemplates = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categoryColors = {
    cobranca: "bg-red-900/50 text-red-300",
    aviso: "bg-yellow-900/50 text-yellow-300",
    confirmacao: "bg-green-900/50 text-green-300",
    negociacao: "bg-blue-900/50 text-blue-300",
  };

  const categoryLabels = {
    cobranca: "Cobrança",
    aviso: "Aviso",
    confirmacao: "Confirmação",
    negociacao: "Negociação",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-white">Templates de Mensagens</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 flex items-center gap-2">
                <Plus className="h-5 w-5" /> Novo Template
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  {editingId ? "Editar Template" : "Novo Template"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <Label className="text-gray-300 font-bold">Nome do Template</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Cobrança Padrão"
                    className="bg-gray-700 border-gray-600 text-white mt-2"
                  />
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Categoria</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value as "cobranca" | "aviso" | "confirmacao" | "negociacao" })}>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      <SelectItem value="cobranca">Cobrança</SelectItem>
                      <SelectItem value="aviso">Aviso</SelectItem>
                      <SelectItem value="confirmacao">Confirmação</SelectItem>
                      <SelectItem value="negociacao">Negociação</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Conteúdo da Mensagem</Label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Use {{variável}} para inserir dados dinâmicos. Ex: {{cliente}}, {{valor}}, {{data}}"
                    className="bg-gray-700 border-gray-600 text-white mt-2 min-h-32"
                  />
                  <p className="text-gray-400 text-sm mt-2">
                    Variáveis detectadas: {formData.content.match(/\{\{(\w+)\}\}/g)?.join(", ") || "Nenhuma"}
                  </p>
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Anexar Arquivos</Label>
                  <div className="mt-2">
                    <label className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Upload className="h-5 w-5" />
                        <span>Clique para adicionar arquivos</span>
                      </div>
                      <input
                        type="file"
                        multiple
                        onChange={handleAddFile}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {attachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-gray-300 font-bold">Arquivos adicionados:</p>
                      {attachments.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-700 p-3 rounded border border-gray-600"
                        >
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-blue-400" />
                            <span className="text-sm text-gray-300">{file.name}</span>
                            <span className="text-xs text-gray-400">({(file.size / 1024).toFixed(2)} KB)</span>
                          </div>
                          <Button
                            onClick={() => handleRemoveFile(index)}
                            className="bg-red-600 hover:bg-red-700 text-white p-1 h-auto"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSave}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3"
                  >
                    Salvar Template
                  </Button>
                  <Button
                    onClick={handleClose}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar templates..."
              className="bg-gray-700 border-gray-600 text-white pl-10"
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="bg-gray-800 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-white">{template.name}</CardTitle>
                    <CardDescription className="text-gray-400">
                      Criado em {template.createdAt.toLocaleDateString("pt-BR")}
                    </CardDescription>
                  </div>
                  <Badge className={categoryColors[template.category]}>
                    {categoryLabels[template.category]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-700 rounded p-4 mb-4 border border-gray-600">
                  <p className="text-gray-300 whitespace-pre-wrap text-sm leading-relaxed">{template.content}</p>
                </div>
                
                {template.variables.length > 0 && (
                  <div className="mb-4 p-3 bg-blue-900/30 rounded border border-blue-700">
                    <p className="text-blue-300 font-semibold text-sm mb-2">Variaveis disponiveis:</p>
                    <div className="flex flex-wrap gap-2">
                      {template.variables.map((v) => (
                        <span key={v} className="bg-blue-700 text-blue-100 px-3 py-1 rounded text-xs font-mono">
                          {'{{'}{v}{'}'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {template.attachments && template.attachments.length > 0 && (
                  <div className="mb-4 p-3 bg-gray-700 rounded border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-gray-300 font-bold text-sm">
                        📎 {template.attachments.length} arquivo(s) anexado(s)
                      </p>
                      <Button
                        onClick={() => handleDownloadAll(template.attachments || [])}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-1 h-auto text-xs"
                      >
                        <Download className="h-3 w-3 mr-1" /> Baixar Tudo
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {template.attachments.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-600 p-2 rounded text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-blue-400" />
                            <span className="text-gray-300">{file.name}</span>
                          </div>
                          <Button
                            onClick={() => handleDownloadFile(file)}
                            className="bg-blue-600 hover:bg-blue-700 text-white p-1 h-auto"
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={() => handleEdit(template)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2"
                  >
                    <Edit2 className="h-4 w-4 mr-2" /> Editar
                  </Button>
                  <Button
                    onClick={() => handleDelete(template.id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2"
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Deletar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
