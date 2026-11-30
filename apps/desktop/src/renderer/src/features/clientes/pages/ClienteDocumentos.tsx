import './Clientes.css'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Download, FileText, Trash2, Upload } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import Alert from '../../../components/ui/Alert'
import Modal from '../../../components/ui/Modal'
import { useToast } from '../../../components/ui/Toast'
import { useAuth } from '../../auth/context'
import { ApiError } from '../../../lib/http'
import {
  deleteDocument,
  documentTypeLabels,
  getDownloadInfo,
  listDocuments,
  uploadDocument,
  type ClientDocument,
  type DocumentType
} from '../api'
import { formatFileSize } from '../validation'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

// tipos/MIME aceitos pelo backend (PDF e DOCX)
const ACCEPTED =
  'application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,.docx'

const typeOptions = (Object.keys(documentTypeLabels) as DocumentType[]).map((value) => ({
  value,
  label: documentTypeLabels[value]
}))

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('pt-BR')
}

function ClienteDocumentos(): React.JSX.Element {
  const navigate = useNavigate()
  const { clientId = '' } = useParams<{ clientId: string }>()
  const location = useLocation()
  const toast = useToast()
  const { user } = useAuth()

  const clientName = (location.state as { clientName?: string } | null)?.clientName

  // secretárias podem anexar/baixar, mas não excluir (regra do backend)
  const canDelete = user?.role === 'ADMIN' || user?.role === 'LAWYER'

  const [documents, setDocuments] = useState<ClientDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [docType, setDocType] = useState<DocumentType>('OTHER')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [toDelete, setToDelete] = useState<ClientDocument | null>(null)
  const [deleting, setDeleting] = useState(false)

  // setState apenas em callbacks assíncronos (evita setState síncrono no effect)
  useEffect(() => {
    let active = true
    listDocuments(clientId)
      .then((data) => {
        if (active) setDocuments(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os documentos.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [clientId])

  function openFilePicker(): void {
    fileInputRef.current?.click()
  }

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0]
    // limpa o input para permitir reenviar o mesmo arquivo depois
    event.target.value = ''
    if (!file) return

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    const isDocx =
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.toLowerCase().endsWith('.docx')

    if (!isPdf && !isDocx) {
      toast.error('Formato não permitido. Envie um arquivo PDF ou DOCX.')
      return
    }

    setUploading(true)
    try {
      const created = await uploadDocument(clientId, docType, file)
      setDocuments((prev) => [created, ...prev])
      toast.success('Documento anexado com sucesso.')
    } catch (err) {
      toast.error(messageFor(err, 'Não foi possível anexar o documento.'))
    } finally {
      setUploading(false)
    }
  }

  async function handleDownload(doc: ClientDocument): Promise<void> {
    try {
      const info = await getDownloadInfo(doc.id)
      // abre a URL assinada; o processo principal encaminha para o navegador,
      // que inicia o download (createSignedUrl foi gerado com download: true)
      window.open(info.downloadUrl, '_blank')
    } catch (err) {
      toast.error(messageFor(err, 'Não foi possível gerar o link de download.'))
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteDocument(toDelete.id)
      setDocuments((prev) => prev.filter((d) => d.id !== toDelete.id))
      toast.success('Documento excluído.')
      setToDelete(null)
    } catch (err) {
      toast.error(messageFor(err, 'Não foi possível excluir o documento.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AppLayout>
      <div className="clientes">
        <header className="clientes__head">
          <div>
            <button type="button" className="clientes__back" onClick={() => navigate('/clientes')}>
              <ArrowLeft size={16} /> Clientes
            </button>
            <h1 className="clientes__title">
              <FileText size={22} /> Documentos
            </h1>
            <p className="clientes__subtitle">
              {clientName ? `Cliente: ${clientName}` : 'Documentos do cliente'} · PDF ou DOCX
            </p>
          </div>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        <section className="clientes__upload">
          <div className="clientes__upload-type">
            <Select
              label="Tipo do documento"
              options={typeOptions}
              value={docType}
              onChange={(value) => setDocType(value as DocumentType)}
            />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED}
            onChange={handleFileSelected}
            hidden
          />
          <Button leftIcon={<Upload size={16} />} onClick={openFilePicker} disabled={uploading}>
            {uploading ? 'Enviando…' : 'Anexar documento'}
          </Button>
        </section>

        {loading ? (
          <p className="clientes__empty">Carregando documentos…</p>
        ) : documents.length === 0 ? (
          <div className="clientes__empty-card">
            <FileText size={28} />
            <p>Nenhum documento anexado a este cliente.</p>
          </div>
        ) : (
          <ul className="clientes__list">
            {documents.map((doc) => (
              <li key={doc.id} className="clientes__item">
                <div className="clientes__item-main">
                  <span className="clientes__file-icon">
                    <FileText size={18} />
                  </span>
                  <div>
                    <strong className="clientes__item-name">{doc.originalName}</strong>
                    <span className="clientes__item-meta">
                      {documentTypeLabels[doc.type] ?? doc.type} · {formatFileSize(doc.size)} ·{' '}
                      {formatDate(doc.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="clientes__item-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<Download size={16} />}
                    onClick={() => handleDownload(doc)}
                  >
                    Baixar
                  </Button>
                  {canDelete && (
                    <Button
                      variant="ghost"
                      leftIcon={<Trash2 size={16} />}
                      onClick={() => setToDelete(doc)}
                    >
                      Excluir
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={toDelete !== null} onClose={() => setToDelete(null)} title="Excluir documento">
        <p className="clientes__modal-text">
          Deseja realmente excluir <strong>{toDelete?.originalName}</strong>? Esta ação não pode ser
          desfeita.
        </p>
        <div className="clientes__actions">
          <Button variant="ghost" onClick={() => setToDelete(null)} disabled={deleting}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={confirmDelete} disabled={deleting}>
            {deleting ? 'Excluindo…' : 'Excluir'}
          </Button>
        </div>
      </Modal>
    </AppLayout>
  )
}

export default ClienteDocumentos
