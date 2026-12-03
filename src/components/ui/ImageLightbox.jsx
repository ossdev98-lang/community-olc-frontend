import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import './ImageLightbox.css';

export default function ImageLightbox({ images, initialIndex = 0, altPrefix = 'Image', onClose }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);
  const imageRef = useRef(null);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const historyEntryRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeViewer = useCallback(() => {
    const historyEntryId = historyEntryRef.current;
    if (historyEntryId && window.history.state?.__olcImageLightboxId === historyEntryId) {
      window.history.back();
      return;
    }

    onCloseRef.current();
  }, []);

  const applyView = useCallback((nextZoom, nextPan) => {
    const boundedZoom = Math.min(4, Math.max(1, nextZoom));
    const stage = stageRef.current?.getBoundingClientRect();
    const image = imageRef.current;
    let boundedPan = nextPan;

    if (stage?.width && stage.height && image?.naturalWidth && image.naturalHeight) {
      const fitScale = Math.min(stage.width / image.naturalWidth, stage.height / image.naturalHeight);
      const maxX = Math.max(0, (image.naturalWidth * fitScale * boundedZoom - stage.width) / 2);
      const maxY = Math.max(0, (image.naturalHeight * fitScale * boundedZoom - stage.height) / 2);
      boundedPan = {
        x: Math.min(maxX, Math.max(-maxX, nextPan.x)),
        y: Math.min(maxY, Math.max(-maxY, nextPan.y)),
      };
    }

    zoomRef.current = boundedZoom;
    panRef.current = boundedPan;
    setZoom(boundedZoom);
    setPan(boundedPan);
  }, []);

  const changeImage = useCallback((index) => {
    setActiveIndex((index + images.length) % images.length);
    applyView(1, { x: 0, y: 0 });
  }, [applyView, images.length]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeViewer();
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
  }, [activeIndex, changeImage, closeViewer, images.length]);

  useEffect(() => {
    if (!historyEntryRef.current) {
      const historyEntryId = `image-lightbox-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const currentState = window.history.state;
      const preservedState = currentState && typeof currentState === 'object' ? currentState : {};
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

      window.history.pushState(
        { ...preservedState, __olcImageLightboxId: historyEntryId },
        '',
        currentUrl,
      );
      historyEntryRef.current = historyEntryId;
    }

    const historyEntryId = historyEntryRef.current;
    const handlePopState = () => {
      if (window.history.state?.__olcImageLightboxId !== historyEntryId) {
        historyEntryRef.current = null;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const adjustZoom = (amount) => {
    applyView(zoomRef.current + amount, panRef.current);
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const pointers = pointersRef.current;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size > 1) {
      const points = [...pointers.values()];
      const midpoint = {
        x: (points[0].x + points[1].x) / 2,
        y: (points[0].y + points[1].y) / 2,
      };
      gestureRef.current = {
        mode: 'pinch',
        distance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
        midpoint,
        zoom: zoomRef.current,
        pan: panRef.current,
      };
      return;
    }

    gestureRef.current = {
      mode: zoomRef.current > 1 ? 'pan' : 'swipe',
      x: event.clientX,
      y: event.clientY,
      pan: panRef.current,
      zoom: zoomRef.current,
    };
  };

  const handlePointerMove = (event) => {
    const pointers = pointersRef.current;
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    const gesture = gestureRef.current;
    if (pointers.size > 1 && gesture?.mode === 'pinch') {
      const points = [...pointers.values()];
      const midpoint = {
        x: (points[0].x + points[1].x) / 2,
        y: (points[0].y + points[1].y) / 2,
      };
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      const scale = gesture.distance ? distance / gesture.distance : 1;
      applyView(gesture.zoom * scale, {
        x: gesture.pan.x + midpoint.x - gesture.midpoint.x,
        y: gesture.pan.y + midpoint.y - gesture.midpoint.y,
      });
      return;
    }

    if (pointers.size === 1 && gesture?.mode === 'pan') {
      applyView(gesture.zoom, {
        x: gesture.pan.x + event.clientX - gesture.x,
        y: gesture.pan.y + event.clientY - gesture.y,
      });
    }
  };

  const finishPointer = (event, allowSwipe) => {
    const pointers = pointersRef.current;
    const point = pointers.get(event.pointerId);
    const gesture = gestureRef.current;
    pointers.delete(event.pointerId);

    if (allowSwipe && point && gesture?.mode === 'swipe' && images.length > 1) {
      const deltaX = point.x - gesture.x;
      const deltaY = point.y - gesture.y;
      if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
        changeImage(activeIndex + (deltaX < 0 ? 1 : -1));
      }
    }

    if (pointers.size === 1) {
      const remainingPoint = [...pointers.values()][0];
      gestureRef.current = {
        mode: zoomRef.current > 1 ? 'pan' : 'swipe',
        x: remainingPoint.x,
        y: remainingPoint.y,
        pan: panRef.current,
        zoom: zoomRef.current,
      };
    } else {
      gestureRef.current = null;
    }
  };

  return (
    <div
      className="image-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${altPrefix} viewer`}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) closeViewer();
      }}
    >
      <div className="image-lightbox-toolbar">
        <span className="image-lightbox-count">
          {activeIndex + 1} / {images.length}
        </span>
        <div className="image-lightbox-controls">
          <button type="button" aria-label="Zoom out" title="Zoom out" className="image-lightbox-button" onClick={() => adjustZoom(-0.25)} disabled={zoom <= 1}>
            <Minus size={18} />
          </button>
          <span className="image-lightbox-zoom-level">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Zoom in" title="Zoom in" className="image-lightbox-button" onClick={() => adjustZoom(0.25)} disabled={zoom >= 4}>
            <Plus size={18} />
          </button>
          <button type="button" aria-label="Close image viewer" title="Close" className="image-lightbox-button" onClick={closeViewer}>
            <X size={20} />
          </button>
        </div>
      </div>

      <div
        className="image-lightbox-stage"
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishPointer(event, true)}
        onPointerCancel={(event) => finishPointer(event, false)}
        onWheel={(event) => {
          event.preventDefault();
          adjustZoom(event.deltaY < 0 ? 0.2 : -0.2);
        }}
        onDoubleClick={() => applyView(zoomRef.current === 1 ? 2 : 1, { x: 0, y: 0 })}
      >
        {images.length > 1 && (
          <button
            type="button"
            aria-label="Previous image"
            className="image-lightbox-navigation is-previous"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => changeImage(activeIndex - 1)}
          >
            <ChevronLeft size={22} />
          </button>
        )}
        <img
          ref={imageRef}
          src={images[activeIndex]}
          alt={`${altPrefix} ${activeIndex + 1}`}
          draggable="false"
          className="image-lightbox-image"
          style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` }}
        />
        {images.length > 1 && (
          <button
            type="button"
            aria-label="Next image"
            className="image-lightbox-navigation is-next"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => changeImage(activeIndex + 1)}
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
