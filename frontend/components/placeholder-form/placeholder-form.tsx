"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, FileEdit } from "lucide-react"
import { FieldConfig } from "./field-config"
import { FormActions } from "./form-actions"
import { useDocumentStore } from "@/stores/document-store"
import { generateContent, batchGenerateContent, convertDocument, downloadBlob, ConvertFieldData } from "@/services/backend-api"

export function PlaceholderForm() {
  const {
    file,
    fields,
    placeholders,
    isGenerating,
    generateError,
    setFieldOriginalValue,
    setFieldGeneratedValue,
    toggleFieldType,
    setFilenameSource,
    getOutputFileName,
    getFieldFinalValue,
    setGenerateState,
    setGeneratedContent,
    clearFields,
  } = useDocumentStore()

  const [isConverting, setIsConverting] = useState(false)
  const [convertError, setConvertError] = useState<string | null>(null)

  // Verificar si hay campos AI con prompt escrito
  const hasPromptFields = fields.some((f) => f.isPrompt && f.originalValue.trim())
  
  // Verificar si todos los campos requeridos tienen valor final (generado o original)
  const hasAllRequiredFields = fields.filter((f) => f.required).every((f) => {
    if (f.isPrompt) {
      return f.generatedValue.trim() || f.originalValue.trim()
    }
    return f.originalValue.trim()
  })
  
  const outputFileName = getOutputFileName()

  const handleGenerate = async () => {
    const promptFields = fields.filter((f) => f.isPrompt && f.originalValue.trim())
    if (promptFields.length === 0) return

    setGenerateState({ isGenerating: true, generateError: null })

    try {
      // Usar batch generation para múltiples campos a la vez
      const batchFields = promptFields.map((f) => ({
        id: f.id,
        originalValue: f.originalValue,
        isPrompt: f.isPrompt,
      }))

      const generatedContent = await batchGenerateContent({ fields: batchFields })

      // Aplicar contenido generado a cada campo
      for (const [fieldId, content] of Object.entries(generatedContent)) {
        setGeneratedContent(fieldId, content)
      }

      setGenerateState({ isGenerating: false })
    } catch (error) {
      setGenerateState({
        isGenerating: false,
        generateError: error instanceof Error ? error.message : "Generation failed",
      })
    }
  }

  const handleConvert = async () => {
    if (!hasAllRequiredFields) return

    setIsConverting(true)
    setConvertError(null)

    try {
      // Construir estructura de campos con toda la información
      const fieldsData: Record<string, ConvertFieldData> = {}
      fields.forEach((field) => {
        fieldsData[field.id] = {
          originalValue: field.originalValue,
          generatedValue: field.generatedValue || undefined,
          isPrompt: field.isPrompt,
        }
      })

      // Enviar el template original junto con los campos
      const blob = await convertDocument({ 
        fields: fieldsData,
        template: file 
      })
      downloadBlob(blob, outputFileName)
      setIsConverting(false)
    } catch (error) {
      setIsConverting(false)
      setConvertError(error instanceof Error ? error.message : "Conversion failed")
    }
  }

  if (placeholders.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <FileEdit className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Document Form</CardTitle>
        </div>
        <CardDescription>
          Complete the fields below. AI fields show both prompt and generated content (editable).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          {fields.map((field) => (
            <FieldConfig
              key={field.id}
              field={field}
              onOriginalValueChange={(value) => setFieldOriginalValue(field.id, value)}
              onGeneratedValueChange={(value) => setFieldGeneratedValue(field.id, value)}
              onToggleType={() => toggleFieldType(field.id)}
              onSetAsFilename={() => setFilenameSource(field.id)}
              disabled={isGenerating || isConverting}
            />
          ))}
        </div>

        {(generateError || convertError) && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{generateError || convertError}</AlertDescription>
          </Alert>
        )}

        <FormActions
          onGenerate={handleGenerate}
          onConvert={handleConvert}
          onReset={clearFields}
          isGenerating={isGenerating}
          isConverting={isConverting}
          canGenerate={hasPromptFields}
          canConvert={hasAllRequiredFields}
          outputFileName={outputFileName}
        />
      </CardContent>
    </Card>
  )
}
