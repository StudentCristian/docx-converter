"use client"

import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { FileText, Sparkles, Tag } from "lucide-react"
import type { FieldConfig as FieldConfigType } from "@/stores/document-store"
import { cn } from "@/lib/utils"

interface FieldConfigProps {
  field: FieldConfigType
  onOriginalValueChange: (value: string) => void
  onGeneratedValueChange: (value: string) => void
  onToggleType: () => void
  onSetAsFilename: () => void
  disabled?: boolean
}

export function FieldConfig({
  field,
  onOriginalValueChange,
  onGeneratedValueChange,
  onToggleType,
  onSetAsFilename,
  disabled = false,
}: FieldConfigProps) {
  const formatLabel = (id: string) => {
    return id
      .replace(/-/g, " ")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const showGeneratedField = field.isPrompt || field.generatedValue

  return (
    <div
      className={cn(
        "rounded-lg border p-4 space-y-3 transition-all",
        field.isFilenameSource && "ring-2 ring-primary/20 border-primary/50 bg-primary/5",
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Label htmlFor={field.id} className="text-sm font-semibold">
            {formatLabel(field.id)}
          </Label>
          {field.required && (
            <Badge variant="outline" className="text-xs font-normal">
              Required
            </Badge>
          )}
          {field.isFilenameSource && (
            <Badge className="text-xs gap-1 bg-primary/90">
              <Tag className="h-3 w-3" />
              Filename
            </Badge>
          )}
        </div>

        {/* Type Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={cn(
              "text-xs transition-colors",
              !field.isPrompt ? "text-foreground font-medium" : "text-muted-foreground",
            )}
          >
            <FileText className="h-3.5 w-3.5 inline mr-1" />
            Data
          </span>
          <Switch
            checked={field.isPrompt}
            onCheckedChange={onToggleType}
            disabled={disabled}
            aria-label={`Toggle ${field.id} between AI prompt and manual data`}
          />
          <span
            className={cn(
              "text-xs transition-colors",
              field.isPrompt ? "text-foreground font-medium" : "text-muted-foreground",
            )}
          >
            <Sparkles className="h-3.5 w-3.5 inline mr-1" />
            AI
          </span>
        </div>
      </div>

      {/* Campo Original - siempre visible */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">
          {field.isPrompt ? "Prompt Instructions" : "Content"}
        </Label>
        <Textarea
          id={field.id}
          value={field.originalValue}
          onChange={(e) => onOriginalValueChange(e.target.value)}
          placeholder={
            field.isPrompt ? "Describe what content the AI should generate..." : "Enter your content directly..."
          }
          disabled={disabled}
          rows={3}
          className="resize-none text-sm"
        />
      </div>

      {/* Campo Generado - visible si es AI o tiene contenido generado */}
      {showGeneratedField && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Generated Content
            {field.generatedValue && (
              <Badge variant="secondary" className="text-xs ml-2">
                Editable
              </Badge>
            )}
          </Label>
          <Textarea
            value={field.generatedValue}
            onChange={(e) => onGeneratedValueChange(e.target.value)}
            placeholder="AI generated content will appear here... You can edit it after generation."
            disabled={disabled}
            rows={4}
            className={cn(
              "resize-none text-sm",
              field.generatedValue ? "border-blue-200 bg-blue-50/50 dark:bg-blue-950/20" : ""
            )}
          />
        </div>
      )}

      {/* Filename selector */}
      {!field.isFilenameSource && (
        <button
          type="button"
          onClick={onSetAsFilename}
          disabled={disabled}
          className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
        >
          <Tag className="h-3 w-3" />
          Use as document filename
        </button>
      )}
    </div>
  )
}
