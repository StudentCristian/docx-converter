"use client"

import { FileText, X, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface FilePreviewProps {
  fileName: string
  fileSize: number
  placeholderCount?: number
  onRemove: () => void
  disabled?: boolean
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function FilePreview({ fileName, fileSize, placeholderCount, onRemove, disabled = false }: FilePreviewProps) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-primary/10">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium truncate max-w-[200px]">{fileName}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatFileSize(fileSize)}</span>
            {placeholderCount !== undefined && (
              <>
                <span>•</span>
                <Badge variant="secondary" className="gap-1 text-xs font-normal">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  {placeholderCount} placeholders
                </Badge>
              </>
            )}
          </div>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        disabled={disabled}
        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Remove file</span>
      </Button>
    </div>
  )
}
