import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Crop,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Check,
  X,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'react-toastify';
import './index.scss';

const ASPECT_OPTIONS = [
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:5', label: '4:5 Portrait', ratio: 4 / 5 },
  { id: '16:9', label: '16:9 Wide', ratio: 16 / 9 },
  { id: 'free', label: 'Original', ratio: null },
];

const CROP_VIEWPORT_SIZE = 320;

export default function ImageCropModal({
  open,
  imageSrc,
  fileName = 'cropped-image.jpg',
  maxSizeMB = 20,
  onClose,
  onApply,
}) {
  const [aspectId, setAspectId] = useState('1:1');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [imgMeta, setImgMeta] = useState({ width: 0, height: 0, loaded: false, error: false });
  const [applying, setApplying] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const imgRef = useRef(null);

  useEffect(() => {
    if (!open || !imageSrc) return;
    setAspectId('1:1');
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setImgMeta({ width: 0, height: 0, loaded: false, error: false });

    const img = new Image();
    if (!imageSrc.startsWith('blob:') && !imageSrc.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      imgRef.current = img;
      setImgMeta({
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 800,
        loaded: true,
        error: false,
      });
    };
    img.onerror = () => {
      setImgMeta({ width: 0, height: 0, loaded: false, error: true });
    };
    img.src = imageSrc;
  }, [open, imageSrc]);

  const activeAspect = ASPECT_OPTIONS.find((a) => a.id === aspectId) || ASPECT_OPTIONS[0];
  const naturalRatio =
    imgMeta.loaded && imgMeta.height > 0
      ? (Math.abs(rotation) % 180 === 90 ? imgMeta.height / imgMeta.width : imgMeta.width / imgMeta.height)
      : 1;
  const targetRatio = activeAspect.ratio ?? naturalRatio;

  const boxWidth = targetRatio >= 1 ? CROP_VIEWPORT_SIZE : Math.round(CROP_VIEWPORT_SIZE * targetRatio);
  const boxHeight = targetRatio >= 1 ? Math.round(CROP_VIEWPORT_SIZE / targetRatio) : CROP_VIEWPORT_SIZE;

  const handlePointerDown = (e) => {
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleApplyCrop = useCallback(async () => {
    if (!imgRef.current || !imgMeta.loaded) return;
    setApplying(true);

    try {
      const img = imgRef.current;
      const rad = (rotation * Math.PI) / 180;
      const isSwapped = Math.abs(rotation) % 180 === 90;
      const natW = isSwapped ? img.naturalHeight : img.naturalWidth;
      const natH = isSwapped ? img.naturalWidth : img.naturalHeight;

      // Match cover scale so image fills the crop box at zoom = 1
      const baseScale = Math.max(boxWidth / natW, boxHeight / natH);
      const outputMultiplier = Math.min(3, Math.max(1.5, Math.min(1400 / boxWidth, 1400 / boxHeight)));
      const outW = Math.round(boxWidth * outputMultiplier);
      const outH = Math.round(boxHeight * outputMultiplier);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);

      ctx.save();
      ctx.translate(outW / 2 + offset.x * outputMultiplier, outH / 2 + offset.y * outputMultiplier);
      ctx.rotate(rad);
      const drawScale = baseScale * zoom * outputMultiplier;
      ctx.drawImage(
        img,
        -(img.naturalWidth * drawScale) / 2,
        -(img.naturalHeight * drawScale) / 2,
        img.naturalWidth * drawScale,
        img.naturalHeight * drawScale
      );
      ctx.restore();

      const lower = (fileName || '').toLowerCase();
      const mimeType = lower.endsWith('.png') ? 'image/png' : 'image/jpeg';

      const blob = await new Promise((resolve, reject) => {
        try {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to render cropped image'))),
            mimeType,
            0.92
          );
        } catch (err) {
          reject(err);
        }
      });

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (blob.size > maxBytes) {
        toast.error(`Cropped image exceeds ${maxSizeMB} MB limit. Please zoom or lower frame size.`);
        setApplying(false);
        return;
      }

      const ext = mimeType === 'image/png' ? '.png' : '.jpg';
      const baseName = (fileName || 'product-image').replace(/\.[^.]+$/, '');
      const croppedFile = new File([blob], `${baseName}-cropped${ext}`, { type: mimeType });
      const previewUrl = URL.createObjectURL(croppedFile);

      onApply?.(croppedFile, previewUrl);
    } catch {
      toast.error(
        'Cannot crop remote server image due to browser CORS policy. Upload a local file to crop.'
      );
    } finally {
      setApplying(false);
    }
  }, [boxWidth, boxHeight, fileName, imgMeta.loaded, maxSizeMB, offset.x, offset.y, onApply, rotation, zoom]);

  if (!open) return null;

  // Visual preview scale for <img> inside the crop box
  const rad = rotation;
  const isSwapped = Math.abs(rotation) % 180 === 90;
  const natW = isSwapped ? imgMeta.height || 1 : imgMeta.width || 1;
  const natH = isSwapped ? imgMeta.width || 1 : imgMeta.height || 1;
  const coverScale = Math.max(boxWidth / natW, boxHeight / natH);
  const renderedW = (imgMeta.width || 1) * coverScale * zoom;
  const renderedH = (imgMeta.height || 1) * coverScale * zoom;

  return (
    <div className="smc-crop-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Edit & Crop Image">
      <div className="smc-crop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="smc-crop-modal__header">
          <div className="header-left">
            <span className="header-icon">
              <Crop size={17} />
            </span>
            <div>
              <h3 className="header-title">Edit &amp; Crop Photo</h3>
              <p className="header-sub">
                Drag photo to position · Max upload size {maxSizeMB} MB
              </p>
            </div>
          </div>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close cropper">
            <X size={18} />
          </button>
        </div>

        <div className="smc-crop-modal__body">
          {/* Aspect Ratio Pills */}
          <div className="smc-crop-aspect-bar">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`aspect-pill ${aspectId === opt.id ? 'is-active' : ''}`}
                onClick={() => {
                  setAspectId(opt.id);
                  setOffset({ x: 0, y: 0 });
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Interactive Crop Viewport */}
          <div className="smc-crop-stage">
            {imgMeta.error ? (
              <div className="smc-crop-error">
                Unable to load image into editor. Remote image servers without CORS headers cannot be cropped directly.
              </div>
            ) : !imgMeta.loaded ? (
              <div className="smc-crop-loading">Loading image…</div>
            ) : (
              <div
                className="smc-crop-box"
                style={{ width: `${boxWidth}px`, height: `${boxHeight}px` }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                <img
                  src={imageSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    width: `${renderedW}px`,
                    height: `${renderedH}px`,
                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) rotate(${rad}deg)`,
                  }}
                />
                <div className="smc-crop-grid" aria-hidden="true">
                  <span className="grid-v1" />
                  <span className="grid-v2" />
                  <span className="grid-h1" />
                  <span className="grid-h2" />
                </div>
              </div>
            )}
          </div>

          {/* Zoom & Rotate Controls */}
          <div className="smc-crop-controls">
            <div className="zoom-row">
              <button
                type="button"
                className="ctrl-icon-btn"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                title="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="zoom-slider"
                aria-label="Zoom level"
              />
              <button
                type="button"
                className="ctrl-icon-btn"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                title="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
              <span className="zoom-readout">{Math.round(zoom * 100)}%</span>
            </div>

            <div className="rotate-row">
              <button
                type="button"
                className="ctrl-pill-btn"
                onClick={() => setRotation((r) => (r - 90) % 360)}
              >
                <RotateCcw size={14} />
                <span>Rotate -90°</span>
              </button>
              <button
                type="button"
                className="ctrl-pill-btn"
                onClick={() => setRotation((r) => (r + 90) % 360)}
              >
                <RotateCw size={14} />
                <span>Rotate +90°</span>
              </button>
              <button type="button" className="ctrl-pill-btn" onClick={handleReset}>
                <RefreshCw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        <div className="smc-crop-modal__footer">
          <button type="button" className="btn-crop-cancel" onClick={onClose} disabled={applying}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-crop-apply"
            onClick={handleApplyCrop}
            disabled={!imgMeta.loaded || imgMeta.error || applying}
          >
            <Check size={16} />
            <span>{applying ? 'Applying…' : 'Apply Crop'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
