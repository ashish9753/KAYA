/**
 * KaYa Bespoke 2D/3D Customization Studio Engine
 * Full HTML5 Canvas graphics pipeline, category renderers,
 * interactive dragging, spatial scale calculations, and AI Art synthesizer.
 */

(function () {
  'use strict';

  const PRODUCT_CUTOUT_MAP = {
    'Artisan Table Lamp': '/static/images/masterpiece/cutouts/product_lamp_cutout.png',
    'Artisan Ceramic Table Lamp': '/static/images/masterpiece/cutouts/product_lamp_cutout.png',
    'Woven Rattan Pendant Lamp': '/static/images/masterpiece/cutouts/product_pendant_cutout.png',
    'Rattan Pendant Shade': '/static/images/masterpiece/cutouts/product_pendant_cutout.png',
    'Bohemian Fairy String Lights': '/static/images/masterpiece/cutouts/fairy_string_lights_cutout.png',
    'Personalized Throw Pillow': '/static/images/masterpiece/cutouts/product_pillow_cutout.png',
    'Custom Cushion Cover Set (2)': '/static/images/masterpiece/cutouts/product_cushions_cutout.png',
    'Handwoven Knit Throw Blanket': '/static/images/masterpiece/cutouts/product_blanket_cutout.png',
    'Ceramic Bud Vase Set (3)': '/static/images/masterpiece/cutouts/product_vase_cutout.png',
    'Luxury Soy Scented Candle': '/static/images/masterpiece/cutouts/product_candle_cutout.png',
    'Woven Seagrass Storage Tray': '/static/images/masterpiece/cutouts/product_tray_cutout.png',
    'Woven Raffia Tray with Leather Handles': '/static/images/masterpiece/cutouts/product_tray_cutout.png',
    'Natural Jute Area Rug': '/static/images/masterpiece/cutouts/product_jute_rug_cutout.png',
    'Geometric Dhurrie Rug': '/static/images/masterpiece/cutouts/product_dhurrie_rug_cutout.png',
    'Hexagonal Wooden Wall Mirror': '/static/images/masterpiece/cutouts/product_mirror_cutout.png',
    'Macramé Wall Hanging': '/static/images/masterpiece/cutouts/product_macrame_cutout.png',
    'Custom Canvas Wall Art': '/static/images/masterpiece/cutouts/product_canvas_cutout.png',
    'Personalized Wooden Wall Frame': '/static/images/masterpiece/cutouts/product_frame_cutout.png'
  };

  function getCutoutUrl(name, defaultImg) {
    if (!name) return defaultImg || '';
    if (PRODUCT_CUTOUT_MAP[name]) return PRODUCT_CUTOUT_MAP[name];
    const n = name.toLowerCase();
    if (n.includes('lamp')) return '/static/images/masterpiece/cutouts/product_lamp_cutout.png';
    if (n.includes('pendant')) return '/static/images/masterpiece/cutouts/product_pendant_cutout.png';
    if (n.includes('fairy') || n.includes('string')) return '/static/images/masterpiece/cutouts/fairy_string_lights_cutout.png';
    if (n.includes('pillow')) return '/static/images/masterpiece/cutouts/product_pillow_cutout.png';
    if (n.includes('cushion')) return '/static/images/masterpiece/cutouts/product_cushions_cutout.png';
    if (n.includes('blanket')) return '/static/images/masterpiece/cutouts/product_blanket_cutout.png';
    if (n.includes('vase')) return '/static/images/masterpiece/cutouts/product_vase_cutout.png';
    if (n.includes('candle')) return '/static/images/masterpiece/cutouts/product_candle_cutout.png';
    if (n.includes('tray') || n.includes('raffia')) return '/static/images/masterpiece/cutouts/product_tray_cutout.png';
    if (n.includes('jute')) return '/static/images/masterpiece/cutouts/product_jute_rug_cutout.png';
    if (n.includes('dhurrie')) return '/static/images/masterpiece/cutouts/product_dhurrie_rug_cutout.png';
    if (n.includes('mirror')) return '/static/images/masterpiece/cutouts/product_mirror_cutout.png';
    if (n.includes('macram')) return '/static/images/masterpiece/cutouts/product_macrame_cutout.png';
    if (n.includes('canvas')) return '/static/images/masterpiece/cutouts/product_canvas_cutout.png';
    if (n.includes('frame')) return '/static/images/masterpiece/cutouts/product_frame_cutout.png';
    return defaultImg || '';
  }

  function hexToRgba(hex, alpha) {
    let r = 6, g = 78, b = 59;
    if (hex && hex.startsWith('#')) {
      const h = hex.replace('#', '');
      if (h.length === 3) {
        r = parseInt(h[0] + h[0], 16);
        g = parseInt(h[1] + h[1], 16);
        b = parseInt(h[2] + h[2], 16);
      } else if (h.length === 6) {
        r = parseInt(h.substring(0, 2), 16);
        g = parseInt(h.substring(2, 4), 16);
        b = parseInt(h.substring(4, 6), 16);
      }
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  class CustomizeStudio {
    constructor(canvasId, productData, initialOptions = {}) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.product = productData || {};

      this.color = initialOptions.color || '#064e3b';
      this.size = initialOptions.size || 'A3';
      this.customWidth = initialOptions.customWidth || 40;
      this.customHeight = initialOptions.customHeight || 50;
      this.scale = initialOptions.scale || 100;
      this.frameStyle = initialOptions.frameStyle || 'black';
      this.activeBackdrop = initialOptions.backdrop || 'living';

      this.activeAiArtSpec = null;
      this.generatedAiImage = null;
      this.roomImageFile = null;

      this.drag = {
        isDragging: false,
        dragSX: 0,
        dragSY: 0,
        dragOX: 0,
        dragOY: 0,
        offsetX: 240,
        offsetY: 70,
        frameW: 260,
        frameH: 368
      };

      this.backdrops = {
        living: '/static/images/masterpiece/bg_slideshow_one.png',
        bedroom: '/static/images/masterpiece/bg_slideshow_two.png',
        office: '/static/images/masterpiece/study_office_backdrop.jpg'
      };

      this.imagesCache = {};
      this.productBaseImage = null;

      this.initDefaultOffsets();
      this.preloadAssets();
      this.bindEvents();
    }

    initDefaultOffsets() {
      const prod = this.product;
      const cat = prod.category || '';
      const name = (prod.name || '').toLowerCase();

      if (cat === 'Rugs & Mats' || name.includes('rug')) {
        this.drag.offsetY = 310;
      } else if (name.includes('pendant')) {
        this.drag.offsetY = 90;
        this.drag.offsetX = 265;
      } else if (name.includes('fairy') || name.includes('string')) {
        this.drag.offsetY = 35;
        this.drag.offsetX = 175;
      } else if (name.includes('tray') || name.includes('raffia')) {
        this.drag.offsetY = 280;
        this.drag.offsetX = 225;
      } else if (name.includes('lamp')) {
        this.drag.offsetY = 175;
        this.drag.offsetX = 285;
      } else if (name.includes('vase')) {
        this.drag.offsetY = 220;
        this.drag.offsetX = 230;
      }
    }

    preloadAssets() {
      // 1. Backdrops
      Object.entries(this.backdrops).forEach(([key, url]) => {
        const img = new Image();
        if (url.startsWith('http')) img.crossOrigin = 'anonymous';
        img.onload = () => {
          this.imagesCache[key] = img;
          if (key === this.activeBackdrop) this.render();
        };
        img.src = url;
      });

      // 2. Base Product Cutout
      const cutoutUrl = getCutoutUrl(this.product.name, this.product.image_path);
      if (cutoutUrl) {
        const pImg = new Image();
        if (cutoutUrl.startsWith('http')) pImg.crossOrigin = 'anonymous';
        pImg.onload = () => {
          this.productBaseImage = pImg;
          this.render();
        };
        pImg.src = cutoutUrl;
      }
    }

    bindEvents() {
      const c = this.canvas;
      if (!c) return;

      const getCoords = (e) => {
        const r = c.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const sx = c.width / r.width;
        const sy = c.height / r.height;
        return { x: (clientX - r.left) * sx, y: (clientY - r.top) * sy };
      };

      const startDrag = (e) => {
        const { x, y } = getCoords(e);
        const { offsetX, offsetY, frameW, frameH } = this.drag;
        const pad = 30;
        if (x >= offsetX - pad && x <= offsetX + frameW + pad && y >= offsetY - pad && y <= offsetY + frameH + pad) {
          this.drag.isDragging = true;
          this.drag.dragSX = x;
          this.drag.dragSY = y;
          this.drag.dragOX = offsetX;
          this.drag.dragOY = offsetY;
          if (e.cancelable) e.preventDefault();
        }
      };

      const moveDrag = (e) => {
        if (!this.drag.isDragging) return;
        const { x, y } = getCoords(e);
        const { dragSX, dragSY, dragOX, dragOY, frameW, frameH } = this.drag;
        this.drag.offsetX = Math.max(-frameW + 30, Math.min(this.canvas.width - 30, dragOX + x - dragSX));
        this.drag.offsetY = Math.max(-frameH + 30, Math.min(this.canvas.height - 30, dragOY + y - dragSY));
        this.render();
        if (e.cancelable) e.preventDefault();
      };

      const endDrag = () => {
        this.drag.isDragging = false;
      };

      c.addEventListener('mousedown', startDrag);
      window.addEventListener('mousemove', moveDrag);
      window.addEventListener('mouseup', endDrag);

      c.addEventListener('touchstart', startDrag, { passive: false });
      window.addEventListener('touchmove', moveDrag, { passive: false });
      window.addEventListener('touchend', endDrag);
    }

    getDimensionSpec(sizeKey, cat) {
      switch (sizeKey) {
        case 'A4':
          return { widthCm: 21.0, heightCm: 29.7, baseW: 195, baseH: 276, label: '21.0 × 29.7 cm (A4)' };
        case 'A3':
          return { widthCm: 29.7, heightCm: 42.0, baseW: 260, baseH: 368, label: '29.7 × 42.0 cm (A3)' };
        case 'A2':
          return { widthCm: 42.0, heightCm: 59.4, baseW: 330, baseH: 467, label: '42.0 × 59.4 cm (A2)' };
        case 'Square':
          return { widthCm: 40.0, heightCm: 40.0, baseW: 280, baseH: 280, label: '40.0 × 40.0 cm (Square)' };
        case 'Panoramic':
          return { widthCm: 60.0, heightCm: 30.0, baseW: 420, baseH: 210, label: '60.0 × 30.0 cm (Panoramic)' };
        case 'Custom': {
          const wCm = Math.max(15, Math.min(150, Number(this.customWidth) || 40));
          const hCm = Math.max(15, Math.min(150, Number(this.customHeight) || 50));
          const scaleByW = 500 / wCm;
          const scaleByH = 420 / hCm;
          const pxPerCm = Math.min(scaleByW, scaleByH, 8.8);
          const baseW = Math.round(wCm * pxPerCm);
          const baseH = Math.round(hCm * pxPerCm);
          return { widthCm: wCm, heightCm: hCm, baseW, baseH, label: `${wCm} × ${hCm} cm (Custom)` };
        }
        default: {
          let wCm = 29.7, hCm = 42.0, baseW = 260, baseH = 368;
          const name = (this.product.name || '').toLowerCase();
          if (cat === 'Lighting') {
            if (name.includes('pendant')) {
              baseW = sizeKey === 'A4' ? 180 : (sizeKey === 'A2' ? 280 : 230);
              baseH = sizeKey === 'A4' ? 204 : (sizeKey === 'A2' ? 317 : 260);
            } else if (name.includes('fairy') || name.includes('string')) {
              baseW = sizeKey === 'A4' ? 330 : (sizeKey === 'A2' ? 550 : 440);
              baseH = sizeKey === 'A4' ? 229 : (sizeKey === 'A2' ? 382 : 305);
            } else {
              baseW = sizeKey === 'A4' ? 142 : (sizeKey === 'A2' ? 230 : 185);
              baseH = sizeKey === 'A4' ? 230 : (sizeKey === 'A2' ? 372 : 300);
            }
          } else if (cat === 'Soft Furnishings') {
            if (name.includes('cushion')) {
              baseW = sizeKey === 'A4' ? 230 : (sizeKey === 'A2' ? 360 : 295);
              baseH = sizeKey === 'A4' ? 155 : (sizeKey === 'A2' ? 243 : 199);
            } else if (name.includes('pillow')) {
              baseW = sizeKey === 'A4' ? 180 : (sizeKey === 'A2' ? 270 : 225);
              baseH = sizeKey === 'A4' ? 162 : (sizeKey === 'A2' ? 243 : 202);
            } else if (name.includes('blanket')) {
              baseW = sizeKey === 'A4' ? 220 : (sizeKey === 'A2' ? 340 : 280);
              baseH = sizeKey === 'A4' ? 204 : (sizeKey === 'A2' ? 315 : 259);
            } else {
              baseW = sizeKey === 'A4' ? 150 : (sizeKey === 'A2' ? 230 : 190);
              baseH = sizeKey === 'A4' ? 150 : (sizeKey === 'A2' ? 230 : 190);
            }
          } else if (cat === 'Rugs & Mats') {
            if (name.includes('dhurrie')) {
              baseW = sizeKey === 'A4' ? 270 : (sizeKey === 'A2' ? 450 : 360);
              baseH = sizeKey === 'A4' ? 180 : (sizeKey === 'A2' ? 300 : 240);
            } else if (name.includes('jute')) {
              baseW = sizeKey === 'A4' ? 280 : (sizeKey === 'A2' ? 440 : 380);
              baseH = sizeKey === 'A4' ? 147 : (sizeKey === 'A2' ? 231 : 200);
            } else {
              baseW = sizeKey === 'A4' ? 260 : (sizeKey === 'A2' ? 420 : 340);
              baseH = sizeKey === 'A4' ? 110 : (sizeKey === 'A2' ? 200 : 160);
            }
          } else if (cat === 'Decorative Accents') {
            if (name.includes('tray') || name.includes('raffia')) {
              baseW = sizeKey === 'A4' ? 240 : (sizeKey === 'A2' ? 380 : 310);
              baseH = sizeKey === 'A4' ? 97 : (sizeKey === 'A2' ? 153 : 125);
            } else if (name.includes('vase')) {
              baseW = sizeKey === 'A4' ? 210 : (sizeKey === 'A2' ? 360 : 285);
              baseH = sizeKey === 'A4' ? 140 : (sizeKey === 'A2' ? 240 : 190);
            } else if (name.includes('candle')) {
              baseW = sizeKey === 'A4' ? 160 : (sizeKey === 'A2' ? 260 : 210);
              baseH = sizeKey === 'A4' ? 132 : (sizeKey === 'A2' ? 215 : 173);
            } else {
              baseW = sizeKey === 'A4' ? 105 : (sizeKey === 'A2' ? 165 : 135);
              baseH = sizeKey === 'A4' ? 175 : (sizeKey === 'A2' ? 275 : 225);
            }
          }
          return { widthCm: wCm, heightCm: hCm, baseW, baseH, label: `${wCm} × ${hCm} cm` };
        }
      }
    }

    render() {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx;
      const width = this.canvas.width;
      const height = this.canvas.height;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Backdrop
      const bgImg = this.imagesCache[this.activeBackdrop];
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, width, height);
      } else {
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, '#f5f5f4');
        gradient.addColorStop(1, '#e7e5e4');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Calculate dimensions
      const cat = this.product.category || '';
      const name = (this.product.name || '').toLowerCase();
      const dimSpec = this.getDimensionSpec(this.size, cat);
      const scaleFactor = (this.scale || 100) / 100;
      const fWidth = Math.round(dimSpec.baseW * scaleFactor);
      const fHeight = Math.round(dimSpec.baseH * scaleFactor);

      this.drag.frameW = fWidth;
      this.drag.frameH = fHeight;

      const fX = this.drag.offsetX;
      const fY = this.drag.offsetY;

      // 3. Category specific rendering
      if (cat === 'Lighting' || name.includes('lamp') || name.includes('pendant') || name.includes('fairy')) {
        this.drawLighting(ctx, fX, fY, fWidth, fHeight);
      } else if (cat === 'Soft Furnishings' || name.includes('pillow') || name.includes('cushion') || name.includes('blanket')) {
        this.drawSoftFurnishing(ctx, fX, fY, fWidth, fHeight);
      } else if (cat === 'Rugs & Mats' || name.includes('rug') || name.includes('dhurrie') || name.includes('jute')) {
        this.drawRug(ctx, fX, fY, fWidth, fHeight);
      } else if (cat === 'Decorative Accents' || name.includes('vase') || name.includes('candle') || name.includes('tray')) {
        this.drawAccent(ctx, fX, fY, fWidth, fHeight);
      } else if (cat === 'Wall Decor') {
        this.drawWallDecor(ctx, fX, fY, fWidth, fHeight);
      } else {
        this.drawAccent(ctx, fX, fY, fWidth, fHeight);
      }
    }

    drawLighting(ctx, fX, fY, fWidth, fHeight) {
      const name = (this.product.name || '').toLowerCase();
      const isFairy = name.includes('fairy') || name.includes('string');
      const isPendant = name.includes('pendant');

      if (isFairy) {
        ctx.save();
        const cx = fX + fWidth / 2;
        const cy = fY + fHeight / 2;
        const fairyGlow = ctx.createRadialGradient(cx, cy, 25, cx, cy, fWidth * 0.65);
        fairyGlow.addColorStop(0, 'rgba(255, 248, 220, 0.45)');
        fairyGlow.addColorStop(0.35, 'rgba(255, 215, 120, 0.2)');
        fairyGlow.addColorStop(0.7, 'rgba(255, 190, 80, 0.08)');
        fairyGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fairyGlow;
        ctx.fillRect(fX - 40, fY - 40, fWidth + 80, fHeight + 80);

        if (this.productBaseImage) {
          ctx.save();
          ctx.shadowColor = 'rgba(255, 235, 165, 0.95)';
          ctx.shadowBlur = 20;
          ctx.drawImage(this.productBaseImage, fX, fY, fWidth, fHeight);
          ctx.restore();

          if (this.color && this.color !== '#064e3b' && this.color !== '#fef3c7') {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.fillStyle = hexToRgba(this.color, 0.28);
            ctx.fillRect(fX, fY, fWidth, fHeight);
            ctx.restore();
          }
        }
        ctx.restore();
      } else if (isPendant) {
        ctx.save();
        const cx = fX + fWidth / 2;
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, fY + 10);
        ctx.stroke();

        const glowGrad = ctx.createRadialGradient(cx, fY + fHeight * 0.55, 15, cx, fY + fHeight * 0.55, fWidth * 0.85);
        glowGrad.addColorStop(0, 'rgba(255, 253, 230, 0.95)');
        glowGrad.addColorStop(0.3, hexToRgba(this.color, 0.5));
        glowGrad.addColorStop(0.7, hexToRgba(this.color, 0.12));
        glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, fY + fHeight * 0.55, fWidth * 0.85, 0, Math.PI * 2);
        ctx.fill();

        if (this.productBaseImage) {
          ctx.save();
          ctx.shadowColor = 'rgba(255, 240, 200, 0.6)';
          ctx.shadowBlur = 20;
          ctx.drawImage(this.productBaseImage, fX, fY, fWidth, fHeight);
          ctx.restore();

          if (this.generatedAiImage || this.activeAiArtSpec) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            this.drawVectorArt(ctx, fX + fWidth * 0.15, fY + fHeight * 0.2, fWidth * 0.7, fHeight * 0.6);
            ctx.restore();
          } else if (this.color && this.color !== '#064e3b') {
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = hexToRgba(this.color, 0.25);
            ctx.fillRect(fX, fY, fWidth, fHeight);
            ctx.restore();
          }
        }
        ctx.restore();
      } else {
        // Table lamp
        ctx.save();
        let drawW = fWidth, drawH = fHeight, drawX = fX, drawY = fY;
        if (this.productBaseImage && this.productBaseImage.width) {
          const aspect = this.productBaseImage.width / this.productBaseImage.height;
          if (fWidth / fHeight > aspect) {
            drawW = Math.round(fHeight * aspect);
          } else {
            drawH = Math.round(fWidth / aspect);
          }
          drawX = fX + Math.round((fWidth - drawW) / 2);
          drawY = fY + Math.round(fHeight - drawH);
        }

        const cx = drawX + drawW / 2;
        const glowGrad = ctx.createRadialGradient(cx, drawY + drawH * 0.24, 15, cx, drawY + drawH * 0.24, drawW * 0.95);
        glowGrad.addColorStop(0, 'rgba(255, 253, 230, 0.95)');
        glowGrad.addColorStop(0.3, hexToRgba(this.color, 0.55));
        glowGrad.addColorStop(0.7, hexToRgba(this.color, 0.14));
        glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, drawY + drawH * 0.24, drawW * 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, drawY + drawH - 4, drawW * 0.3, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (this.productBaseImage) {
          ctx.save();
          ctx.shadowColor = 'rgba(255, 240, 190, 0.5)';
          ctx.shadowBlur = 18;
          ctx.drawImage(this.productBaseImage, drawX, drawY, drawW, drawH);
          ctx.restore();

          if (this.generatedAiImage || this.activeAiArtSpec) {
            ctx.save();
            ctx.globalAlpha = 0.58;
            this.drawVectorArt(ctx, drawX + drawW * 0.05, drawY + drawH * 0.03, drawW * 0.9, drawH * 0.42);
            ctx.restore();
          } else if (this.color && this.color !== '#064e3b' && this.color !== '#1c1917') {
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = hexToRgba(this.color, 0.25);
            ctx.fillRect(drawX + drawW * 0.05, drawY + drawH * 0.03, drawW * 0.9, drawH * 0.42);
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }

    drawSoftFurnishing(ctx, fX, fY, fWidth, fHeight) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 12;

      if (this.productBaseImage) {
        let drawW = fWidth, drawH = fHeight;
        if (this.productBaseImage.width) {
          const aspect = this.productBaseImage.width / this.productBaseImage.height;
          if (fWidth / fHeight > aspect) {
            drawW = Math.round(fHeight * aspect);
          } else {
            drawH = Math.round(fWidth / aspect);
          }
        }
        ctx.drawImage(this.productBaseImage, fX, fY, drawW, drawH);

        if (this.generatedAiImage || this.activeAiArtSpec) {
          ctx.save();
          ctx.globalAlpha = 0.65;
          this.drawVectorArt(ctx, fX + drawW * 0.12, fY + drawH * 0.12, drawW * 0.76, drawH * 0.76);
          ctx.restore();
        } else if (this.color && this.color !== '#064e3b') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = hexToRgba(this.color, 0.28);
          ctx.fillRect(fX, fY, drawW, drawH);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawRug(ctx, fX, fY, fWidth, fHeight) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;

      if (this.productBaseImage) {
        let drawW = fWidth, drawH = fHeight;
        if (this.productBaseImage.width) {
          const aspect = this.productBaseImage.width / this.productBaseImage.height;
          if (fWidth / fHeight > aspect) {
            drawW = Math.round(fHeight * aspect);
          } else {
            drawH = Math.round(fWidth / aspect);
          }
        }
        ctx.drawImage(this.productBaseImage, fX, fY, drawW, drawH);

        if (this.generatedAiImage || this.activeAiArtSpec) {
          ctx.save();
          ctx.globalAlpha = 0.55;
          this.drawVectorArt(ctx, fX + drawW * 0.1, fY + drawH * 0.1, drawW * 0.8, drawH * 0.8);
          ctx.restore();
        } else if (this.color && this.color !== '#064e3b') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = hexToRgba(this.color, 0.25);
          ctx.fillRect(fX, fY, drawW, drawH);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawAccent(ctx, fX, fY, fWidth, fHeight) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 5;
      ctx.shadowOffsetY = 10;

      if (this.productBaseImage) {
        let drawW = fWidth, drawH = fHeight;
        if (this.productBaseImage.width) {
          const aspect = this.productBaseImage.width / this.productBaseImage.height;
          if (fWidth / fHeight > aspect) {
            drawW = Math.round(fHeight * aspect);
          } else {
            drawH = Math.round(fWidth / aspect);
          }
        }
        const drawX = fX, drawY = fY;

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(drawX + drawW / 2, drawY + drawH - 4, drawW * 0.44, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.drawImage(this.productBaseImage, drawX, drawY, drawW, drawH);

        if (this.generatedAiImage || this.activeAiArtSpec) {
          ctx.save();
          const name = (this.product.name || '').toLowerCase();
          if (name.includes('tray') || name.includes('raffia')) {
            ctx.globalAlpha = 0.62;
            this.drawVectorArt(ctx, drawX + drawW * 0.2, drawY + drawH * 0.36, drawW * 0.6, drawH * 0.44);
          } else {
            ctx.globalAlpha = 0.5;
            this.drawVectorArt(ctx, drawX + drawW * 0.15, drawY + drawH * 0.15, drawW * 0.7, drawH * 0.7);
          }
          ctx.restore();
        } else if (this.color && this.color !== '#064e3b') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = hexToRgba(this.color, 0.22);
          ctx.fillRect(drawX, drawY, drawW, drawH);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawVectorArt(ctx, artX, artY, artWidth, artHeight) {
      if (this.generatedAiImage) {
        ctx.save();
        ctx.drawImage(this.generatedAiImage, artX, artY, artWidth, artHeight);
        ctx.restore();
        return;
      }

      const spec = this.activeAiArtSpec;
      if (!spec) return;

      ctx.save();
      ctx.beginPath();
      ctx.rect(artX, artY, artWidth, artHeight);
      ctx.clip();

      const artGrad = ctx.createLinearGradient(artX, artY, artX + artWidth, artY + artHeight);
      artGrad.addColorStop(0, spec.gradient_start || '#faf9f6');
      artGrad.addColorStop(1, spec.gradient_end || '#e5e5e0');
      ctx.fillStyle = artGrad;
      ctx.fillRect(artX, artY, artWidth, artHeight);

      const pX = artX + artWidth / 2;
      const pY = artY + artHeight / 2;
      ctx.fillStyle = spec.shape_color || this.color || '#d4af37';

      const shape = spec.primary_shape || 'circle';
      if (shape === 'circle') {
        ctx.beginPath();
        ctx.arc(pX, pY, artWidth * 0.32, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 'arch') {
        const archW = Math.min(artWidth * 0.45, 60);
        const archH = Math.min(artHeight * 0.4, 70);
        ctx.beginPath();
        ctx.moveTo(pX - archW, pY + archH);
        ctx.lineTo(pX - archW, pY - archH * 0.3);
        ctx.arc(pX, pY - archH * 0.3, archW, Math.PI, 0);
        ctx.lineTo(pX + archW, pY + archH);
        ctx.closePath();
        ctx.fill();
      } else if (shape === 'sun') {
        ctx.beginPath();
        ctx.arc(pX, pY + artHeight * 0.08, artWidth * 0.34, Math.PI, 0);
        ctx.fill();
      } else if (shape === 'mountain') {
        ctx.beginPath();
        ctx.moveTo(pX - artWidth * 0.42, pY + artHeight * 0.35);
        ctx.lineTo(pX, pY - artHeight * 0.25);
        ctx.lineTo(pX + artWidth * 0.42, pY + artHeight * 0.35);
        ctx.closePath();
        ctx.fill();
      } else if (shape === 'stripes') {
        ctx.lineWidth = Math.max(3, artWidth * 0.035);
        ctx.strokeStyle = spec.shape_color || this.color || '#d4af37';
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(pX - artWidth * 0.35, pY + i * 16);
          ctx.lineTo(pX + artWidth * 0.35, pY + i * 16);
          ctx.stroke();
        }
      }

      if (Array.isArray(spec.accent_shapes)) {
        spec.accent_shapes.forEach(acc => {
          const ax = artX + (acc.x_pct ? (acc.x_pct / 100) * artWidth : artWidth * 0.7);
          const ay = artY + (acc.y_pct ? (acc.y_pct / 100) * artHeight : artHeight * 0.3);
          const asz = Math.max(6, (acc.size || 15) * (artWidth / 300));
          ctx.fillStyle = acc.color || '#d4af37';
          ctx.beginPath();
          ctx.arc(ax, ay, asz, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (spec.typography) {
        ctx.fillStyle = (spec.primary_shape === 'mountain' || (spec.gradient_start && spec.gradient_start.includes('#0'))) ? '#ffffff' : '#1c1917';
        const fontFam = spec.curated_font === 'serif' ? 'Playfair Display, Georgia, serif' : (spec.curated_font === 'fantasy' ? 'Cinzel Decorative, serif' : 'Plus Jakarta Sans, sans-serif');
        ctx.font = `600 ${Math.max(10, Math.round(artWidth * 0.055))}px ${fontFam}`;
        ctx.textAlign = 'center';
        ctx.fillText(spec.typography, pX, artY + artHeight * 0.88);
      }

      ctx.restore();
    }

    drawWallDecor(ctx, fX, fY, fWidth, fHeight) {
      const name = (this.product.name || '').toLowerCase();

      if (name.includes('macram') || name.includes('mirror')) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 16;
        if (this.productBaseImage) {
          ctx.drawImage(this.productBaseImage, fX, fY, fWidth, fHeight);
        }
        ctx.restore();
        return;
      }

      if (name.includes('canvas')) {
        if (this.productBaseImage) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
          ctx.shadowBlur = 24;
          ctx.shadowOffsetX = 8;
          ctx.shadowOffsetY = 16;
          ctx.drawImage(this.productBaseImage, fX, fY, fWidth, fHeight);
          ctx.restore();

          if (this.activeAiArtSpec || this.generatedAiImage) {
            ctx.save();
            ctx.globalAlpha = 0.9;
            this.drawVectorArt(ctx, fX + fWidth * 0.06, fY + fHeight * 0.06, fWidth * 0.88, fHeight * 0.88);
            ctx.restore();
          }
        } else {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
          ctx.shadowBlur = 24;
          ctx.shadowOffsetX = 8;
          ctx.shadowOffsetY = 16;
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(fX, fY, fWidth, fHeight);
          ctx.restore();
          if (this.activeAiArtSpec || this.generatedAiImage) {
            this.drawVectorArt(ctx, fX, fY, fWidth, fHeight);
          }
        }
        return;
      }

      if (this.productBaseImage) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 16;
        ctx.drawImage(this.productBaseImage, fX, fY, fWidth, fHeight);
        ctx.restore();

        if (this.activeAiArtSpec || this.generatedAiImage) {
          ctx.save();
          const matX = fX + fWidth * 0.155;
          const matY = fY + fHeight * 0.138;
          const matW = fWidth * 0.69;
          const matH = fHeight * 0.724;
          this.drawVectorArt(ctx, matX, matY, matW, matH);
          ctx.restore();
        }
      }
    }

    setColor(c) {
      this.color = c;
      this.render();
    }

    setSize(s) {
      this.size = s;
      this.render();
    }

    setScale(sc) {
      this.scale = sc;
      this.render();
    }

    setFrameStyle(f) {
      this.frameStyle = f;
      this.render();
    }

    setBackdrop(b) {
      this.activeBackdrop = b;
      this.render();
    }

    setCustomDimensions(w, h) {
      this.customWidth = w;
      this.customHeight = h;
      this.size = 'Custom';
      this.render();
    }

    setAiSpec(spec) {
      this.activeAiArtSpec = spec;
      if (spec.shape_color) this.color = spec.shape_color;
      if (spec.curated_frame && spec.curated_frame !== 'none') this.frameStyle = spec.curated_frame;
      this.render();
      if (spec.synthesized_image_base64) {
        const img = new Image();
        img.onload = () => {
          this.generatedAiImage = img;
          this.render();
        };
        img.src = spec.synthesized_image_base64;
      }
    }

    setUploadedRoom(file) {
      this.roomImageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          this.imagesCache['uploaded'] = img;
          this.activeBackdrop = 'uploaded';
          this.render();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    getDesignPayload() {
      return {
        color: this.color,
        size: this.size,
        scale: this.scale,
        frame_style: this.frameStyle,
        ai_art_spec: this.activeAiArtSpec,
        backdrop: this.activeBackdrop,
        offset_x: this.drag.offsetX,
        offset_y: this.drag.offsetY,
        frame_w: this.drag.frameW,
        frame_h: this.drag.frameH,
        custom_width_cm: this.customWidth,
        custom_height_cm: this.customHeight,
        product_category: this.product.category
      };
    }
  }

  window.CustomizeStudio = CustomizeStudio;
})();
