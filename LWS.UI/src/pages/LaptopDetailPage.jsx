import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cpu,
  HardDrive,
  Laptop as LaptopIcon,
  LayoutDashboard,
  Maximize2,
  MemoryStick,
  Monitor,
  Tv,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getLaptopBySerialNoApi } from '../api/laptopApi'
import { useAuth } from '../context/useAuth'
import { formatPrice, getLaptopImages } from '../utils/formatters'

export default function LaptopDetailPage() {
  const { serialNo } = useParams()
  const { isAdmin } = useAuth()
  const [laptop, setLaptop] = useState(null)
  const [selectedImage, setSelectedImage] = useState('')
  const [imgError, setImgError] = useState(false)
  const [zoomActive, setZoomActive] = useState(false)
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 })
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxZoom, setLightboxZoom] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadLaptop() {
      setLoading(true)
      setError('')
      setImgError(false)
      try {
        const res = await getLaptopBySerialNoApi(serialNo)
        if (cancelled) return
        const data = res?.data || null
        setLaptop(data)
        const imgs = getLaptopImages(data)
        setSelectedImage(imgs[0] || '')
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Laptop not found.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadLaptop()
    return () => {
      cancelled = true
    }
  }, [serialNo])

  const images = useMemo(() => getLaptopImages(laptop), [laptop])
  const currentIndex = Math.max(0, images.indexOf(selectedImage))

  useEffect(() => {
    if (!lightboxOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false)
        setLightboxZoom(1)
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        const nextIdx = (currentIndex + 1) % images.length
        setSelectedImage(images[nextIdx])
        setImgError(false)
        setLightboxZoom(1)
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        const prevIdx = (currentIndex - 1 + images.length) % images.length
        setSelectedImage(images[prevIdx])
        setImgError(false)
        setLightboxZoom(1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxOpen, currentIndex, images])

  if (loading) {
    return (
      <div className="container" style={{ marginTop: 32 }}>
        <div className="state-box">
          <div className="spinner" />
          <p>Loading laptop details...</p>
        </div>
      </div>
    )
  }

  if (error || !laptop) {
    return (
      <div className="container" style={{ marginTop: 32 }}>
        <div className="state-box">
          <AlertCircle size={40} color="#f43f5e" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ margin: '0 0 8px', color: 'var(--text-primary)' }}>
            {error || 'Laptop Not Found'}
          </h2>
          <p style={{ margin: '0 0 20px' }}>
            No laptop exists with serial number <span className="mono">{serialNo}</span>.
          </p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            Back to Catalog
          </Link>
        </div>
      </div>
    )
  }

  const available = laptop.isAvailable !== false

  const handleGalleryPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !selectedImage || imgError) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
    setZoomActive(true)
    setZoomPos({ x, y })
  }

  const handleOpenLightbox = () => {
    if (!selectedImage || imgError) return
    setZoomActive(false)
    setLightboxZoom(1)
    setLightboxOpen(true)
  }

  const handleCloseLightbox = () => {
    setLightboxOpen(false)
    setLightboxZoom(1)
  }

  const handleSelectImage = (imgUrl) => {
    setSelectedImage(imgUrl)
    setImgError(false)
    setLightboxZoom(1)
  }

  return (
    <div className="container" style={{ marginTop: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          Back to Catalog
        </Link>

        {isAdmin && (
          <Link to="/admin" className="btn btn-secondary btn-sm">
            <LayoutDashboard size={15} />
            Manage in Admin Dashboard
          </Link>
        )}
      </div>

      <div className="detail-layout">
        <div className="gallery-card">
          <div
            className={`gallery-main ${selectedImage && !imgError ? 'is-zoomable' : ''} ${zoomActive ? 'is-zooming' : ''}`}
            onPointerMove={handleGalleryPointerMove}
            onPointerLeave={() => setZoomActive(false)}
            onClick={handleOpenLightbox}
            role={selectedImage && !imgError ? 'button' : undefined}
            tabIndex={selectedImage && !imgError ? 0 : undefined}
            aria-label={selectedImage && !imgError ? 'Click to open full-screen zoomable view' : undefined}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && selectedImage && !imgError) {
                e.preventDefault()
                handleOpenLightbox()
              }
            }}
          >
            {selectedImage && !imgError ? (
              <>
                <img
                  src={selectedImage}
                  alt={`${laptop.brand || ''} ${laptop.model || 'Laptop'}`}
                  onError={() => setImgError(true)}
                  style={
                    zoomActive
                      ? {
                          transform: 'scale(2.2)',
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        }
                      : undefined
                  }
                />
                <span className="gallery-zoom-hint" aria-hidden="true">
                  <ZoomIn size={14} />
                  <span className="gallery-zoom-hint-desktop">Hover to zoom · Click to expand</span>
                  <span className="gallery-zoom-hint-mobile">Tap to zoom</span>
                </span>
                <button
                  type="button"
                  className="gallery-expand-btn"
                  aria-label="Open full-screen image zoom"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenLightbox()
                  }}
                >
                  <Maximize2 size={16} />
                </button>
              </>
            ) : (
              <div className="laptop-fallback-img">
                <LaptopIcon size={54} strokeWidth={1.4} />
                <span>No Image Available</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className={`gallery-thumb-btn ${selectedImage === imgUrl ? 'active' : ''}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') {
                      handleSelectImage(imgUrl)
                    }
                  }}
                  onClick={() => handleSelectImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <span className="laptop-brand">{laptop.brand || 'Workstation'}</span>
            <span className={`badge-pill ${available ? 'ok' : 'no'}`}>
              {available ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <h1 className="detail-title">
            {laptop.model || 'Laptop Model'}
          </h1>
          <div className="mono detail-serial">
            Serial No: {laptop.serialNo}
          </div>

          <div className="detail-price-box">
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Price</span>
            <span className="detail-price-value">
              {formatPrice(laptop.price)}
            </span>
          </div>

          <h2 style={{ margin: '24px 0 0', fontSize: '1rem', fontWeight: 700 }}>
            Hardware Specifications
          </h2>

          <div className="specs-grid">
            <div className="spec-box">
              <div className="spec-box-label">
                <Cpu size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                Processor
              </div>
              <div className="spec-box-val">{laptop.processor || '—'}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">
                <MemoryStick size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                RAM
              </div>
              <div className="spec-box-val">{laptop.ram || '—'}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">
                <HardDrive size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                Storage
              </div>
              <div className="spec-box-val">{laptop.storage || '—'}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">
                <Monitor size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                Graphics (GPU)
              </div>
              <div className="spec-box-val">{laptop.gpu || '—'}</div>
            </div>
            <div className="spec-box" style={{ gridColumn: '1 / -1' }}>
              <div className="spec-box-label">
                <Tv size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                Display
              </div>
              <div className="spec-box-val">{laptop.display || '—'}</div>
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && selectedImage && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Image zoom viewer"
          onClick={handleCloseLightbox}
        >
          <div className="lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
            <span className="lightbox-counter">
              {currentIndex + 1} / {images.length}
            </span>
            <div className="lightbox-controls">
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                disabled={lightboxZoom <= 1}
                aria-label="Zoom out"
              >
                <ZoomOut size={18} />
              </button>
              <span className="lightbox-zoom-label">{Math.round(lightboxZoom * 100)}%</span>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => setLightboxZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                disabled={lightboxZoom >= 3}
                aria-label="Zoom in"
              >
                <ZoomIn size={18} />
              </button>
              <button
                type="button"
                className="lightbox-btn lightbox-close-btn"
                onClick={handleCloseLightbox}
                aria-label="Close zoom viewer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
            {images.length > 1 && (
              <button
                type="button"
                className="lightbox-nav lightbox-prev"
                aria-label="Previous image"
                onClick={() => {
                  const prevIdx = (currentIndex - 1 + images.length) % images.length
                  handleSelectImage(images[prevIdx])
                }}
              >
                <ChevronLeft size={24} />
              </button>
            )}

            <div className={`lightbox-scroll-area ${lightboxZoom > 1 ? 'is-zoomed' : ''}`}>
              <img
                src={selectedImage}
                alt={`${laptop.brand || ''} ${laptop.model || 'Laptop'}`}
                className="lightbox-img"
                style={
                  lightboxZoom > 1
                    ? {
                        height: `calc((100dvh - 170px) * ${lightboxZoom})`,
                        width: 'auto',
                        maxWidth: 'none',
                        maxHeight: 'none',
                      }
                    : undefined
                }
                onClick={() => setLightboxZoom((z) => (z > 1 ? 1 : 2))}
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                className="lightbox-nav lightbox-next"
                aria-label="Next image"
                onClick={() => {
                  const nextIdx = (currentIndex + 1) % images.length
                  handleSelectImage(images[nextIdx])
                }}
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="lightbox-thumbs" onClick={(e) => e.stopPropagation()}>
              {images.map((imgUrl, idx) => (
                <button
                  key={`lb-${imgUrl}-${idx}`}
                  type="button"
                  className={`gallery-thumb-btn ${selectedImage === imgUrl ? 'active' : ''}`}
                  onClick={() => handleSelectImage(imgUrl)}
                  aria-label={`Select image ${idx + 1}`}
                >
                  <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
