import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Filter, Mail, Phone, Instagram, MapPin, Heart, Download, Clock } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

type SortOption = "relevance" | "name-asc" | "name-desc" | "number";

interface Lead {
  id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  instagram?: string;
  state: string;
  relevanceScore: number;
}

export default function SearchLeads() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    hasPhone: false,
    hasEmail: false,
    hasInstagram: false,
  });
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Mutations
  const searchLeadsMutation = trpc.leads.searchWithAI.useMutation({
    onSuccess: (data) => {
      setLeads(data);
      toast.success(`${data.length} leads encontrados!`);
    },
    onError: (error) => {
      toast.error("Erro ao buscar leads: " + error.message);
    },
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Digite um termo de busca");
      return;
    }

    setIsLoading(true);
    try {
      await searchLeadsMutation.mutateAsync({
        query: searchQuery,
        state: selectedState,
        filters: {
          hasPhone: filters.hasPhone,
          hasEmail: filters.hasEmail,
          hasInstagram: filters.hasInstagram,
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFavorite = (lead: Lead) => {
    setFavorites((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(lead.id)) {
        newSet.delete(lead.id);
        toast.success("Lead removido dos favoritos!");
      } else {
        newSet.add(lead.id);
        toast.success("Lead adicionado aos favoritos!");
      }
      return newSet;
    });
  };

  const handleExportCSV = () => {
    if (filteredAndSortedLeads.length === 0) {
      toast.error("Nenhum lead para exportar");
      return;
    }

    const headers = ["Nome", "Empresa", "E-mail", "Telefone", "Instagram", "Estado", "Relevância"];
    const rows = filteredAndSortedLeads.map((lead) => [
      lead.name,
      lead.company || "",
      lead.email || "",
      lead.phone || "",
      lead.instagram || "",
      lead.state,
      `${(lead.relevanceScore * 100).toFixed(0)}%`,
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Leads exportados com sucesso!");
  };

  // Filtrar e ordenar leads
  const filteredAndSortedLeads = useMemo(() => {
    let result = [...leads];

    if (filters.hasPhone) {
      result = result.filter((lead) => lead.phone);
    }
    if (filters.hasEmail) {
      result = result.filter((lead) => lead.email);
    }
    if (filters.hasInstagram) {
      result = result.filter((lead) => lead.instagram);
    }

    switch (sortBy) {
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "number":
        result.sort((a, b) => {
          const phoneA = parseInt(a.phone?.replace(/\D/g, "") || "0");
          const phoneB = parseInt(b.phone?.replace(/\D/g, "") || "0");
          return phoneA - phoneB;
        });
        break;
      case "relevance":
      default:
        result.sort((a, b) => b.relevanceScore - a.relevanceScore);
        break;
    }

    return result;
  }, [leads, filters, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Buscar Leads com IA</h1>
            <p className="text-slate-400">
              Encontre empresas e contatos comerciais em segundos usando inteligência artificial
            </p>
          </div>
          {filteredAndSortedLeads.length > 0 && (
            <Button
              onClick={handleExportCSV}
              className="bg-green-600 hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          )}
        </div>

        {/* Search Section */}
        <Card className="bg-slate-800 border-slate-700 p-6 mb-8">
          <div className="space-y-4">
            {/* Search Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Digite o que você procura (ex: 'empresas de tecnologia em São Paulo')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              />
              <Button
                onClick={handleSearch}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Buscar
              </Button>
            </div>

            {/* Filters Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? "Ocultar Filtros" : "Mostrar Filtros"}
            </Button>

            {/* Filters Section */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-700">
                {/* State Filter */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    <MapPin className="w-4 h-4 inline mr-2" />
                    Estado
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 text-white rounded px-3 py-2"
                  >
                    <option value="">Todos os estados</option>
                    {BRAZILIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Contact Type Filters */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Tipo de Contato
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.hasPhone}
                        onChange={(e) =>
                          setFilters({ ...filters, hasPhone: e.target.checked })
                        }
                        className="w-4 h-4"
                      />
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-300">Telefone</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.hasEmail}
                        onChange={(e) =>
                          setFilters({ ...filters, hasEmail: e.target.checked })
                        }
                        className="w-4 h-4"
                      />
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-300">E-mail</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.hasInstagram}
                        onChange={(e) =>
                          setFilters({ ...filters, hasInstagram: e.target.checked })
                        }
                        className="w-4 h-4"
                      />
                      <Instagram className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-300">Instagram</span>
                    </label>
                  </div>
                </div>

                {/* Sort Options */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Ordenar por
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      { value: "relevance" as const, label: "Relevância" },
                      { value: "name-asc" as const, label: "Nome (A-Z)" },
                      { value: "name-desc" as const, label: "Nome (Z-A)" },
                      { value: "number" as const, label: "Número" },
                    ].map((option) => (
                      <Button
                        key={option.value}
                        variant={sortBy === option.value ? "default" : "outline"}
                        onClick={() => setSortBy(option.value)}
                        className={
                          sortBy === option.value
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "border-slate-600 text-slate-300 hover:bg-slate-700"
                        }
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Results Section */}
        {filteredAndSortedLeads.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              Resultados ({filteredAndSortedLeads.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedLeads.map((lead) => (
                <Card
                  key={lead.id}
                  className="bg-slate-800 border-slate-700 p-4 hover:border-blue-500 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Name and Company */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{lead.name}</h3>
                        {lead.company && (
                          <p className="text-sm text-slate-400">{lead.company}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddFavorite(lead)}
                        className={`p-2 rounded transition-colors ${
                          favorites.has(lead.id)
                            ? "bg-red-600 text-white"
                            : "bg-slate-700 text-slate-400 hover:text-red-500"
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={favorites.has(lead.id) ? "currentColor" : "none"} />
                      </button>
                    </div>

                    {/* Relevance Badge */}
                    <div>
                      <Badge className="bg-blue-600">
                        Relevância: {(lead.relevanceScore * 100).toFixed(0)}%
                      </Badge>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-2">
                      {lead.phone && (
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <Phone className="w-4 h-4 text-slate-500" />
                          {lead.phone}
                        </div>
                      )}
                      {lead.email && (
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <Mail className="w-4 h-4 text-slate-500" />
                          {lead.email}
                        </div>
                      )}
                      {lead.instagram && (
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <Instagram className="w-4 h-4 text-slate-500" />
                          @{lead.instagram}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <MapPin className="w-4 h-4 text-slate-500" />
                        {lead.state}
                      </div>
                    </div>

                    {/* WhatsApp Button */}
                    <Button
                      onClick={() => {
                        if (lead.phone) {
                          const message = `Olá ${lead.name}, encontrei seu perfil e gostaria de conversar sobre uma oportunidade.`;
                          const encodedMessage = encodeURIComponent(message);
                          window.open(`https://wa.me/55${lead.phone.replace(/\D/g, "")}?text=${encodedMessage}`, "_blank");
                        } else {
                          toast.error("Este lead não possui telefone");
                        }
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      Contatar via WhatsApp
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {leads.length === 0 && !isLoading && (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <Search className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">Nenhum lead encontrado</h3>
            <p className="text-slate-400">
              Digite um termo de busca e clique em "Buscar" para encontrar leads
            </p>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">Buscando leads...</h3>
            <p className="text-slate-400">
              Isso pode levar alguns segundos enquanto a IA processa sua busca
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
