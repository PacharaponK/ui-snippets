// Penpot -> Figma Importer (Figma Plugin Sandbox)
// Zero-build vanilla ES2020 compatible with Figma's QuickJS runtime.

function hexToRgb(hex) {
  if (typeof hex !== 'string') {
    return { r: 0, g: 0, b: 0, a: 1 };
  }
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3 || clean.length === 4) {
    clean = clean
      .split('')
      .map(function (ch) {
        return ch + ch;
      })
      .join('');
  }
  if (clean.length !== 6 && clean.length !== 8) {
    return { r: 0, g: 0, b: 0, a: 1 };
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
  return {
    r: Number.isFinite(r) ? r : 0,
    g: Number.isFinite(g) ? g : 0,
    b: Number.isFinite(b) ? b : 0,
    a: Number.isFinite(a) ? a : 1,
  };
}

function toGradientTransform(grad) {
  if (!grad) {
    return [
      [1, 0, 0],
      [0, 1, 0],
    ];
  }
  const sx = typeof grad.startX === 'number' ? grad.startX : 0;
  const sy = typeof grad.startY === 'number' ? grad.startY : 0;
  const ex = typeof grad.endX === 'number' ? grad.endX : 1;
  const ey = typeof grad.endY === 'number' ? grad.endY : 0;
  const dx = ex - sx;
  const dy = ey - sy;
  const lenSq = dx * dx + dy * dy;

  if (lenSq < 1e-8) {
    return [
      [1, 0, 0],
      [0, 1, 0],
    ];
  }

  function z(n) {
    return n === 0 ? 0 : n;
  }

  if (grad.type === 'radial') {
    const k = 0.5 / lenSq;
    return [
      [z(dx * k), z(dy * k), z(0.5 - (sx * dx + sy * dy) * k)],
      [z(-dy * k), z(dx * k), z(0.5 + (sx * dy - sy * dx) * k)],
    ];
  }

  return [
    [z(dx / lenSq), z(dy / lenSq), z(-(sx * dx + sy * dy) / lenSq)],
    [z(-dy / lenSq), z(dx / lenSq), z(0.5 + (sx * dy - sy * dx) / lenSq)],
  ];
}

function mapGradientPaint(grad, overallOpacity) {
  const stops = Array.isArray(grad && grad.stops) && grad.stops.length > 0
    ? grad.stops.map(function (stop) {
        const rgb = hexToRgb(stop.color || '#000000');
        const stopAlpha = typeof stop.opacity === 'number' ? stop.opacity : 1;
        return {
          position: Math.max(0, Math.min(1, typeof stop.offset === 'number' ? stop.offset : 0)),
          color: { r: rgb.r, g: rgb.g, b: rgb.b, a: rgb.a * stopAlpha },
        };
      })
    : [
        { position: 0, color: { r: 0, g: 0, b: 0, a: 1 } },
        { position: 1, color: { r: 1, g: 1, b: 1, a: 1 } },
      ];

  stops.sort(function (a, b) {
    return a.position - b.position;
  });

  return {
    type: grad && grad.type === 'radial' ? 'GRADIENT_RADIAL' : 'GRADIENT_LINEAR',
    gradientTransform: toGradientTransform(grad),
    gradientStops: stops,
    opacity: typeof overallOpacity === 'number' ? overallOpacity : 1,
  };
}

function mapFills(fills) {
  if (!Array.isArray(fills) || fills.length === 0) {
    return [];
  }
  const out = [];
  for (let i = 0; i < fills.length; i++) {
    const f = fills[i];
    if (!f) continue;
    if (f.type === 'gradient' && f.gradient) {
      out.push(mapGradientPaint(f.gradient, f.opacity));
    } else if (f.color) {
      const rgb = hexToRgb(f.color);
      const fillOp = typeof f.opacity === 'number' ? f.opacity : 1;
      out.push({
        type: 'SOLID',
        color: { r: rgb.r, g: rgb.g, b: rgb.b },
        opacity: Math.max(0, Math.min(1, rgb.a * fillOp)),
      });
    }
  }
  return out;
}

function mapStrokeAlign(align) {
  if (align === 'inner') return 'INSIDE';
  if (align === 'outer') return 'OUTSIDE';
  return 'CENTER';
}

function mapStrokes(strokes, node) {
  if (!Array.isArray(strokes) || strokes.length === 0) {
    return;
  }
  const paints = [];
  let primary = null;

  for (let i = 0; i < strokes.length; i++) {
    const s = strokes[i];
    if (!s || s.style === 'none') continue;
    if (!primary) primary = s;
    if (s.gradient) {
      paints.push(mapGradientPaint(s.gradient, s.opacity));
    } else if (s.color) {
      const rgb = hexToRgb(s.color);
      const op = typeof s.opacity === 'number' ? s.opacity : 1;
      paints.push({
        type: 'SOLID',
        color: { r: rgb.r, g: rgb.g, b: rgb.b },
        opacity: Math.max(0, Math.min(1, rgb.a * op)),
      });
    }
  }

  if (paints.length === 0 || !primary) {
    return;
  }

  node.strokes = paints;
  if ('strokeAlign' in node) {
    node.strokeAlign = mapStrokeAlign(primary.alignment);
  }
  if (primary.style === 'dashed' && 'dashPattern' in node) {
    node.dashPattern = [6, 4];
  } else if (primary.style === 'dotted' && 'dashPattern' in node) {
    node.dashPattern = [2, 2];
  }

  if (
    primary.widthType === 'multiple' &&
    'strokeTopWeight' in node &&
    'strokeRightWeight' in node &&
    'strokeBottomWeight' in node &&
    'strokeLeftWeight' in node
  ) {
    node.strokeTopWeight = typeof primary.widthTop === 'number' ? primary.widthTop : 0;
    node.strokeRightWeight = typeof primary.widthRight === 'number' ? primary.widthRight : 0;
    node.strokeBottomWeight = typeof primary.widthBottom === 'number' ? primary.widthBottom : 0;
    node.strokeLeftWeight = typeof primary.widthLeft === 'number' ? primary.widthLeft : 0;
  } else if ('strokeWeight' in node) {
    node.strokeWeight = typeof primary.width === 'number' ? primary.width : 1;
  }
}

function mapEffects(nodeData) {
  const effects = [];
  if (Array.isArray(nodeData.shadows)) {
    for (let i = 0; i < nodeData.shadows.length; i++) {
      const sh = nodeData.shadows[i];
      if (!sh || sh.hidden) continue;
      const colorObj = sh.color || { color: '#000000', opacity: 0.25 };
      const rgb = hexToRgb(colorObj.color || '#000000');
      const op = typeof colorObj.opacity === 'number' ? colorObj.opacity : 0.25;
      effects.push({
        type: sh.style === 'inner-shadow' ? 'INNER_SHADOW' : 'DROP_SHADOW',
        color: { r: rgb.r, g: rgb.g, b: rgb.b, a: Math.max(0, Math.min(1, rgb.a * op)) },
        offset: {
          x: typeof sh.offsetX === 'number' ? sh.offsetX : 0,
          y: typeof sh.offsetY === 'number' ? sh.offsetY : 0,
        },
        radius: Math.max(0, typeof sh.blur === 'number' ? sh.blur : 0),
        spread: typeof sh.spread === 'number' ? sh.spread : 0,
        visible: true,
        blendMode: 'NORMAL',
      });
    }
  }
  if (nodeData.blur && !nodeData.blur.hidden && typeof nodeData.blur.value === 'number' && nodeData.blur.value > 0) {
    effects.push({
      type: 'LAYER_BLUR',
      radius: nodeData.blur.value,
      visible: true,
    });
  }
  if (
    nodeData.backgroundBlur &&
    !nodeData.backgroundBlur.hidden &&
    typeof nodeData.backgroundBlur.value === 'number' &&
    nodeData.backgroundBlur.value > 0
  ) {
    effects.push({
      type: 'BACKGROUND_BLUR',
      radius: nodeData.backgroundBlur.value,
      visible: true,
    });
  }
  return effects;
}

const BLEND_MODE_MAP = {
  normal: 'NORMAL',
  darken: 'DARKEN',
  multiply: 'MULTIPLY',
  'color-burn': 'COLOR_BURN',
  lighten: 'LIGHTEN',
  screen: 'SCREEN',
  'color-dodge': 'COLOR_DODGE',
  overlay: 'OVERLAY',
  'soft-light': 'SOFT_LIGHT',
  'hard-light': 'HARD_LIGHT',
  difference: 'DIFFERENCE',
  exclusion: 'EXCLUSION',
  hue: 'HUE',
  saturation: 'SATURATION',
  color: 'COLOR',
  luminosity: 'LUMINOSITY',
};

function mapBlendMode(mode) {
  return BLEND_MODE_MAP[mode] || 'NORMAL';
}

function mapFontStyle(fontWeight, fontStyle) {
  const wStr = String(fontWeight || '400').trim().toLowerCase();
  const weightMap = {
    '100': 'Thin',
    thin: 'Thin',
    '200': 'ExtraLight',
    extralight: 'ExtraLight',
    'extra-light': 'ExtraLight',
    '300': 'Light',
    light: 'Light',
    '400': 'Regular',
    normal: 'Regular',
    regular: 'Regular',
    '500': 'Medium',
    medium: 'Medium',
    '600': 'SemiBold',
    semibold: 'SemiBold',
    'semi-bold': 'SemiBold',
    '700': 'Bold',
    bold: 'Bold',
    '800': 'ExtraBold',
    extrabold: 'ExtraBold',
    'extra-bold': 'ExtraBold',
    '900': 'Black',
    black: 'Black',
  };
  const base = weightMap[wStr] || 'Regular';
  const isItalic = String(fontStyle || '').toLowerCase() === 'italic';
  if (isItalic) {
    return base === 'Regular' ? 'Italic' : base + ' Italic';
  }
  return base;
}

function mapJustifyToFigma(justify) {
  if (justify === 'center') return 'CENTER';
  if (justify === 'end') return 'MAX';
  if (justify === 'space-between' || justify === 'space-around' || justify === 'space-evenly') {
    return 'SPACE_BETWEEN';
  }
  return 'MIN';
}

function mapAlignToFigma(align) {
  if (align === 'center') return 'CENTER';
  if (align === 'end') return 'MAX';
  return 'MIN';
}

function applyCornerRadii(node, data) {
  if (!('cornerRadius' in node)) return;
  const hasIndividual =
    typeof data.borderRadiusTopLeft === 'number' ||
    typeof data.borderRadiusTopRight === 'number' ||
    typeof data.borderRadiusBottomRight === 'number' ||
    typeof data.borderRadiusBottomLeft === 'number';

  if (hasIndividual && 'topLeftRadius' in node) {
    const base = typeof data.borderRadius === 'number' ? data.borderRadius : 0;
    node.topLeftRadius = typeof data.borderRadiusTopLeft === 'number' ? data.borderRadiusTopLeft : base;
    node.topRightRadius = typeof data.borderRadiusTopRight === 'number' ? data.borderRadiusTopRight : base;
    node.bottomRightRadius =
      typeof data.borderRadiusBottomRight === 'number' ? data.borderRadiusBottomRight : base;
    node.bottomLeftRadius =
      typeof data.borderRadiusBottomLeft === 'number' ? data.borderRadiusBottomLeft : base;
  } else if (typeof data.borderRadius === 'number' && data.borderRadius > 0) {
    node.cornerRadius = data.borderRadius;
  }
}

function createFontResolver(fallbackFamily, warnings) {
  const loaded = new Map();
  const warned = new Set();

  async function tryLoad(family, style) {
    const key = family + '::' + style;
    if (loaded.has(key)) {
      return loaded.get(key);
    }
    try {
      const fontName = { family: family, style: style };
      await figma.loadFontAsync(fontName);
      loaded.set(key, fontName);
      return fontName;
    } catch (_err) {
      loaded.set(key, null);
      return null;
    }
  }

  return async function resolveFont(family, weight, fontStyle) {
    const targetFamily = family || fallbackFamily || 'Inter';
    const targetStyle = mapFontStyle(weight, fontStyle);

    let result = await tryLoad(targetFamily, targetStyle);
    if (result) return result;

    if (targetStyle !== 'Regular') {
      result = await tryLoad(targetFamily, 'Regular');
      if (result) return result;
    }

    const fbFamily = fallbackFamily || 'Inter';
    if (fbFamily !== targetFamily) {
      result = await tryLoad(fbFamily, targetStyle);
      if (!result && targetStyle !== 'Regular') {
        result = await tryLoad(fbFamily, 'Regular');
      }
      if (result) {
        const warnKey = targetFamily + '->' + fbFamily;
        if (!warned.has(warnKey)) {
          warned.add(warnKey);
          warnings.push('Font "' + targetFamily + '" unavailable; used "' + fbFamily + '".');
        }
        return result;
      }
    }

    const interFallback = await tryLoad('Inter', 'Regular');
    if (interFallback) {
      if (!warned.has(targetFamily + '->Inter')) {
        warned.add(targetFamily + '->Inter');
        warnings.push('Font "' + targetFamily + '" unavailable; fell back to "Inter Regular".');
      }
      return interFallback;
    }

    throw new Error('Failed to load fallback font "Inter Regular".');
  };
}

function applyChildLayoutProps(node, data, parentFlex) {
  const lc = data.layoutChild;
  if (!parentFlex) {
    node.x = typeof data.x === 'number' ? data.x : 0;
    node.y = typeof data.y === 'number' ? data.y : 0;
    return;
  }

  if (lc && lc.absolute) {
    if ('layoutPositioning' in node) {
      node.layoutPositioning = 'ABSOLUTE';
    }
    node.x = typeof data.x === 'number' ? data.x : 0;
    node.y = typeof data.y === 'number' ? data.y : 0;
  }

  const canHug = node.type === 'TEXT' || (node.type === 'FRAME' && node.layoutMode !== 'NONE');

  if (lc && 'layoutSizingHorizontal' in node) {
    if (lc.horizontalSizing === 'fill') {
      node.layoutSizingHorizontal = 'FILL';
    } else if (lc.horizontalSizing === 'auto' && canHug) {
      node.layoutSizingHorizontal = 'HUG';
    } else {
      node.layoutSizingHorizontal = 'FIXED';
    }
  }

  if (lc && 'layoutSizingVertical' in node) {
    if (lc.verticalSizing === 'fill') {
      node.layoutSizingVertical = 'FILL';
    } else if (lc.verticalSizing === 'auto' && canHug) {
      node.layoutSizingVertical = 'HUG';
    } else {
      node.layoutSizingVertical = 'FIXED';
    }
  }

  if (lc && lc.alignSelf === 'stretch' && 'layoutAlign' in node) {
    node.layoutAlign = 'STRETCH';
  }
}

async function importPenpotDocument(payload, options) {
  if (!payload || !Array.isArray(payload.nodes)) {
    throw new Error('Invalid Penpot JSON: expected an object with a "nodes" array.');
  }

  const opts = Object.assign(
    {
      fallbackFont: 'Inter',
      createVariables: true,
      zoomToFit: true,
    },
    options || {},
  );

  const warnings = [];
  const stats = {
    frames: 0,
    shapes: 0,
    texts: 0,
    svgs: 0,
    variables: 0,
  };

  const resolveFont = createFontResolver(opts.fallbackFont, warnings);

  if (opts.createVariables && Array.isArray(payload.colors) && payload.colors.length > 0 && figma.variables) {
    try {
      const collections = await figma.variables.getLocalVariableCollectionsAsync();
      let collection = null;
      for (let i = 0; i < collections.length; i++) {
        if (collections[i].name === 'Penpot Colors') {
          collection = collections[i];
          break;
        }
      }
      if (!collection) {
        collection = figma.variables.createVariableCollection('Penpot Colors');
      }
      const modeId = collection.defaultModeId;
      const existingVars = await figma.variables.getLocalVariablesAsync('COLOR');
      const existingNames = new Set();
      for (let i = 0; i < existingVars.length; i++) {
        if (existingVars[i].variableCollectionId === collection.id) {
          existingNames.add(existingVars[i].name);
        }
      }

      for (let i = 0; i < payload.colors.length; i++) {
        const c = payload.colors[i];
        if (!c || !c.color) continue;
        const varName = (c.path ? c.path + '/' : '') + (c.name || 'Color ' + (i + 1));
        if (existingNames.has(varName)) continue;
        const rgb = hexToRgb(c.color);
        const alpha = typeof c.opacity === 'number' ? c.opacity : 1;
        const variable = figma.variables.createVariable(varName, collection, 'COLOR');
        variable.setValueForMode(modeId, {
          r: rgb.r,
          g: rgb.g,
          b: rgb.b,
          a: Math.max(0, Math.min(1, rgb.a * alpha)),
        });
        existingNames.add(varName);
        stats.variables += 1;
      }
    } catch (err) {
      warnings.push('Skipped color variables: ' + (err && err.message ? err.message : String(err)));
    }
  }

  async function buildNode(data, parent, parentFlex) {
    let node = null;
    const width = Math.max(1, typeof data.width === 'number' ? data.width : 100);
    const height = Math.max(1, typeof data.height === 'number' ? data.height : 100);

    if (data.type === 'board' || data.type === 'frame' || data.type === 'group') {
      const frame = figma.createFrame();
      node = frame;
      stats.frames += 1;
      frame.resize(width, height);
      frame.clipsContent = data.type === 'group' ? false : Boolean(data.clipContent);
      frame.fills = data.type === 'group' ? [] : mapFills(data.fills);
      if (data.type !== 'group') {
        mapStrokes(data.strokes, frame);
      }
      applyCornerRadii(frame, data);

      const flex = data.flex || null;
      if (flex) {
        const isColumn = flex.dir === 'column' || flex.dir === 'column-reverse';
        frame.layoutMode = isColumn ? 'VERTICAL' : 'HORIZONTAL';
        frame.itemSpacing = isColumn
          ? typeof flex.rowGap === 'number'
            ? flex.rowGap
            : 0
          : typeof flex.columnGap === 'number'
            ? flex.columnGap
            : 0;
        if (flex.wrap === 'wrap') {
          frame.layoutWrap = 'WRAP';
          frame.counterAxisSpacing = isColumn
            ? typeof flex.columnGap === 'number'
              ? flex.columnGap
              : 0
            : typeof flex.rowGap === 'number'
              ? flex.rowGap
              : 0;
        }
        frame.paddingTop = typeof flex.topPadding === 'number' ? flex.topPadding : 0;
        frame.paddingRight = typeof flex.rightPadding === 'number' ? flex.rightPadding : 0;
        frame.paddingBottom = typeof flex.bottomPadding === 'number' ? flex.bottomPadding : 0;
        frame.paddingLeft = typeof flex.leftPadding === 'number' ? flex.leftPadding : 0;
        frame.primaryAxisAlignItems = mapJustifyToFigma(flex.justifyContent);
        frame.counterAxisAlignItems = mapAlignToFigma(flex.alignItems);
      }

      parent.appendChild(frame);

      if (flex) {
        frame.layoutSizingHorizontal = flex.horizontalSizing === 'auto' ? 'HUG' : 'FIXED';
        frame.layoutSizingVertical = flex.verticalSizing === 'auto' ? 'HUG' : 'FIXED';
      }

      if (Array.isArray(data.children) && data.children.length > 0) {
        const isReverse = flex && (flex.dir === 'row-reverse' || flex.dir === 'column-reverse');
        const ordered = isReverse ? data.children.slice().reverse() : data.children;
        for (let i = 0; i < ordered.length; i++) {
          await buildNode(ordered[i], frame, flex);
        }
      }
    } else if (data.type === 'text') {
      const textNode = figma.createText();
      node = textNode;
      stats.texts += 1;
      const t = data.text || {};
      const fontName = await resolveFont(t.fontFamily, t.fontWeight, t.fontStyle);
      textNode.fontName = fontName;

      const fontSize = parseFloat(t.fontSize);
      textNode.fontSize = Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 14;

      textNode.characters = typeof t.characters === 'string' ? t.characters : '';

      const lh = parseFloat(t.lineHeight);
      if (Number.isFinite(lh) && lh > 0) {
        textNode.lineHeight = { unit: 'PERCENT', value: lh * 100 };
      }

      const ls = parseFloat(t.letterSpacing);
      if (Number.isFinite(ls) && ls !== 0) {
        textNode.letterSpacing = { unit: 'PIXELS', value: ls };
      }

      if (t.align === 'center') textNode.textAlignHorizontal = 'CENTER';
      else if (t.align === 'right') textNode.textAlignHorizontal = 'RIGHT';
      else if (t.align === 'justify') textNode.textAlignHorizontal = 'JUSTIFIED';
      else textNode.textAlignHorizontal = 'LEFT';

      if (t.verticalAlign === 'center') textNode.textAlignVertical = 'CENTER';
      else if (t.verticalAlign === 'bottom') textNode.textAlignVertical = 'BOTTOM';
      else textNode.textAlignVertical = 'TOP';

      if (t.textTransform === 'uppercase') textNode.textCase = 'UPPER';
      else if (t.textTransform === 'lowercase') textNode.textCase = 'LOWER';
      else if (t.textTransform === 'capitalize') textNode.textCase = 'TITLE';

      if (t.textDecoration === 'underline') textNode.textDecoration = 'UNDERLINE';
      else if (t.textDecoration === 'line-through') textNode.textDecoration = 'STRIKETHROUGH';

      if (t.growType === 'auto-width') {
        textNode.textAutoResize = 'WIDTH_AND_HEIGHT';
      } else if (t.growType === 'auto-height') {
        textNode.resize(width, height);
        textNode.textAutoResize = 'HEIGHT';
      } else {
        textNode.resize(width, height);
        textNode.textAutoResize = 'NONE';
      }

      const textFills = mapFills(data.fills);
      if (textFills.length > 0) {
        textNode.fills = textFills;
      }
      mapStrokes(data.strokes, textNode);
      parent.appendChild(textNode);
    } else if (data.type === 'ellipse') {
      const ellipse = figma.createEllipse();
      node = ellipse;
      stats.shapes += 1;
      ellipse.resize(width, height);
      ellipse.fills = mapFills(data.fills);
      mapStrokes(data.strokes, ellipse);
      parent.appendChild(ellipse);
    } else if ((data.type === 'path' || data.type === 'boolean' || data.type === 'svg-raw') && data.svg) {
      let svgNode = null;
      try {
        svgNode = figma.createNodeFromSvg(data.svg);
        svgNode.resize(width, height);
        stats.svgs += 1;
      } catch (_err) {
        svgNode = null;
      }
      if (svgNode) {
        node = svgNode;
        parent.appendChild(svgNode);
      } else {
        const fallbackRect = figma.createRectangle();
        node = fallbackRect;
        stats.shapes += 1;
        fallbackRect.resize(width, height);
        fallbackRect.fills = mapFills(data.fills);
        mapStrokes(data.strokes, fallbackRect);
        parent.appendChild(fallbackRect);
        warnings.push('SVG parse fallback to rectangle for "' + (data.name || data.type) + '".');
      }
    } else {
      const rect = figma.createRectangle();
      node = rect;
      stats.shapes += 1;
      rect.resize(width, height);
      rect.fills = mapFills(data.fills);
      mapStrokes(data.strokes, rect);
      applyCornerRadii(rect, data);
      parent.appendChild(rect);
    }

    node.name = data.name || data.type || 'Layer';
    if (typeof data.opacity === 'number') {
      node.opacity = Math.max(0, Math.min(1, data.opacity));
    }
    if (typeof data.visible === 'boolean') {
      node.visible = data.visible;
    }
    if ('blendMode' in node && data.blendMode) {
      node.blendMode = mapBlendMode(data.blendMode);
    }
    const effects = mapEffects(data);
    if (effects.length > 0 && 'effects' in node) {
      node.effects = effects;
    }

    applyChildLayoutProps(node, data, parentFlex);

    if (typeof data.rotation === 'number' && data.rotation !== 0 && 'rotation' in node) {
      node.rotation = -data.rotation;
    }

    return node;
  }

  const createdRoots = [];
  for (let i = 0; i < payload.nodes.length; i++) {
    const rootNode = await buildNode(payload.nodes[i], figma.currentPage, null);
    createdRoots.push(rootNode);
  }

  if (createdRoots.length > 0) {
    figma.currentPage.selection = createdRoots;
    if (opts.zoomToFit && figma.viewport && typeof figma.viewport.scrollAndZoomIntoView === 'function') {
      figma.viewport.scrollAndZoomIntoView(createdRoots);
    }
  }

  return { stats: stats, warnings: warnings, count: createdRoots.length };
}

if (typeof figma !== 'undefined' && figma && figma.ui) {
  figma.showUI(__html__, { width: 420, height: 580, themeColors: true });

  figma.ui.onmessage = async function (msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'close') {
      figma.closePlugin();
      return;
    }
    if (msg.type === 'import-penpot') {
      try {
        const result = await importPenpotDocument(msg.payload, msg.options);
        figma.ui.postMessage({
          type: 'import-done',
          stats: result.stats,
          warnings: result.warnings,
          count: result.count,
        });
      } catch (err) {
        figma.ui.postMessage({
          type: 'import-error',
          message: err && err.message ? err.message : String(err),
        });
      }
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    hexToRgb: hexToRgb,
    toGradientTransform: toGradientTransform,
    mapFills: mapFills,
    mapEffects: mapEffects,
    mapFontStyle: mapFontStyle,
    importPenpotDocument: importPenpotDocument,
  };
}
