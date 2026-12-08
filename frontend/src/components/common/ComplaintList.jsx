import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  Image as ImageIcon,
  MessageSquare,
  RefreshCw,
  Store,
  Trash2,
  X,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
  Mail,
  User,
  FileText,
  Pencil,
  Reply,
  Send,
  MessageCircle,
  Heart,
  Search,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import { getImageUrl } from '../../utils/imageUrl'

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !busy && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-rose-400/20 bg-[#121f34] p-6 shadow-2xl"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/15 text-rose-400">
          <Trash2 size={21} />
        </div>
        <h3 className="mt-4 text-lg font-extrabold text-white">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">{message}</p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-rose-400 disabled:opacity-60"
          >
            {busy ? (
              <RefreshCw size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function ComplaintCommentItem({ comment, onRefresh, onRequestDelete }) {
  const [replyText, setReplyText] = useState('')
  const [showReply, setShowReply] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(comment.body || '')
  const [busy, setBusy] = useState(false)

  async function handleReply(event) {
    event.preventDefault()
    if (!replyText.trim()) return

    try {
      setBusy(true)

      await api.post(`/complaints/${comment.complaint_id}/comments`, {
        body: replyText.trim(),
        parent_comment_id: comment.id,
      })

      setReplyText('')
      setShowReply(false)
      await onRefresh()
      toast.success('Reply added.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add reply.')
    } finally {
      setBusy(false)
    }
  }

  async function handleEdit(event) {
    event.preventDefault()
    if (!editText.trim()) return

    try {
      setBusy(true)

      await api.put(`/complaints/comments/${comment.id}`, {
        body: editText.trim(),
      })

      setEditing(false)
      await onRefresh()
      toast.success('Comment updated.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update comment.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-white/[0.06] bg-slate-900/75 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-200">
            {comment.user_name || 'User'}
            {comment.is_edited ? (
              <span className="ml-2 font-normal text-slate-500">(edited)</span>
            ) : null}
          </p>

          <span className="text-[11px] text-slate-500">
            {comment.created_at
              ? new Date(comment.created_at).toLocaleString()
              : ''}
          </span>
        </div>

        {editing ? (
          <form onSubmit={handleEdit} className="mt-2 space-y-2">
            <textarea
              value={editText}
              onChange={(event) => setEditText(event.target.value)}
              maxLength={5000}
              rows={2}
              className="w-full rounded-lg border border-white/10 bg-[#0d1727] p-2.5 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400/50"
            />

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || !editText.trim()}
                className="rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-teal-400 disabled:opacity-50"
              >
                Save
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditing(false)
                  setEditText(comment.body || '')
                }}
                className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
            {comment.body}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowReply((value) => !value)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-teal-300"
          >
            <Reply size={13} />
            Reply
          </button>

          {comment.is_mine && comment.status !== 'removed' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditing(true)
                  setEditText(comment.body || '')
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-teal-300"
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onRequestDelete(comment.id)}
                disabled={busy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-rose-400 disabled:opacity-50"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </>
          )}
        </div>

        {showReply && (
          <form onSubmit={handleReply} className="mt-3 flex gap-2">
            <input
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              maxLength={5000}
              placeholder="Write a reply..."
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0d1727] px-3 py-2 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400/50"
            />

            <button
              type="submit"
              disabled={busy || !replyText.trim()}
              className="rounded-lg bg-teal-500 px-3 text-white transition hover:bg-teal-400 disabled:opacity-50"
              aria-label="Send reply"
            >
              <Send size={15} />
            </button>
          </form>
        )}
      </div>

      {comment.replies?.length > 0 && (
        <div className="ml-4 space-y-3 border-l-2 border-teal-400/20 pl-3 sm:ml-6">
          {comment.replies.map((reply) => (
            <ComplaintCommentItem
              key={reply.id}
              comment={reply}
              onRefresh={onRefresh}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ComplaintCard({
  complaint,
  adminMode,
  onRequestDelete,
  enableInteractions = false,
}) {
  const isAnonymous = Number(complaint.is_anonymous) === 1

  const navigate = useNavigate()
  const { user } = useAuth()

  const [selectedImage, setSelectedImage] = useState(null)
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(Number(complaint.like_count) || 0)

  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [showComments, setShowComments] = useState(false)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState(null)
  const [deletingComment, setDeletingComment] = useState(false)

  useEffect(() => {
    if (!selectedImage) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedImage(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedImage])

  const loadComments = useCallback(async () => {
    try {
      setCommentsLoading(true)
      const response = await api.get(`/complaints/${complaint.id}/comments`)
      setComments(response.data.comments || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load comments.')
    } finally {
      setCommentsLoading(false)
    }
  }, [complaint.id])

  useEffect(() => {
    if (!enableInteractions || !user) return
    let active = true

    api
      .get(`/complaints/${complaint.id}/reaction`)
      .then((response) => {
        if (!active) return
        setIsLiked(Boolean(response.data.is_liked))
        setLikeCount(Number(response.data.like_count) || 0)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [complaint.id, enableInteractions, user])

  async function handleLike() {
    if (!user) {
      navigate('/login')
      return
    }

    try {
      const response = await api.post(`/complaints/${complaint.id}/reaction`)
      setIsLiked(Boolean(response.data.is_liked))
      setLikeCount(Number(response.data.like_count) || 0)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update reaction.')
    }
  }

  async function handleAddComment(event) {
    event.preventDefault()

    if (!user) {
      navigate('/login')
      return
    }

    if (!commentText.trim()) return

    try {
      setSubmittingComment(true)

      await api.post(`/complaints/${complaint.id}/comments`, {
        body: commentText.trim(),
        parent_comment_id: null,
      })

      setCommentText('')
      await loadComments()
      toast.success('Comment added.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment.')
    } finally {
      setSubmittingComment(false)
    }
  }

  async function confirmDeleteComment() {
    if (!commentToDelete) return
    try {
      setDeletingComment(true)
      await api.delete(`/complaints/comments/${commentToDelete}`)
      setCommentToDelete(null)
      await loadComments()
      toast.success('Comment deleted.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment.')
    } finally {
      setDeletingComment(false)
    }
  }

  async function handleToggleComments() {
    if (!user) {
      navigate('/login')
      return
    }

    if (showComments) {
      setShowComments(false)
      return
    }

    setShowComments(true)
    await loadComments()
  }

  function countComments(items) {
    return items.reduce(
      (total, item) => total + 1 + countComments(item.replies || []),
      0
    )
  }

  const allAttachments = complaint.attachments || []
  const imageAttachments = allAttachments.filter((attachment) =>
    attachment.mime_type?.startsWith('image/')
  )
  const documentAttachments = allAttachments.filter(
    (attachment) => !attachment.mime_type?.startsWith('image/')
  )
  const imageCount = imageAttachments.length

  return (
    <article className="group overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#132035] to-[#101a2c] shadow-xl shadow-black/15 transition duration-300 hover:border-teal-400/30 hover:shadow-2xl hover:shadow-teal-950/20">
      <div className="flex items-start justify-between gap-3 p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-teal-400/20 bg-gradient-to-br from-teal-400/20 to-cyan-500/10 text-lg font-black text-teal-300">
            {(complaint.complainant_name || 'U').charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-extrabold text-slate-100">
              {complaint.complainant_name || 'Anonymous Student'}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 font-medium text-teal-300/90">
                <Store size={12} />
                {complaint.shop_name || 'Unknown Shop'}
              </span>

              <span className="text-slate-600">•</span>

              <span>{formatDate(complaint.created_at)}</span>
            </div>
          </div>
        </div>

        {adminMode && (
          <button
            type="button"
            onClick={() => onRequestDelete(complaint.id)}
            title="Delete complaint"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/10 p-2.5 text-rose-400 transition hover:border-rose-400/40 hover:bg-rose-400/20"
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>

      <div className="px-5 pb-5 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-teal-400/25 bg-teal-400/10 px-3 py-1 text-xs font-bold text-teal-300">
            {complaint.category_name || 'General Complaint'}
          </span>

          {complaint.food_item_name && (
            <span className="rounded-lg border border-white/[0.08] bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-300">
              {complaint.food_item_name}
            </span>
          )}

          {isAnonymous && (
            <span className="rounded-lg border border-violet-400/25 bg-violet-400/10 px-3 py-1 text-xs font-bold text-violet-300">
              Anonymous
            </span>
          )}
        </div>

        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200/90">
          {complaint.description}
        </p>
      </div>

      {(imageCount > 0 || documentAttachments.length > 0) && (
        <div className="space-y-4 border-t border-white/[0.06] bg-[#0b1525] p-4 sm:p-5">
          {imageCount > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <ImageIcon size={15} className="text-cyan-400" />
                Photo Evidence ({imageCount})
              </div>

              <div className="grid grid-cols-2 gap-2.5 overflow-hidden sm:gap-3">
                {imageAttachments.slice(0, 4).map((attachment, index) => {
                  const fileUrl = getImageUrl(attachment.url)
                  const remainingImages = imageCount - 4

                  return (
                    <button
                      key={attachment.id}
                      type="button"
                      onClick={() => setSelectedImage(fileUrl)}
                      className={`group/image relative overflow-hidden rounded-xl border border-white/[0.08] bg-slate-900 ${
                        imageCount === 1 ? 'col-span-2' : ''
                      }`}
                    >
                      <img
                        src={fileUrl}
                        alt={attachment.original_filename || 'Complaint evidence'}
                        loading="lazy"
                        className={`w-full bg-slate-900 object-contain transition duration-300 group-hover/image:scale-[1.02] ${
                          imageCount === 1
                            ? 'max-h-[460px] min-h-52'
                            : 'h-44 sm:h-56'
                        }`}
                      />

                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover/image:bg-black/35 group-hover/image:opacity-100">
                        <Eye size={24} className="text-white drop-shadow" />
                      </div>

                      {index === 3 && remainingImages > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                          <span className="text-3xl font-black text-white">
                            +{remainingImages}
                          </span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {documentAttachments.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <FileText size={15} className="text-violet-400" />
                Document Attachments ({documentAttachments.length})
              </div>

              <div className="flex flex-wrap gap-2.5">
                {documentAttachments.map((doc) => (
                  <a
                    key={doc.id}
                    href={getImageUrl(doc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-xl border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-bold text-violet-200 transition hover:border-violet-400/40 hover:bg-violet-400/20"
                  >
                    <FileText size={14} />
                    <span className="max-w-48 truncate">
                      {doc.original_filename || 'Document'}
                    </span>
                    <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {adminMode && (
        <div className="mx-5 mb-5 rounded-2xl border border-teal-400/15 bg-teal-400/[0.06] p-4 sm:mx-6">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={17} className="text-teal-400" />
            <p className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
              Administrator Information
            </p>
          </div>

          <div className="space-y-2">
            <p className="flex items-start gap-2 text-sm text-slate-300">
              <User size={15} className="mt-0.5 shrink-0 text-teal-400" />
              <span>
                <strong className="text-slate-100">Submitted by:</strong>{' '}
                {complaint.complainant_name || 'Unknown'}
              </span>
            </p>

            {complaint.complainant_email && (
              <p className="flex items-start gap-2 break-all text-sm text-slate-300">
                <Mail size={15} className="mt-0.5 shrink-0 text-teal-400" />
                <span>
                  <strong className="text-slate-100">Email:</strong>{' '}
                  {complaint.complainant_email}
                </span>
              </p>
            )}
          </div>

          {isAnonymous && (
            <p className="mt-3 rounded-xl border border-violet-400/15 bg-violet-400/[0.06] p-3 text-xs leading-5 text-violet-300">
              Submitted anonymously. Identity is visible to administrators only.
            </p>
          )}
        </div>
      )}

      {complaint.admin_note && (
        <div className="mx-5 mb-5 rounded-2xl border border-blue-400/20 bg-blue-400/[0.08] p-4 sm:mx-6">
          <p className="text-xs font-extrabold uppercase tracking-wider text-blue-300">
            Admin Note
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-blue-100">
            {complaint.admin_note}
          </p>
        </div>
      )}

      {enableInteractions && (
        <div className="border-t border-white/[0.06] px-5 py-4 sm:px-6">
          <div className="flex w-full items-center justify-between gap-5">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                isLiked
                  ? 'bg-rose-500/15 text-rose-400'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-rose-400'
              }`}
            >
              <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
              Support
              <span>{likeCount}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleComments}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.04] hover:text-teal-300"
            >
              <MessageCircle size={17} />
              Discussion
              {showComments ? <span>({countComments(comments)})</span> : null}
            </button>
          </div>

          {showComments && (
            <div className="mt-4 space-y-4">
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  maxLength={5000}
                  placeholder="Write a comment..."
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400/50"
                />

                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-teal-500 px-4 text-white transition hover:bg-teal-400 disabled:opacity-50"
                  aria-label="Send comment"
                >
                  <Send size={17} />
                </button>
              </form>

              {commentsLoading ? (
                <p className="py-4 text-center text-sm text-slate-500">
                  Loading comments...
                </p>
              ) : comments.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-500">
                  No comments yet. Be the first to share your thoughts.
                </p>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <ComplaintCommentItem
                      key={comment.id}
                      comment={comment}
                      onRefresh={loadComments}
                      onRequestDelete={(commentId) =>
                        setCommentToDelete(commentId)
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-3.5 sm:px-6">
        <p className="text-xs font-semibold text-slate-500">
          Complaint #{complaint.id}
        </p>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Calendar size={13} />
          {formatDate(complaint.created_at)}
        </span>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060d18]/95 p-4 backdrop-blur-md"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Complaint evidence preview"
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 rounded-xl border border-white/20 bg-white/10 p-2.5 text-white transition hover:bg-white/20"
          >
            <X size={24} />
          </button>

          <img
            src={selectedImage}
            alt="Complaint evidence preview"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(commentToDelete)}
        title="Delete this comment?"
        message="This comment will be removed from the discussion."
        busy={deletingComment}
        onConfirm={confirmDeleteComment}
        onCancel={() => setCommentToDelete(null)}
      />
    </article>
  )
}

export default function ComplaintList({
  endpoint,
  title,
  subtitle,
  adminMode = false,
  showHeader = true,
}) {
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [complaintToDelete, setComplaintToDelete] = useState(null)
  const [deletingComplaint, setDeletingComplaint] = useState(false)

  const fetchList = useCallback(async () => {
    try {
      setError('')
      const response = await api.get(endpoint, { params: { page } })
      setComplaints(response.data.complaints || [])
      setPagination(
        response.data.pagination || {
          page,
          total: 0,
          totalPages: 1,
        }
      )
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to load complaints.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }, [endpoint, page])

  useEffect(() => {
    let active = true
    const init = async () => {
      if (active) await fetchList()
    }
    init()
    return () => {
      active = false
    }
  }, [fetchList])

  const handleManualRefresh = () => {
    setLoading(true)
    fetchList()
  }

  async function confirmDeleteComplaint() {
    if (!complaintToDelete) return

    try {
      setDeletingComplaint(true)
      await api.delete(`/complaints/${complaintToDelete}`)
      toast.success('Complaint deleted successfully.')
      setComplaintToDelete(null)

      if (complaints.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        setLoading(true)
        await fetchList()
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete complaint.'
      )
    } finally {
      setDeletingComplaint(false)
    }
  }

  const categories = useMemo(() => {
    const names = new Set(
      complaints.map((c) => c.category_name).filter(Boolean)
    )
    return ['All', ...Array.from(names)]
  }, [complaints])

  const filteredComplaints = useMemo(() => {
    const q = search.trim().toLowerCase()
    return complaints.filter((item) => {
      const matchesCategory =
        categoryFilter === 'All' || item.category_name === categoryFilter
      if (!matchesCategory) return false

      if (!q) return true
      return (
        item.shop_name?.toLowerCase().includes(q) ||
        item.category_name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.complainant_name?.toLowerCase().includes(q) ||
        String(item.id).includes(q)
      )
    })
  }, [complaints, search, categoryFilter])

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      {showHeader && (
        <section className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-br from-[#17283d] via-[#101d30] to-[#102b32] px-6 py-8 text-white shadow-2xl shadow-black/20 sm:px-9 sm:py-10">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="absolute right-10 top-10 hidden opacity-[0.07] sm:block">
            <ShieldCheck size={150} />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-bold tracking-[0.16em] text-teal-300">
                <Sparkles size={14} />
                CAMPUSBITE SUPPORT
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {title}
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
                {subtitle}
              </p>

              {!loading && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white">
                  <MessageSquare size={16} className="text-teal-300" />
                  {pagination.total} Total Complaints
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/15 px-5 py-3 text-sm font-bold text-teal-200 transition hover:-translate-y-0.5 hover:bg-teal-400/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
            <div>
              <p className="text-xs text-slate-400">Current Page</p>
              <p className="mt-1 text-xl font-black">{page}</p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Total Pages</p>
              <p className="mt-1 text-xl font-black">
                {pagination.totalPages || 1}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111c2e]/95 p-4 shadow-lg shadow-black/15">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaints by shop, category, description or #id..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#0b1525] py-2.5 pl-10 pr-9 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-300"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span className="rounded-xl border border-white/[0.08] bg-[#0b1525] px-3 py-2 text-xs font-bold text-slate-300">
              {pagination.total} total
            </span>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-400/10 px-3.5 py-2 text-xs font-bold text-teal-200 transition hover:bg-teal-400/20 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = categoryFilter === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-xl border px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'border-teal-400/40 bg-teal-400/15 text-teal-200'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-3xl border border-white/[0.08] bg-[#111c2e] p-6"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-slate-700/60" />
                <div className="flex-1">
                  <div className="h-4 w-40 rounded bg-slate-700/60" />
                  <div className="mt-3 h-3 w-56 rounded bg-slate-700/40" />
                </div>
              </div>
              <div className="mt-7 h-4 w-32 rounded bg-slate-700/60" />
              <div className="mt-4 h-3 w-full rounded bg-slate-700/40" />
              <div className="mt-3 h-3 w-4/5 rounded bg-slate-700/40" />
              <div className="mt-7 h-32 rounded-2xl bg-slate-700/40" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-rose-400/20 bg-[#111c2e] px-6 py-12 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-400">
            <AlertCircle size={30} />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-slate-100">
            Unable to load complaints
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            {error}
          </p>
          <button
            type="button"
            onClick={handleManualRefresh}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-teal-400/20 bg-teal-400/15 px-5 py-2.5 text-sm font-bold text-teal-200 transition hover:bg-teal-400/25"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-[#111c2e] px-6 py-16 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
            <FileText size={30} />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-slate-100">
            No complaints found
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
            There are no complaints to display right now.
          </p>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-[#111c2e] px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-300">
            <SlidersHorizontal size={24} />
          </div>
          <h3 className="mt-4 text-lg font-bold text-white">
            No matching complaints on this page
          </h3>
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setCategoryFilter('All')
            }}
            className="mt-4 text-xs font-bold text-teal-300 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredComplaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              adminMode={adminMode}
              onRequestDelete={(id) => setComplaintToDelete(id)}
              enableInteractions={
                (endpoint === '/complaints' ||
                  endpoint === '/complaints/my-complaints') &&
                !adminMode
              }
            />
          ))}
        </div>
      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#111c2e] p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm font-medium text-slate-400">
            Page <span className="font-extrabold text-slate-100">{page}</span>{' '}
            of{' '}
            <span className="font-extrabold text-slate-100">
              {pagination.totalPages}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setLoading(true)
                setPage((current) => current - 1)
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => {
                setLoading(true)
                setPage((current) => current + 1)
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-teal-400/20 bg-teal-400/15 px-4 py-2.5 text-sm font-bold text-teal-200 transition hover:bg-teal-400/25 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(complaintToDelete)}
        title={`Delete complaint #${complaintToDelete}?`}
        message="This will permanently delete this complaint and its attachments. This action cannot be undone."
        confirmLabel="Delete Complaint"
        busy={deletingComplaint}
        onConfirm={confirmDeleteComplaint}
        onCancel={() => setComplaintToDelete(null)}
      />
    </div>
  )
}
