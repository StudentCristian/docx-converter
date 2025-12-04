"use client"

import { DocumentUpload } from "@/components/document-upload/document-upload"
import { PlaceholderForm } from "@/components/placeholder-form/placeholder-form"
import { MarkdownPreview } from "@/components/markdown-preview/markdown-preview"
import { useDocumentStore } from "@/stores/document-store"
import { FileText } from "lucide-react"

export default function HomePage() {
  const { placeholders, fields } = useDocumentStore()

  // Verificar si hay contenido para mostrar preview (generado o original)
  const hasPreviewContent = fields.some(f => f.generatedValue || f.originalValue)

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container max-w-3xl mx-auto py-10 px-4 space-y-8">
        {/* Header */}
        <div className="space-y-2 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Document Converter</h1>
          </div>
          <p className="text-muted-foreground">
            Upload DOCX templates, configure placeholders, and generate documents with AI
          </p>
        </div>

        {/* Upload Section */}
        <DocumentUpload />

        {/* Dynamic Form */}
        {placeholders.length > 0 && <PlaceholderForm />}

        {/* Preview Section - tiempo real basado en fields */}
        {hasPreviewContent && (
          <MarkdownPreview 
            fields={fields} 
            title="Preview" 
          />
        )}
      </div>
    </main>
  )
}
