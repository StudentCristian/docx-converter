"use client"

import { Button } from "@/components/ui/button"
import { Sparkles, Download, Loader2, RotateCcw, FileText } from "lucide-react"

interface FormActionsProps {
  onGenerate: () => void
  onConvert: () => void
  onReset: () => void
  isGenerating: boolean
  isConverting: boolean
  canGenerate: boolean
  canConvert: boolean
  outputFileName?: string
}

export function FormActions({
  onGenerate,
  onConvert,
  onReset,
  isGenerating,
  isConverting,
  canGenerate,
  canConvert,
  outputFileName,
}: FormActionsProps) {
  return (
    <div className="space-y-4 pt-4 border-t">
      {/* Output filename preview */}
      {outputFileName && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
          <FileText className="h-4 w-4" />
          <span>Output:</span>
          <span className="font-medium text-foreground">{outputFileName}</span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <Button
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating || isConverting}
          className="flex-1 sm:flex-none"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate with AI
            </>
          )}
        </Button>

        <Button
          variant="outline"
          onClick={onConvert}
          disabled={!canConvert || isGenerating || isConverting}
          className="flex-1 sm:flex-none bg-transparent"
          size="lg"
        >
          {isConverting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Converting...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Download DOCX
            </>
          )}
        </Button>

        <Button
          variant="ghost"
          onClick={onReset}
          disabled={isGenerating || isConverting}
          className="sm:ml-auto"
          size="lg"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </div>
    </div>
  )
}
