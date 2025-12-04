const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

const MOCK_MODE = false // Set to true for development without backend

export interface DetectPlaceholdersResponse {
  placeholders: string[]
  listPatches: string[]
  fileName?: string
  fileSize?: number
}

export interface GenerateContentRequest {
  prompt: string
  fieldId: string
}

export interface GenerateContentResponse {
  content: string
  fieldId: string
}

// Batch generation interfaces
export interface BatchGenerateField {
  id: string
  originalValue: string
  isPrompt: boolean
}

export interface BatchGenerateRequest {
  fields: BatchGenerateField[]
}

export type BatchGenerateResponse = Record<string, string>

// Estructura de campo para conversión
export interface ConvertFieldData {
  originalValue: string
  generatedValue?: string
  isPrompt: boolean
}

export interface ConvertRequest {
  fields: Record<string, ConvertFieldData>
  template?: File | null
}

const MOCK_PLACEHOLDERS: DetectPlaceholdersResponse = {
  placeholders: ["titulo-documento", "introduccion", "contenido-principal", "conclusion"],
  listPatches: ["lista-items", "referencias"],
}

const MOCK_GENERATED_CONTENT: Record<string, string> = {
  "titulo-documento": "# Informe de Análisis Trimestral\n\nDocumento generado automáticamente",
  introduccion:
    "## Introducción\n\nEste documento presenta un análisis detallado de los resultados obtenidos durante el período evaluado. Se han considerado múltiples factores para ofrecer una visión integral del desempeño.\n\n**Puntos clave:**\n- Análisis de métricas principales\n- Evaluación de tendencias\n- Recomendaciones estratégicas",
  "contenido-principal":
    "## Análisis Principal\n\n### Resultados Obtenidos\n\nLos datos recopilados muestran una tendencia positiva en los indicadores clave:\n\n| Métrica | Valor | Cambio |\n|---------|-------|--------|\n| Ventas | $45,000 | +12% |\n| Usuarios | 1,250 | +8% |\n| Conversión | 3.2% | +0.5% |\n\n### Observaciones\n\n> Los resultados superan las expectativas establecidas para este período.\n\n```\nNota: Datos actualizados al cierre del trimestre.\n```",
  conclusion:
    "## Conclusión\n\nEn base al análisis realizado, se recomienda:\n\n1. **Mantener** la estrategia actual de crecimiento\n2. **Incrementar** inversión en canales de alto rendimiento\n3. **Optimizar** procesos operativos identificados\n\n---\n\n*Documento generado con IA*",
  "lista-items":
    "- Item 1: Descripción del primer elemento\n- Item 2: Descripción del segundo elemento\n- Item 3: Descripción del tercer elemento",
  referencias: "1. Referencia bibliográfica uno\n2. Referencia bibliográfica dos\n3. Referencia bibliográfica tres",
}

function simulateDelay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function detectPlaceholders(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<DetectPlaceholdersResponse> {
  if (MOCK_MODE) {
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 20) {
      await simulateDelay(200)
      onProgress?.(i)
    }
    await simulateDelay(500)
    return MOCK_PLACEHOLDERS
  }

  const formData = new FormData()
  formData.append("template", file)

  console.log("Sending request to:", `${API_BASE_URL}/api/detect-placeholders`)
  console.log("File:", file.name, file.size, file.type)

  try {
    const response = await fetch(`${API_BASE_URL}/api/detect-placeholders`, {
      method: "POST",
      body: formData,
    })

    console.log("Response status:", response.status)

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      console.error("API Error:", error)
      throw new Error(error.message || error.details || "Failed to detect placeholders")
    }

    const result = await response.json()
    console.log("API Response:", result)
    return result
  } catch (error) {
    console.error("Fetch error:", error)
    throw error
  }
}

export async function generateContent(request: GenerateContentRequest): Promise<GenerateContentResponse> {
  if (MOCK_MODE) {
    await simulateDelay(1000 + Math.random() * 1000)
    return {
      content:
        MOCK_GENERATED_CONTENT[request.fieldId] ||
        `## Contenido para ${request.fieldId}\n\nContenido generado basado en: "${request.prompt}"\n\nEste es un **ejemplo de markdown** con:\n- Listas\n- Formato\n- Y más`,
      fieldId: request.fieldId,
    }
  }

  const response = await fetch(`${API_BASE_URL}/api/generate-content`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || "Failed to generate content")
  }

  return response.json()
}

// Batch generate content for multiple AI fields at once
export async function batchGenerateContent(request: BatchGenerateRequest): Promise<BatchGenerateResponse> {
  if (MOCK_MODE) {
    await simulateDelay(1500 + Math.random() * 1000)
    const result: BatchGenerateResponse = {}
    for (const field of request.fields) {
      if (field.isPrompt && field.originalValue) {
        result[field.id] =
          MOCK_GENERATED_CONTENT[field.id] ||
          `## Contenido para ${field.id}\n\nContenido generado basado en: "${field.originalValue}"\n\nEste es un **ejemplo de markdown** con:\n- Listas\n- Formato\n- Y más`
      }
    }
    return result
  }

  const response = await fetch(`${API_BASE_URL}/api/generate-content`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || "Failed to generate content")
  }

  return response.json()
}

export async function convertDocument(request: ConvertRequest): Promise<Blob> {
  if (MOCK_MODE) {
    await simulateDelay(1500)
    const mockContent = "Mock DOCX content - In production this would be a real document"
    return new Blob([mockContent], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })
  }

  // Si hay template, usar FormData para enviar archivo + datos
  if (request.template) {
    const formData = new FormData()
    formData.append("template", request.template)
    
    // Enviar campos como JSON string
    formData.append("fields", JSON.stringify(request.fields))

    const response = await fetch(`${API_BASE_URL}/api/convert-with-template`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || "Failed to convert document")
    }

    return response.blob()
  }

  // Sin template, enviar JSON directamente
  const response = await fetch(`${API_BASE_URL}/api/convert`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields: request.fields }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || "Failed to convert document")
  }

  return response.blob()
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
