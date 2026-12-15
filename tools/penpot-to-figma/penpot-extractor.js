// Penpot -> Figma JSON Extractor
// Compatible with Penpot MCP `execute_code` or the Penpot Plugin/DevTools console.
// Optional: set `storage.targetBoardId = "<id>"` before running to target a specific board.

return (async function extractPenpotToJson() {
  const MAX_SVG_EXPORTS = 100;
  let svgExportCount = 0;

  const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;

  function decodeBytes(bytes) {
    if (!bytes) return '';
    if (typeof bytes === 'string') return bytes;
    if (decoder) return decoder.decode(bytes);
    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      out += String.fromCharCode(bytes[i]);
    }
    return out;
  }

  function serializeGradient(grad) {
    if (!grad) return null;
    return {
      type: grad.type === 'radial' ? 'radial' : 'linear',
      startX: typeof grad.startX === 'number' ? grad.startX : 0,
      startY: typeof grad.startY === 'number' ? grad.startY : 0,
      endX: typeof grad.endX === 'number' ? grad.endX : 1,
      endY: typeof grad.endY === 'number' ? grad.endY : 0,
      width: typeof grad.width === 'number' ? grad.width : 1,
      stops: Array.isArray(grad.stops)
        ? grad.stops.map((s) => ({
            color: s.color || '#000000',
            opacity: typeof s.opacity === 'number' ? s.opacity : 1,
            offset: typeof s.offset === 'number' ? s.offset : 0,
          }))
        : [],
    };
  }

  function serializeFills(fills) {
    if (!Array.isArray(fills)) return [];
    const out = [];
    for (let i = 0; i < fills.length; i++) {
      const f = fills[i];
      if (!f) continue;
      if (f.fillColorGradient) {
        out.push({
          type: 'gradient',
          gradient: serializeGradient(f.fillColorGradient),
          opacity: typeof f.fillOpacity === 'number' ? f.fillOpacity : 1,
        });
      } else if (f.fillColor) {
        out.push({
          type: 'solid',
          color: f.fillColor,
          opacity: typeof f.fillOpacity === 'number' ? f.fillOpacity : 1,
        });
      }
    }
    return out;
  }

  function serializeStrokes(strokes) {
    if (!Array.isArray(strokes)) return [];
    const out = [];
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      if (!s || s.strokeStyle === 'none') continue;
      const item = {
        color: s.strokeColor || null,
        opacity: typeof s.strokeOpacity === 'number' ? s.strokeOpacity : 1,
        gradient: s.strokeColorGradient ? serializeGradient(s.strokeColorGradient) : null,
        style: s.strokeStyle || 'solid',
        alignment: s.strokeAlignment || 'center',
        width: typeof s.strokeWidth === 'number' ? s.strokeWidth : 1,
        widthType: s.strokeWidthType || 'simple',
      };
      if (s.strokeWidthType === 'multiple') {
        item.widthTop = typeof s.strokeWidthTop === 'number' ? s.strokeWidthTop : 0;
        item.widthRight = typeof s.strokeWidthRight === 'number' ? s.strokeWidthRight : 0;
        item.widthBottom = typeof s.strokeWidthBottom === 'number' ? s.strokeWidthBottom : 0;
        item.widthLeft = typeof s.strokeWidthLeft === 'number' ? s.strokeWidthLeft : 0;
      }
      out.push(item);
    }
    return out;
  }

  function serializeShadows(shadows) {
    if (!Array.isArray(shadows)) return [];
    const out = [];
    for (let i = 0; i < shadows.length; i++) {
      const sh = shadows[i];
      if (!sh || sh.hidden) continue;
      out.push({
        style: sh.style === 'inner-shadow' ? 'inner-shadow' : 'drop-shadow',
        offsetX: typeof sh.offsetX === 'number' ? sh.offsetX : 0,
        offsetY: typeof sh.offsetY === 'number' ? sh.offsetY : 0,
        blur: typeof sh.blur === 'number' ? sh.blur : 0,
        spread: typeof sh.spread === 'number' ? sh.spread : 0,
        hidden: Boolean(sh.hidden),
        color: sh.color
          ? {
              color: sh.color.color || '#000000',
              opacity: typeof sh.color.opacity === 'number' ? sh.color.opacity : 1,
            }
          : { color: '#000000', opacity: 0.25 },
      });
    }
    return out;
  }

  function serializeBlur(blur) {
    if (!blur || blur.hidden || typeof blur.value !== 'number' || blur.value <= 0) return null;
    return { value: blur.value, hidden: Boolean(blur.hidden) };
  }

  function serializeFlex(flex) {
    if (!flex) return null;
    return {
      dir: flex.dir || 'row',
      rowGap: typeof flex.rowGap === 'number' ? flex.rowGap : 0,
      columnGap: typeof flex.columnGap === 'number' ? flex.columnGap : 0,
      topPadding: typeof flex.topPadding === 'number' ? flex.topPadding : 0,
      rightPadding: typeof flex.rightPadding === 'number' ? flex.rightPadding : 0,
      bottomPadding: typeof flex.bottomPadding === 'number' ? flex.bottomPadding : 0,
      leftPadding: typeof flex.leftPadding === 'number' ? flex.leftPadding : 0,
      alignItems: flex.alignItems || 'start',
      justifyContent: flex.justifyContent || 'start',
      wrap: flex.wrap || 'nowrap',
      horizontalSizing: flex.horizontalSizing || 'fix',
      verticalSizing: flex.verticalSizing || 'fix',
    };
  }

  function serializeLayoutChild(lc) {
    if (!lc) return null;
    return {
      absolute: Boolean(lc.absolute),
      horizontalSizing: lc.horizontalSizing || 'fix',
      verticalSizing: lc.verticalSizing || 'fix',
      alignSelf: lc.alignSelf || 'auto',
      minWidth: typeof lc.minWidth === 'number' ? lc.minWidth : null,
      maxWidth: typeof lc.maxWidth === 'number' ? lc.maxWidth : null,
      minHeight: typeof lc.minHeight === 'number' ? lc.minHeight : null,
      maxHeight: typeof lc.maxHeight === 'number' ? lc.maxHeight : null,
    };
  }

  async function serializeShape(shape, isRoot) {
    const x = isRoot
      ? typeof shape.x === 'number'
        ? shape.x
        : 0
      : typeof shape.parentX === 'number'
        ? shape.parentX
        : typeof shape.x === 'number'
          ? shape.x
          : 0;
    const y = isRoot
      ? typeof shape.y === 'number'
        ? shape.y
        : 0
      : typeof shape.parentY === 'number'
        ? shape.parentY
        : typeof shape.y === 'number'
          ? shape.y
          : 0;

    const node = {
      id: shape.id,
      name: shape.name || shape.type || 'Layer',
      type: shape.type,
      x,
      y,
      width: typeof shape.width === 'number' ? shape.width : 0,
      height: typeof shape.height === 'number' ? shape.height : 0,
      rotation: typeof shape.rotation === 'number' ? shape.rotation : 0,
      opacity: typeof shape.opacity === 'number' ? shape.opacity : 1,
      visible: shape.hidden ? false : true,
      blendMode: shape.blendMode || 'normal',
      clipContent: typeof shape.clipContent === 'boolean' ? shape.clipContent : false,
      borderRadius: typeof shape.borderRadius === 'number' ? shape.borderRadius : 0,
      borderRadiusTopLeft:
        typeof shape.borderRadiusTopLeft === 'number' ? shape.borderRadiusTopLeft : undefined,
      borderRadiusTopRight:
        typeof shape.borderRadiusTopRight === 'number' ? shape.borderRadiusTopRight : undefined,
      borderRadiusBottomRight:
        typeof shape.borderRadiusBottomRight === 'number'
          ? shape.borderRadiusBottomRight
          : undefined,
      borderRadiusBottomLeft:
        typeof shape.borderRadiusBottomLeft === 'number' ? shape.borderRadiusBottomLeft : undefined,
      fills: serializeFills(shape.fills),
      strokes: serializeStrokes(shape.strokes),
      shadows: serializeShadows(shape.shadows),
      blur: serializeBlur(shape.blur),
      backgroundBlur: serializeBlur(shape.backgroundBlur),
    };

    if (shape.layoutChild) {
      node.layoutChild = serializeLayoutChild(shape.layoutChild);
    }

    if (shape.type === 'board' && shape.flex) {
      node.flex = serializeFlex(shape.flex);
    }

    if (shape.type === 'text') {
      node.text = {
        characters: typeof shape.characters === 'string' ? shape.characters : '',
        fontFamily: shape.fontFamily || 'Inter',
        fontWeight: shape.fontWeight || '400',
        fontStyle: shape.fontStyle || 'normal',
        fontSize: shape.fontSize || '14',
        lineHeight: shape.lineHeight || '1.2',
        letterSpacing: shape.letterSpacing || '0',
        align: shape.align || 'left',
        verticalAlign: shape.verticalAlign || 'top',
        textTransform: shape.textTransform || null,
        textDecoration: shape.textDecoration || null,
        growType: shape.growType || 'fixed',
      };
    }

    if (
      (shape.type === 'path' || shape.type === 'boolean' || shape.type === 'svg-raw') &&
      typeof shape.export === 'function' &&
      svgExportCount < MAX_SVG_EXPORTS
    ) {
      try {
        svgExportCount += 1;
        const svgBytes = await shape.export({ type: 'svg' });
        const svgStr = decodeBytes(svgBytes);
        if (svgStr && svgStr.indexOf('<svg') !== -1) {
          node.svg = svgStr;
        }
      } catch (_err) {
        // Skip SVG export failure without aborting tree extraction.
      }
    }

    if (
      (shape.type === 'board' || shape.type === 'group') &&
      Array.isArray(shape.children) &&
      shape.children.length > 0
    ) {
      const childNodes = [];
      for (let i = 0; i < shape.children.length; i++) {
        childNodes.push(await serializeShape(shape.children[i], false));
      }
      node.children = childNodes;
    }

    return node;
  }

  const page = penpot.currentPage;
  const file = penpot.currentFile;
  if (!page || !page.root) {
    throw new Error('No active Penpot page found.');
  }

  const targetBoardId =
    typeof storage !== 'undefined' && storage && storage.targetBoardId
      ? storage.targetBoardId
      : null;

  let rootShapes = [];
  if (targetBoardId) {
    const children = page.root.children || [];
    for (let i = 0; i < children.length; i++) {
      if (children[i].id === targetBoardId) {
        rootShapes = [children[i]];
        break;
      }
    }
    if (rootShapes.length === 0) {
      throw new Error('Target board not found on current page: ' + targetBoardId);
    }
  } else if (Array.isArray(penpot.selection) && penpot.selection.length > 0) {
    rootShapes = penpot.selection;
  } else {
    rootShapes = (page.root.children || []).filter(
      (c) => c.type === 'board' || c.type === 'group' || c.type === 'frame',
    );
    if (rootShapes.length === 0) {
      rootShapes = page.root.children || [];
    }
  }

  const colors = [];
  try {
    const libColors = penpot.library && penpot.library.local && penpot.library.local.colors;
    if (Array.isArray(libColors)) {
      for (let i = 0; i < libColors.length; i++) {
        const c = libColors[i];
        if (c && c.color) {
          colors.push({
            name: c.name || 'Color ' + (i + 1),
            path: c.path || '',
            color: c.color,
            opacity: typeof c.opacity === 'number' ? c.opacity : 1,
          });
        }
      }
    }
  } catch (_err) {
    // Library colors optional.
  }

  const nodes = [];
  for (let i = 0; i < rootShapes.length; i++) {
    nodes.push(await serializeShape(rootShapes[i], true));
  }

  return {
    version: 1,
    source: 'penpot',
    fileName: file ? file.name : 'Penpot Export',
    pageName: page.name || 'Page 1',
    exportedAt: new Date().toISOString(),
    colors,
    nodes,
  };
})();
