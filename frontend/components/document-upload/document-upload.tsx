"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Loader2, FileUp } from "lucide-react"
import { UploadZone } from "./upload-zone"
import { FilePreview } from "./file-preview"
import { useDocumentStore } from "@/stores/document-store"
import { detectPlaceholders } from "@/services/backend-api"

export function DocumentUpload() {
  const {
    file,
    fileName,
    fileSize,
    isUploading,
    uploadProgress,
    uploadError,
    placeholders,
    isDetecting,
    detectError,
    setFile,
    setUploadState,
    setPlaceholders,
    setDetectState,
    initializeFields,
    reset,
  } = useDocumentStore()

  const handleFileSelect = async (selectedFile: File) => {
    // Primero resetear el estado anterior
    reset()
    
    setFile(selectedFile)
    setUploadState({ isUploading: true, uploadProgress: 0, uploadError: null })
    setDetectState({ isDetecting: true, detectError: null })

    try {
      const progressInterval = setInterval(() => {
        setUploadState({
          uploadProgress: Math.min(useDocumentStore.getState().uploadProgress + 10, 90),
        })
      }, 100)

      console.log("Detecting placeholders for:", selectedFile.name)
      const result = await detectPlaceholders(selectedFile)
      console.log("Detection result:", result)

      clearInterval(progressInterval)
      setUploadState({ isUploading: false, uploadProgress: 100 })
      setDetectState({ isDetecting: false })
      setPlaceholders(result.placeholders, result.listPatches)
      
      if (result.placeholders.length > 0) {
        initializeFields(result.placeholders)
        console.log("Fields initialized:", result.placeholders)
      } else {
        console.warn("No placeholders detected in document")
        setDetectState({ 
          isDetecting: false, 
          detectError: "No placeholders found. Make sure your document contains {{placeholder}} format." 
        })
      }
    } catch (error) {
      console.error("Detection error:", error)
      setUploadState({
        isUploading: false,
        uploadError: error instanceof Error ? error.message : "Upload failed",
      })
      setDetectState({
        isDetecting: false,
        detectError: "Failed to detect placeholders",
      })
    }
  }

  const handleRemove = () => {
    reset()
  }

  const isLoading = isUploading || isDetecting
  const hasError = uploadError || detectError
  const hasFile = fileName && fileSize

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <FileUp className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Upload Document</CardTitle>
        </div>
        <CardDescription>Upload a DOCX template with placeholders to get started</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasFile ? (
          <UploadZone onFileSelect={handleFileSelect} disabled={isLoading} />
        ) : (
          <FilePreview
            fileName={fileName}
            fileSize={fileSize}
            placeholderCount={placeholders.length > 0 ? placeholders.length : undefined}
            onRemove={handleRemove}
            disabled={isLoading}
          />
        )}

        {isLoading && (
          <div className="space-y-3 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="font-medium">{isUploading ? "Uploading document..." : "Detecting placeholders..."}</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

        {hasError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{uploadError || detectError}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
