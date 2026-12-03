import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';

const buttonStyle = {
  width: 42,
  height: 42,
  display: 'grid',
  placeItems: 'center',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: 12,
  background: 'rgba(255,255,255,0.12)',
  color: '#fff',
  cursor: 'pointer',
};

export default function ImageLightbox({ images, initialIndex = 0, altPrefix = 'Image', onClose }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

  const changeImage = useCallback((index) => {
    setActiveIndex((index + images.length) % images.length);
    setZoom(1);
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && images.length > 1) changeImage(activeIndex - 1);
      if (event.key === 'ArrowRight' && images.length > 1) changeImage(activeIndex + 1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, changeImage, images.length, onClose]);

  const adjustZoom = (amount) => {
    setZoom((current) => Math.min(4, Math.max(0.5, Number((current + amount).toFixed(2)))));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${altPrefix} viewer`}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
      onWheel={(event) => {
        event.preventDefault();
        adjustZoom(event.deltaY < 0 ? 0.15 : -0.15);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 20,
        background: 'rgba(7, 17, 31, 0.96)',
        color: '#fff',
      }}
    >
      <div style={{ width: 'min(100%, 1100px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
          {activeIndex + 1} / {images.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" aria-label="Zoom out" title="Zoom out" style={buttonStyle} onClick={() => adjustZoom(-0.25)}>
            <Minus size={18} />
          </button>
          <span style={{ minWidth: 48, textAlign: 'center', fontSize: 12 }}>{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Zoom in" title="Zoom in" style={buttonStyle} onClick={() => adjustZoom(0.25)}>
            <Plus size={18} />
          </button>
          <button type="button" aria-label="Close image viewer" title="Close" style={buttonStyle} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
      </div>

      <div style={{ width: 'min(100%, 1100px)', minHeight: 0, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'auto' }}>
        {images.length > 1 && (
          <button type="button" aria-label="Previous image" style={buttonStyle} onClick={() => changeImage(activeIndex - 1)}>
            <ChevronLeft size={22} />
          </button>
        )}
        <div style={{ flex: 1, minWidth: 0, height: '100%', display: 'grid', placeItems: 'center', overflow: 'auto' }}>
          <img
            src={images[activeIndex]}
            alt={`${altPrefix} ${activeIndex + 1}`}
            onDoubleClick={() => setZoom((current) => current === 1 ? 2 : 1)}
            style={{
              display: 'block',
              maxWidth: '100%',
              maxHeight: '80vh',
              objectFit: 'contain',
              transform: `scale(${zoom})`,
              transition: 'transform 120ms ease',
              cursor: zoom === 1 ? 'zoom-in' : 'zoom-out',
            }}
          />
        </div>
        {images.length > 1 && (
          <button type="button" aria-label="Next image" style={buttonStyle} onClick={() => changeImage(activeIndex + 1)}>
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
