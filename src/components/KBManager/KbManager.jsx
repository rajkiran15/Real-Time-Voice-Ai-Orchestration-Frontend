import { useRef, useState } from 'react'
import { Upload, Trash2, FileText, Loader2 } from 'lucide-react'
import { useAgentStore } from '../../store/agentStore'
import { uploadDocument, deleteDocument } from '../../api/client'

const EMPTY = [] 

export function KBManager() {
  const { documents = EMPTY, addDocument, removeDocument } = useAgentStore()
  const fileRef   = useRef(null)                  
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState(null)
  const [deleting, setDeleting]   = useState(null)

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploading(true)
      setError(null)
      const doc = await uploadDocument(file)
      addDocument(doc)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleDelete = async (docId) => {
    try {
      setDeleting(docId)
      await deleteDocument(docId)
      removeDocument(docId)
    } catch {
      setError('Failed to delete document')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="panel flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg text-text">Knowledge Base</h2>
          <p className="text-subtle text-xs font-mono mt-0.5">
            Documents available for RAG during calls
          </p>
        </div>
        <span className="badge badge-blue">{documents.length} docs</span>
      </div>

      {/* Upload button */}
      <div>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={handleUpload}
          className="hidden"
        />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {uploading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Ingesting...</>
            : <><Upload className="w-4 h-4" /> Upload Document</>
          }
        </button>
        <p className="text-subtle text-xs font-mono mt-1.5 text-center">
          Supports .pdf .docx .txt .md — max 20MB
        </p>
      </div>

      {error && (
        <p className="text-red-400 text-xs font-mono bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Document list */}
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
        {documents.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-border rounded-lg">
            <FileText className="w-8 h-8 text-muted mx-auto mb-2" />
            <p className="text-subtle text-xs font-mono">No documents uploaded yet</p>
            <p className="text-muted text-xs font-mono mt-1">
              Upload a document to enable RAG
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.doc_id}
              className="flex items-center justify-between px-4 py-3 rounded-lg border border-border bg-surface hover:border-muted transition-colors duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-accent2 shrink-0" />
                <div className="min-w-0">
                  <p className="text-text text-sm font-mono truncate">{doc.filename}</p>
                  <p className="text-subtle text-xs font-mono">
                    {doc.chunk_count} chunks · {new Date(doc.uploaded_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(doc.doc_id)}
                disabled={deleting === doc.doc_id}
                className="shrink-0 ml-3 p-1.5 rounded-md hover:bg-red-500/10 hover:text-red-400 text-subtle transition-colors duration-200"
              >
                {deleting === doc.doc_id
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : <Trash2 className="w-3.5 h-3.5" />
                }
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}