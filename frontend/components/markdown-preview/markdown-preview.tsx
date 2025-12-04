"use client"

import { useMemo } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, Check, Eye } from "lucide-react"
import { useState } from "react"
import type { FieldConfig } from "@/stores/document-store"

interface MarkdownPreviewProps {
  fields?: FieldConfig[]
  content?: string
  title?: string
}

export function MarkdownPreview({ fields, content, title = "Preview" }: MarkdownPreviewProps) {
  const [copied, setCopied] = useState(false)

  // Combinar contenido de campos si se proporcionan
  const combinedMarkdown = useMemo(() => {
    if (content) return content
    
    if (!fields || fields.length === 0) return ""
    
    return fields
      .filter(field => field.generatedValue || field.originalValue)
      .map(field => {
        // Usar contenido generado si existe, sino el original
        const fieldContent = field.generatedValue || field.originalValue
        return `<!-- ${field.id} -->\n${fieldContent}`
      })
      .join("\n\n---\n\n")
  }, [fields, content])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(combinedMarkdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!combinedMarkdown) return null

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Eye className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 px-2">
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-1 text-green-600" />
              <span className="text-xs">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 mr-1" />
              <span className="text-xs">Copy</span>
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm dark:prose-invert max-w-none rounded-lg border p-4 bg-muted/30">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{combinedMarkdown}</ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  )
}
