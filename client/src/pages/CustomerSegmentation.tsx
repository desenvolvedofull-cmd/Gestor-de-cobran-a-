import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, Plus, Edit2, Trash2, Filter, Download, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Segment {
  id: number;
  name: string;
  description?: string;
  customerCount: number;
  isActive: boolean;
  createdAt: Date;
  rules?: string;
}

export default function CustomerSegmentation() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedSegments, setSelectedSegments] = useState<number[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rules: JSON.stringify({
      status: [],
      minDebt: 0,
      maxDebt: Infinity,
      tags: [],
      createdAfter: null,
    }, null, 2),
  });

  const { data: segments = [], refetch } = trpc.notifications.getSegments.useQuery();
  const createMutation = trpc.notifications.createSegment.useMutation();
  const updateMutation = trpc.notifications.updateSegment.useMutation();
  const deleteMutation = trpc.notifications.deleteSegment.useMutation();
  const exportMutation = trpc.notifications.exportSegmentMembers.useMutation();
  const applyAutomationMutation = trpc.notifications.applyAutomationToSegments.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          name: formData.name,
          description: formData.description,
          rules: formData.rules,
        });
        toast.success("Segmento atualizado com sucesso!");
      } else {
        await createMutation.mutateAsync({
          name: formData.name,
          description: formData.description,
          rules: formData.rules,
        });
        toast.success("Segmento criado com sucesso!");
      }
      
      setIsOpen(false);
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        rules: JSON.stringify({
          status: [],
          minDebt: 0,
          maxDebt: Infinity,
          tags: [],
          createdAfter: null,
        }, null, 2),
      });
      refetch();
    } catch (error) {
      toast.error("Erro ao salvar segmento");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Tem certeza que deseja deletar este segmento?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("Segmento deletado com sucesso!");
        refetch();
      } catch (error) {
        toast.error("Erro ao deletar segmento");
      }
    }
  };

  const handleEdit = (segment: Segment) => {
    setEditingId(segment.id);
    setFormData({
      name: segment.name,
      description: segment.description || "",
      rules: segment.rules || "{}",
    });
    setIsOpen(true);
  };

  const handleSelectSegment = (id: number) => {
    setSelectedSegments((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedSegments.length === segments.length) {
      setSelectedSegments([]);
    } else {
      setSelectedSegments(segments.map((s) => s.id));
    }
  };

  const handleExportSelected = async () => {
    if (selectedSegments.length === 0) {
      toast.error("Selecione pelo menos um segmento");
      return;
    }

    try {
      const result = await exportMutation.mutateAsync({
        segmentIds: selectedSegments,
      });
      
      const csv = result.data.map((row: any) => Object.values(row).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `segmentos-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      
      toast.success("Arquivo exportado com sucesso!");
      setSelectedSegments([]);
    } catch (error) {
      toast.error("Erro ao exportar segmentos");
    }
  };

  const handleApplyAutomation = async () => {
    if (selectedSegments.length === 0) {
      toast.error("Selecione pelo menos um segmento");
      return;
    }

    try {
      await applyAutomationMutation.mutateAsync({
        segmentIds: selectedSegments,
        automationId: 1,
      });
      
      toast.success("Automacao aplicada aos segmentos selecionados!");
      setSelectedSegments([]);
    } catch (error) {
      toast.error("Erro ao aplicar automacao");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Segmentacao de Clientes</h1>
          <p className="text-gray-400 mt-2">Crie grupos de clientes com regras customizadas para aplicar automacoes</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Novo Segmento
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-800 border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-white">
                {editingId ? "Editar Segmento" : "Criar Novo Segmento"}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Defina as regras para agrupar clientes automaticamente
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-gray-300">Nome do Segmento</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Clientes de Alto Valor"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-gray-300">Descricao</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descricao do segmento..."
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="rules" className="text-gray-300">Regras (JSON)</Label>
                <Textarea
                  id="rules"
                  value={formData.rules}
                  onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                  placeholder='{"status": ["pendente"], "minDebt": 1000}'
                  className="bg-gray-700 border-gray-600 text-white font-mono text-sm"
                  rows={8}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Defina as regras em formato JSON: status, minDebt, maxDebt, tags, createdAfter
                </p>
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsOpen(false);
                    setEditingId(null);
                  }}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  {editingId ? "Atualizar" : "Criar"} Segmento
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bulk Actions Bar */}
      {selectedSegments.length > 0 && (
        <Card className="bg-blue-900 border-blue-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-white font-semibold">
                {selectedSegments.length} segmento(s) selecionado(s)
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={handleExportSelected}
                  variant="outline"
                  className="border-blue-600 text-blue-300 hover:bg-blue-800"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
                <Button
                  onClick={handleApplyAutomation}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Aplicar Automacao
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {segments.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Filter className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Nenhum segmento criado ainda</p>
                <p className="text-sm text-gray-500 mt-2">Crie seu primeiro segmento para comear a organizar seus clientes</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Select All Checkbox */}
            <div className="flex items-center gap-2 p-3 bg-gray-800 rounded-lg border border-gray-700">
              <Checkbox
                checked={selectedSegments.length === segments.length && segments.length > 0}
                onCheckedChange={handleSelectAll}
                className="h-5 w-5"
              />
              <span className="text-gray-300 text-sm">Selecionar todos ({segments.length})</span>
            </div>

            {/* Segments List */}
            {segments.map((segment) => (
              <Card key={segment.id} className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <Checkbox
                        checked={selectedSegments.includes(segment.id)}
                        onCheckedChange={() => handleSelectSegment(segment.id)}
                        className="h-5 w-5 mt-1"
                      />
                      <div>
                        <CardTitle className="text-white flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-400" />
                          {segment.name}
                        </CardTitle>
                        {segment.description && (
                          <CardDescription className="text-gray-400 mt-2">
                            {segment.description}
                          </CardDescription>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={segment.isActive ? "default" : "secondary"} className="bg-green-600">
                        {segment.isActive ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-400">Total de Clientes</p>
                      <p className="text-2xl font-bold text-white">{segment.customerCount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Criado em</p>
                      <p className="text-sm text-white">
                        {new Date(segment.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-700 rounded p-3 mb-4">
                    <p className="text-xs text-gray-400 mb-2">Regras:</p>
                    <pre className="text-xs text-gray-300 overflow-auto max-h-32">
                      {segment.rules}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(segment)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(segment.id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Deletar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
