import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";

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

export const leadsRouter = router({
  searchWithAI: protectedProcedure
    .input(
      z.object({
        query: z.string().min(1, "Query é obrigatório"),
        state: z.string().optional(),
        filters: z.object({
          hasPhone: z.boolean().optional(),
          hasEmail: z.boolean().optional(),
          hasInstagram: z.boolean().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Construir prompt para IA
        const filterDescription = [];
        if (input.filters?.hasPhone) filterDescription.push("com telefone");
        if (input.filters?.hasEmail) filterDescription.push("com e-mail");
        if (input.filters?.hasInstagram) filterDescription.push("com Instagram");

        const stateFilter = input.state ? ` no estado de ${input.state}` : "";
        const filterText = filterDescription.length > 0 
          ? ` que possuem ${filterDescription.join(" e ")}`
          : "";

        const prompt = `Você é um especialista em busca de leads comerciais. 
        
Baseado na seguinte solicitação: "${input.query}"${stateFilter}${filterText}

Gere uma lista de 100 leads potenciais com as seguintes informações:
- Nome da pessoa/empresa
- Empresa (se aplicável)
- Telefone (com DDD, formato: 11999999999)
- E-mail
- Instagram (sem @)
- Estado (sigla de 2 letras)
- Score de relevância (0 a 1, onde 1 é mais relevante)

Responda em JSON com o seguinte formato:
{
  "leads": [
    {
      "id": "unique-id",
      "name": "Nome",
      "company": "Empresa",
      "email": "email@example.com",
      "phone": "11999999999",
      "instagram": "username",
      "state": "SP",
      "relevanceScore": 0.95
    }
  ]
}

Importante:
- Todos os leads devem ser realistas e relevantes para a busca
- Priorize leads que correspondem aos filtros solicitados
- Inclua dados de contato sempre que possível
- O score de relevância deve refletir o quão bem o lead corresponde à busca`;

        // Chamar LLM
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "Você é um especialista em busca de leads comerciais. Sempre responda em JSON válido.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "leads_search_result",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  leads: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        company: { type: "string" },
                        email: { type: "string" },
                        phone: { type: "string" },
                        instagram: { type: "string" },
                        state: { type: "string" },
                        relevanceScore: { type: "number" },
                      },
                      required: ["id", "name", "state", "relevanceScore"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["leads"],
                additionalProperties: false,
              },
            },
          },
        });

        // Parse response
        const content = response.choices[0].message.content;
        if (typeof content !== "string") {
          throw new Error("Invalid response from LLM");
        }

        const parsedResponse = JSON.parse(content);
        const leads: Lead[] = parsedResponse.leads.map((lead: any, index: number) => ({
          id: lead.id || `lead-${index}`,
          name: lead.name || "Unknown",
          company: lead.company,
          email: lead.email,
          phone: lead.phone,
          instagram: lead.instagram,
          state: lead.state || "Unknown",
          relevanceScore: lead.relevanceScore || 0.5,
        }));

        // Aplicar filtros adicionais
        let filtered = leads;

        if (input.filters?.hasPhone) {
          filtered = filtered.filter((lead) => lead.phone);
        }
        if (input.filters?.hasEmail) {
          filtered = filtered.filter((lead) => lead.email);
        }
        if (input.filters?.hasInstagram) {
          filtered = filtered.filter((lead) => lead.instagram);
        }

        // Ordenar por relevância por padrão
        filtered.sort((a, b) => b.relevanceScore - a.relevanceScore);

        return filtered;
      } catch (error) {
        console.error("Error searching leads with AI:", error);
        throw new Error(
          `Erro ao buscar leads: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),
});
