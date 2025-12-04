import { Request, Response } from 'express';

// Request para un solo campo
interface SingleFieldRequest {
    prompt: string;
    fieldId: string;
}

// Request para múltiples campos (batch)
interface BatchFieldRequest {
    fields: Array<{
        id: string;
        originalValue: string;
        isPrompt: boolean;
    }>;
}

interface GenerateContentResponse {
    content: string;
    fieldId: string;
}

// Mock de contenido generado para desarrollo
const MOCK_GENERATED_CONTENT: Record<string, string> = {
    "titulo-documento": "# Informe de Análisis Trimestral\n\nDocumento generado automáticamente",
    "introduccion": "## Introducción\n\nEste documento presenta un análisis detallado de los resultados obtenidos durante el período evaluado. Se han considerado múltiples factores para ofrecer una visión integral del desempeño.\n\n**Puntos clave:**\n- Análisis de métricas principales\n- Evaluación de tendencias\n- Recomendaciones estratégicas",
    "contenido-principal": "## Análisis Principal\n\n### Resultados Obtenidos\n\nLos datos recopilados muestran una tendencia positiva en los indicadores clave:\n\n| Métrica | Valor | Cambio |\n|---------|-------|--------|\n| Ventas | $45,000 | +12% |\n| Usuarios | 1,250 | +8% |\n| Conversión | 3.2% | +0.5% |\n\n### Observaciones\n\n> Los resultados superan las expectativas establecidas para este período.",
    "conclusion": "## Conclusión\n\nEn base al análisis realizado, se recomienda:\n\n1. **Mantener** la estrategia actual de crecimiento\n2. **Incrementar** inversión en canales de alto rendimiento\n3. **Optimizar** procesos operativos identificados\n\n---\n\n*Documento generado con IA*",
};

// Simular delay para parecer una llamada real a API de IA
const simulateDelay = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Generar contenido para un campo
const generateFieldContent = async (fieldId: string, prompt: string): Promise<string> => {
    // Simular tiempo de generación (entre 300ms y 800ms)
    await simulateDelay(300 + Math.random() * 500);

    // TODO: Integrar con API real de OpenAI/Anthropic/otro LLM
    // Por ahora usar contenido mock
    return MOCK_GENERATED_CONTENT[fieldId] || 
        `## Contenido para ${fieldId}\n\nContenido generado basado en: "${prompt}"\n\nEste es un **ejemplo de markdown** con:\n- Listas\n- Formato\n- Y más\n\n> Nota: Este contenido es generado automáticamente.`;
};

export default async function handler(req: Request, res: Response) {
    try {
        const body = req.body;

        // Detectar si es una request batch o single
        if (body.fields && Array.isArray(body.fields)) {
            // Batch request: múltiples campos
            const batchRequest = body as BatchFieldRequest;
            
            const aiFields = batchRequest.fields.filter(field => field.isPrompt && field.originalValue);
            
            if (aiFields.length === 0) {
                return res.status(400).json({
                    error: 'No AI fields to generate',
                    message: 'At least one field with isPrompt=true and originalValue is required'
                });
            }

            const generatedContent: Record<string, string> = {};

            for (const field of aiFields) {
                generatedContent[field.id] = await generateFieldContent(field.id, field.originalValue);
            }

            return res.json(generatedContent);
        } else {
            // Single field request (compatibilidad hacia atrás)
            const { prompt, fieldId } = body as SingleFieldRequest;

            if (!prompt || !fieldId) {
                return res.status(400).json({
                    error: 'Missing required fields',
                    message: 'Both prompt and fieldId are required'
                });
            }

            const content = await generateFieldContent(fieldId, prompt);

            const response: GenerateContentResponse = {
                content,
                fieldId
            };

            return res.json(response);
        }

    } catch (error) {
        console.error("Content generation error:", error);
        res.status(500).json({
            error: 'Generation failed',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
}
