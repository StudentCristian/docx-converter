import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface FieldConfig {
  id: string
  originalValue: string      // Valor/prompt original del usuario
  generatedValue: string     // Contenido generado por IA (editable)
  isPrompt: boolean
  required: boolean
  description?: string
  isFilenameSource?: boolean
}

interface DocumentState {
  // Upload state
  file: File | null
  fileName: string | null
  fileSize: number | null
  isUploading: boolean
  uploadProgress: number
  uploadError: string | null

  // Placeholders state
  placeholders: string[]
  listPatches: string[]
  isDetecting: boolean
  detectError: string | null

  // Form state
  fields: FieldConfig[]
  isGenerating: boolean
  generateError: string | null

  // Actions
  setFile: (file: File | null) => void
  setUploadState: (state: Partial<Pick<DocumentState, "isUploading" | "uploadProgress" | "uploadError">>) => void
  setPlaceholders: (placeholders: string[], listPatches: string[]) => void
  setDetectState: (state: Partial<Pick<DocumentState, "isDetecting" | "detectError">>) => void
  initializeFields: (placeholders: string[]) => void
  updateField: (id: string, updates: Partial<FieldConfig>) => void
  setFieldOriginalValue: (id: string, value: string) => void
  setFieldGeneratedValue: (id: string, value: string) => void
  toggleFieldType: (id: string) => void
  setFilenameSource: (id: string) => void
  getOutputFileName: () => string
  getFieldFinalValue: (id: string) => string
  setGenerateState: (state: Partial<Pick<DocumentState, "isGenerating" | "generateError">>) => void
  setGeneratedContent: (id: string, content: string) => void
  clearFields: () => void
  reset: () => void
}

const initialState = {
  file: null,
  fileName: null,
  fileSize: null,
  isUploading: false,
  uploadProgress: 0,
  uploadError: null,
  placeholders: [],
  listPatches: [],
  isDetecting: false,
  detectError: null,
  fields: [],
  isGenerating: false,
  generateError: null,
}

const sanitizeFilename = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .slice(0, 50)
}

export const useDocumentStore = create<DocumentState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setFile: (file) =>
        set({
          file,
          fileName: file?.name || null,
          fileSize: file?.size || null,
          uploadError: null,
        }),

      setUploadState: (state) => set(state),

      setPlaceholders: (placeholders, listPatches) => {
        console.log("Setting placeholders:", placeholders)
        set({ placeholders, listPatches })
      },

      setDetectState: (state) => set(state),

      initializeFields: (placeholders) => {
        console.log("Initializing fields for placeholders:", placeholders)
        const fields: FieldConfig[] = placeholders.map((placeholder, index) => ({
          id: placeholder,
          originalValue: "",
          generatedValue: "",
          isPrompt: true,
          required: true,
          description: `Content for ${placeholder}`,
          isFilenameSource: index === 0,
        }))
        console.log("Created fields:", fields)
        set({ fields })
      },

      updateField: (id, updates) =>
        set((state) => ({
          fields: state.fields.map((field) => (field.id === id ? { ...field, ...updates } : field)),
        })),

      setFieldOriginalValue: (id: string, value: string) =>
        set((state) => ({
          fields: state.fields.map((field) => 
            field.id === id ? { ...field, originalValue: value } : field
          ),
        })),

      setFieldGeneratedValue: (id: string, value: string) =>
        set((state) => ({
          fields: state.fields.map((field) => 
            field.id === id ? { ...field, generatedValue: value } : field
          ),
        })),

      toggleFieldType: (id) =>
        set((state) => ({
          fields: state.fields.map((field) => (field.id === id ? { ...field, isPrompt: !field.isPrompt } : field)),
        })),

      setFilenameSource: (id) =>
        set((state) => ({
          fields: state.fields.map((field) => ({
            ...field,
            isFilenameSource: field.id === id,
          })),
        })),

      getOutputFileName: () => {
        const state = get()
        const filenameField = state.fields.find((f) => f.isFilenameSource)
        if (filenameField) {
          // Usar generatedValue si existe, sino originalValue
          const value = filenameField.generatedValue || filenameField.originalValue
          if (value.trim()) {
            const sanitized = sanitizeFilename(value)
            return sanitized ? `${sanitized}.docx` : "document.docx"
          }
        }
        return state.fileName?.replace(".docx", "-converted.docx") || "document.docx"
      },

      getFieldFinalValue: (id: string) => {
        const state = get()
        const field = state.fields.find((f) => f.id === id)
        if (!field) return ""
        // Si es prompt, priorizar generatedValue; si es data, usar originalValue
        if (field.isPrompt) {
          return field.generatedValue || field.originalValue
        }
        return field.originalValue
      },

      setGenerateState: (state) => set(state),

      setGeneratedContent: (id, content) =>
        set((state) => ({
          fields: state.fields.map((field) => 
            field.id === id ? { ...field, generatedValue: content } : field
          ),
        })),

      clearFields: () =>
        set((state) => ({
          fields: state.fields.map((field) => ({
            ...field,
            originalValue: "",
            generatedValue: "",
          })),
          generateError: null,
        })),

      reset: () => set(initialState),
    }),
    {
      name: "document-store",
      partialize: (state) => ({
        // Persistir campos y placeholders para mantener consistencia
        fields: state.fields,
        placeholders: state.placeholders,
        listPatches: state.listPatches,
        fileName: state.fileName,
        fileSize: state.fileSize,
      }),
    },
  ),
)
