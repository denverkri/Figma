// =============================================================================
// Juisci Design System 5.0 — Button Component Creator
// Figma Plugin (API 1.0.0)
//
// Creates a full Button component set with:
//   • Styles   : Primary, Secondary, Ghost
//   • Colors   : Brand, Destructive, Warning, Success
//   • Sizes    : SM, MD, LG
//   • States   : Default, Hover, Pressed, Focused, Disabled, Loading
//   • Types    : Text (with optional leading icon), IconOnly
//
// Tokens are bound to Figma Variables when they exist in the file.
// Hex fallbacks are used otherwise.
//
// Run from: Figma > Plugins > Development > Run last plugin
// =============================================================================

// ---------------------------------------------------------------------------
// SEMANTIC TOKEN → HEX FALLBACK MAP
// (mirrors the Juisci token system)
// ---------------------------------------------------------------------------
var TOKENS = {
  // Surfaces
  'surface.brand.faint':     '#EBFAF4',
  'surface.brand.medium':    '#2EBD82',
  'surface.brand.strong':    '#178158',
  'surface.brand.bolder':    '#116544',
  'surface.accent.faint':    '#F2FAE6',
  'surface.accent.medium':   '#7CC83B',
  'surface.accent.strong':   '#68AC2D',
  'surface.accent.bolder':   '#538F22',
  'surface.danger.faint':    '#FFEDED',
  'surface.danger.medium':   '#E84949',
  'surface.danger.strong':   '#BA1A1A',
  'surface.warning.faint':   '#FFF8EC',
  'surface.warning.medium':  '#F5A623',
  'surface.warning.strong':  '#D98B10',
  'surface.disabled':        '#F1F3F4',
  'surface.white':           '#FBF9F5',
  // Text
  'text.inverse':            '#FBF9F5',
  'text.disabled':           '#C5CBD3',
  'text.bolder':             '#0F1825',
  'text.strong':             '#1A2737',
  'text.medium':             '#475569',
  'text.subtle':             '#7E8DA0',
  'text.brand.strong':       '#178158',
  'text.brand.medium':       '#1F9F6C',
  'text.accent.strong':      '#538F22',
  'text.accent.medium':      '#68AC2D',
  'text.danger.strong':      '#BA1A1A',
  'text.danger.medium':      '#D13030',
  'text.warning.strong':     '#B87408',
  'text.warning.medium':     '#D98B10',
  // Borders
  'border.brand.medium':     '#1F9F6C',
  'border.brand.strong':     '#178158',
  'border.accent.medium':    '#7CC83B',
  'border.accent.strong':    '#68AC2D',
  'border.danger.medium':    '#E84949',
  'border.danger.strong':    '#BA1A1A',
  'border.warning.medium':   '#F5A623',
  'border.warning.strong':   '#D98B10',
  'border.disabled':         '#E2E5E9',
};

// ---------------------------------------------------------------------------
// SIZE SYSTEM (from layout tokens)
// ---------------------------------------------------------------------------
var SIZES = {
  SM: {
    paddingH:    12,  // padding.lg
    paddingV:    6,   // padding.sm
    gap:         6,   // gap.sm
    radius:      6,   // radius.md
    fontSize:    14,
    lineHeight:  20,
    fontStyle:   'Medium',
    iconSize:    16,  // size.md
    height:      32,
  },
  MD: {
    paddingH:    16,  // padding.xl
    paddingV:    8,   // padding.md
    gap:         8,   // gap.md
    radius:      8,   // radius.lg
    fontSize:    14,
    lineHeight:  20,
    fontStyle:   'Medium',
    iconSize:    20,  // size.lg
    height:      40,
  },
  LG: {
    paddingH:    24,  // padding.2xl
    paddingV:    12,  // padding.lg
    gap:         8,   // gap.md
    radius:      8,   // radius.lg
    fontSize:    16,
    lineHeight:  24,
    fontStyle:   'SemiBold',
    iconSize:    24,  // size.xl
    height:      48,
  },
};

// ---------------------------------------------------------------------------
// VARIANT COLOR MATRIX  (style × color × state)
// bg / text / border are semantic token names (or raw hex for pressed states)
// ---------------------------------------------------------------------------
var VARIANT_COLORS = {
  Primary: {
    Brand: {
      Default:  { bg: 'surface.brand.strong',  text: 'text.inverse',       border: null },
      Hover:    { bg: 'surface.brand.bolder',  text: 'text.inverse',       border: null },
      Pressed:  { bg: '#0B4930',               text: 'text.inverse',       border: null },
      Focused:  { bg: 'surface.brand.strong',  text: 'text.inverse',       border: 'border.brand.strong',   focusRing: true },
      Disabled: { bg: 'surface.disabled',      text: 'text.disabled',      border: null },
      Loading:  { bg: 'surface.brand.strong',  text: 'text.inverse',       border: null,  isLoading: true },
    },
    Destructive: {
      Default:  { bg: 'surface.danger.strong', text: 'text.inverse',       border: null },
      Hover:    { bg: '#D13030',               text: 'text.inverse',       border: null },
      Pressed:  { bg: '#9B0000',               text: 'text.inverse',       border: null },
      Focused:  { bg: 'surface.danger.strong', text: 'text.inverse',       border: 'border.danger.strong',  focusRing: true },
      Disabled: { bg: 'surface.disabled',      text: 'text.disabled',      border: null },
      Loading:  { bg: 'surface.danger.strong', text: 'text.inverse',       border: null,  isLoading: true },
    },
    Warning: {
      Default:  { bg: 'surface.warning.strong',text: 'text.inverse',       border: null },
      Hover:    { bg: 'surface.warning.medium',text: 'text.inverse',       border: null },
      Pressed:  { bg: '#995F06',               text: 'text.inverse',       border: null },
      Focused:  { bg: 'surface.warning.strong',text: 'text.inverse',       border: 'border.warning.strong', focusRing: true },
      Disabled: { bg: 'surface.disabled',      text: 'text.disabled',      border: null },
      Loading:  { bg: 'surface.warning.strong',text: 'text.inverse',       border: null,  isLoading: true },
    },
    Success: {
      Default:  { bg: 'surface.accent.strong', text: 'text.inverse',       border: null },
      Hover:    { bg: 'surface.accent.bolder', text: 'text.inverse',       border: null },
      Pressed:  { bg: '#3E7218',               text: 'text.inverse',       border: null },
      Focused:  { bg: 'surface.accent.strong', text: 'text.inverse',       border: 'border.accent.strong',  focusRing: true },
      Disabled: { bg: 'surface.disabled',      text: 'text.disabled',      border: null },
      Loading:  { bg: 'surface.accent.strong', text: 'text.inverse',       border: null,  isLoading: true },
    },
  },

  Secondary: {
    Brand: {
      Default:  { bg: null,                    text: 'text.brand.strong',  border: 'border.brand.medium' },
      Hover:    { bg: 'surface.brand.faint',   text: 'text.brand.strong',  border: 'border.brand.medium' },
      Pressed:  { bg: '#C8F0DF',               text: 'text.brand.strong',  border: 'border.brand.strong' },
      Focused:  { bg: null,                    text: 'text.brand.strong',  border: 'border.brand.strong',   focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: 'border.disabled' },
      Loading:  { bg: null,                    text: 'text.brand.strong',  border: 'border.brand.medium',   isLoading: true },
    },
    Destructive: {
      Default:  { bg: null,                    text: 'text.danger.strong', border: 'border.danger.medium' },
      Hover:    { bg: 'surface.danger.faint',  text: 'text.danger.strong', border: 'border.danger.medium' },
      Pressed:  { bg: '#FFDADA',               text: 'text.danger.strong', border: 'border.danger.strong' },
      Focused:  { bg: null,                    text: 'text.danger.strong', border: 'border.danger.strong',  focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: 'border.disabled' },
      Loading:  { bg: null,                    text: 'text.danger.strong', border: 'border.danger.medium',  isLoading: true },
    },
    Warning: {
      Default:  { bg: null,                    text: 'text.warning.strong',border: 'border.warning.medium' },
      Hover:    { bg: 'surface.warning.faint', text: 'text.warning.strong',border: 'border.warning.medium' },
      Pressed:  { bg: '#FFE8B8',               text: 'text.warning.medium',border: 'border.warning.strong' },
      Focused:  { bg: null,                    text: 'text.warning.strong',border: 'border.warning.strong', focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: 'border.disabled' },
      Loading:  { bg: null,                    text: 'text.warning.strong',border: 'border.warning.medium', isLoading: true },
    },
    Success: {
      Default:  { bg: null,                    text: 'text.accent.strong', border: 'border.accent.medium' },
      Hover:    { bg: 'surface.accent.faint',  text: 'text.accent.strong', border: 'border.accent.medium' },
      Pressed:  { bg: '#D8EFC4',               text: 'text.accent.strong', border: 'border.accent.strong' },
      Focused:  { bg: null,                    text: 'text.accent.strong', border: 'border.accent.strong',  focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: 'border.disabled' },
      Loading:  { bg: null,                    text: 'text.accent.strong', border: 'border.accent.medium',  isLoading: true },
    },
  },

  Ghost: {
    Brand: {
      Default:  { bg: null,                    text: 'text.brand.strong',  border: null },
      Hover:    { bg: 'surface.brand.faint',   text: 'text.brand.strong',  border: null },
      Pressed:  { bg: '#C8F0DF',               text: 'text.brand.strong',  border: null },
      Focused:  { bg: null,                    text: 'text.brand.strong',  border: 'border.brand.strong',   focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: null },
      Loading:  { bg: null,                    text: 'text.brand.strong',  border: null,  isLoading: true },
    },
    Destructive: {
      Default:  { bg: null,                    text: 'text.danger.strong', border: null },
      Hover:    { bg: 'surface.danger.faint',  text: 'text.danger.strong', border: null },
      Pressed:  { bg: '#FFDADA',               text: 'text.danger.strong', border: null },
      Focused:  { bg: null,                    text: 'text.danger.strong', border: 'border.danger.strong',  focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: null },
      Loading:  { bg: null,                    text: 'text.danger.strong', border: null,  isLoading: true },
    },
    Warning: {
      Default:  { bg: null,                    text: 'text.warning.strong',border: null },
      Hover:    { bg: 'surface.warning.faint', text: 'text.warning.strong',border: null },
      Pressed:  { bg: '#FFE8B8',               text: 'text.warning.medium',border: null },
      Focused:  { bg: null,                    text: 'text.warning.strong',border: 'border.warning.strong', focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: null },
      Loading:  { bg: null,                    text: 'text.warning.strong',border: null,  isLoading: true },
    },
    Success: {
      Default:  { bg: null,                    text: 'text.accent.strong', border: null },
      Hover:    { bg: 'surface.accent.faint',  text: 'text.accent.strong', border: null },
      Pressed:  { bg: '#D8EFC4',               text: 'text.accent.strong', border: null },
      Focused:  { bg: null,                    text: 'text.accent.strong', border: 'border.accent.strong',  focusRing: true },
      Disabled: { bg: null,                    text: 'text.disabled',      border: null },
      Loading:  { bg: null,                    text: 'text.accent.strong', border: null,  isLoading: true },
    },
  },
};

// ---------------------------------------------------------------------------
// MAIN (async IIFE)
// ---------------------------------------------------------------------------
(async function main() {
  try {
    // 1. Load required fonts
    await figma.loadFontAsync({ family: 'DM Sans', style: 'Medium' });
    await figma.loadFontAsync({ family: 'DM Sans', style: 'SemiBold' });
  } catch (e) {
    // If DM Sans isn't available fall back to Inter
    await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Semi Bold' });
  }

  // 2. Build variable lookup map (name → VariableNode)
  var varsByName = {};
  try {
    var allVars = await figma.variables.getLocalVariablesAsync();
    allVars.forEach(function(v) { varsByName[v.name] = v; });
  } catch (_) {}

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
    };
  }

  // Resolve a token name or raw hex → hex string
  function resolveHex(tokenOrHex) {
    if (!tokenOrHex) return null;
    return TOKENS[tokenOrHex] || tokenOrHex;
  }

  // Create a solid paint, bound to a Figma Variable when possible
  function makePaint(tokenOrHex, opacity) {
    if (opacity === undefined) opacity = 1;
    var hex = resolveHex(tokenOrHex);
    if (!hex) return null;
    var paint = { type: 'SOLID', color: hexToRgb(hex), opacity: opacity };
    var v = varsByName[tokenOrHex];
    if (v) {
      try {
        paint = figma.variables.setBoundVariableForPaint(paint, 'color', v);
      } catch (_) {}
    }
    return paint;
  }

  function applyFill(node, tokenOrHex) {
    if (!tokenOrHex) { node.fills = []; return; }
    var paint = makePaint(tokenOrHex);
    node.fills = paint ? [paint] : [];
  }

  function applyStroke(node, tokenOrHex, weight) {
    if (!tokenOrHex) { node.strokes = []; node.strokeWeight = 0; return; }
    var paint = makePaint(tokenOrHex);
    node.strokes = paint ? [paint] : [];
    node.strokeWeight = weight || 1;
    node.strokeAlign = 'INSIDE';
  }

  // Try to bind a float property to a Figma Variable
  function bindVar(node, figmaProp, tokenName) {
    var v = varsByName[tokenName];
    if (v) {
      try { node.setBoundVariable(figmaProp, v); } catch (_) {}
    }
  }

  // Create a simple rounded-rectangle icon placeholder
  function makeIconPlaceholder(size, tokenOrHex) {
    var frame = figma.createFrame();
    frame.name = 'icon';
    frame.resize(size, size);
    frame.fills = [];
    frame.strokes = [];
    frame.cornerRadius = 2;

    // Plus/cross shape as two rounded rectangles
    var hex = resolveHex(tokenOrHex) || '#FFFFFF';
    var color = hexToRgb(hex);
    var thickness = Math.max(1.5, size * 0.1);
    var barLength = size * 0.55;
    var offset = (size - barLength) / 2;

    var h = figma.createRectangle();
    h.resize(barLength, thickness);
    h.x = offset;
    h.y = (size - thickness) / 2;
    h.cornerRadius = thickness / 2;
    h.fills = [{ type: 'SOLID', color: color }];
    h.strokes = [];

    var vBar = figma.createRectangle();
    vBar.resize(thickness, barLength);
    vBar.x = (size - thickness) / 2;
    vBar.y = offset;
    vBar.cornerRadius = thickness / 2;
    vBar.fills = [{ type: 'SOLID', color: color }];
    vBar.strokes = [];

    frame.appendChild(h);
    frame.appendChild(vBar);
    return frame;
  }

  // Create a simple spinner arc for Loading state
  function makeSpinner(size, tokenOrHex) {
    var ellipse = figma.createEllipse();
    ellipse.name = 'spinner';
    ellipse.resize(size, size);
    ellipse.fills = [];
    var hex = resolveHex(tokenOrHex) || '#FFFFFF';
    ellipse.strokes = [{ type: 'SOLID', color: hexToRgb(hex) }];
    ellipse.strokeWeight = Math.max(1.5, size * 0.1);
    // 3/4 arc
    ellipse.arcData = { startingAngle: 0, endingAngle: Math.PI * 1.5, innerRadius: 0 };
    return ellipse;
  }

  // ---------------------------------------------------------------------------
  // COMPONENT FACTORY
  // ---------------------------------------------------------------------------
  function createVariant(style, color, size, state, type) {
    var s = SIZES[size];
    var conf = VARIANT_COLORS[style][color][state];
    var isIconOnly = (type === 'IconOnly');

    var comp = figma.createComponent();
    comp.name = [
      'Style=' + style,
      'Color=' + color,
      'Size=' + size,
      'State=' + state,
      'Type=' + type,
    ].join(', ');

    // ── Auto Layout ──────────────────────────────────────────────────────────
    comp.layoutMode = 'HORIZONTAL';
    comp.primaryAxisAlignItems = 'CENTER';
    comp.counterAxisAlignItems = 'CENTER';
    comp.itemSpacing = s.gap;

    if (isIconOnly) {
      // Square, fixed dimensions
      comp.primaryAxisSizingMode = 'FIXED';
      comp.counterAxisSizingMode = 'FIXED';
      comp.resize(s.height, s.height);
      comp.paddingLeft = comp.paddingRight = s.paddingV;
      comp.paddingTop  = comp.paddingBottom = s.paddingV;
    } else {
      // Hug width, fixed height
      comp.primaryAxisSizingMode  = 'HUG';
      comp.counterAxisSizingMode  = 'FIXED';
      comp.resize(160, s.height);   // width is placeholder; HUG takes over
      comp.paddingLeft  = comp.paddingRight  = s.paddingH;
      comp.paddingTop   = comp.paddingBottom = s.paddingV;
    }

    // ── Corner Radius ─────────────────────────────────────────────────────────
    comp.cornerRadius = s.radius;

    // ── Background ────────────────────────────────────────────────────────────
    applyFill(comp, conf.bg);

    // ── Border ────────────────────────────────────────────────────────────────
    applyStroke(comp, conf.border, 1);

    // ── Focus Ring (drop-shadow effect) ───────────────────────────────────────
    if (conf.focusRing && conf.border) {
      var ringHex = resolveHex(conf.border) || '#178158';
      var rgbRing = hexToRgb(ringHex);
      comp.effects = [{
        type: 'DROP_SHADOW',
        color: { r: rgbRing.r, g: rgbRing.g, b: rgbRing.b, a: 0.45 },
        offset: { x: 0, y: 0 },
        radius: 0,
        spread: 3,
        visible: true,
        blendMode: 'NORMAL',
      }];
    }

    // ── Children ─────────────────────────────────────────────────────────────
    if (isIconOnly) {
      var iconNode = makeIconPlaceholder(s.iconSize, conf.text);
      comp.appendChild(iconNode);

    } else {
      // Leading icon (Type=WithIcon only)
      if (type === 'WithIcon') {
        var leadIcon = makeIconPlaceholder(s.iconSize, conf.text);
        leadIcon.name = 'iconLeading';
        comp.appendChild(leadIcon);
      }

      // Loading spinner
      if (conf.isLoading) {
        var spinnerNode = makeSpinner(s.iconSize, conf.text);
        comp.appendChild(spinnerNode);
      }

      // Label
      var label = figma.createText();
      label.name = 'labelText';
      label.characters = 'Button';
      label.fontSize = s.fontSize;
      label.lineHeight = { value: s.lineHeight, unit: 'PIXELS' };
      label.textAlignHorizontal = 'CENTER';
      label.textAlignVertical   = 'CENTER';
      label.layoutSizingHorizontal = 'HUG';
      label.layoutSizingVertical   = 'HUG';

      // Font
      var fontFamily = 'DM Sans';
      try {
        label.fontName = { family: fontFamily, style: s.fontStyle };
      } catch (_) {
        label.fontName = { family: 'Inter', style: s.fontStyle === 'SemiBold' ? 'Semi Bold' : 'Medium' };
      }

      // Text color
      var textHex = resolveHex(conf.text) || '#FFFFFF';
      var textPaint = { type: 'SOLID', color: hexToRgb(textHex) };
      var textVar = varsByName[conf.text];
      if (textVar) {
        try {
          textPaint = figma.variables.setBoundVariableForPaint(textPaint, 'color', textVar);
        } catch (_) {}
      }
      label.fills = [textPaint];

      comp.appendChild(label);
    }

    return comp;
  }

  // ---------------------------------------------------------------------------
  // BUILD ALL VARIANTS
  // ---------------------------------------------------------------------------
  var STYLES = ['Primary', 'Secondary', 'Ghost'];
  var COLORS = ['Brand', 'Destructive', 'Warning', 'Success'];
  var SIZE_KEYS = ['SM', 'MD', 'LG'];
  var STATES = ['Default', 'Hover', 'Pressed', 'Focused', 'Disabled', 'Loading'];
  var TYPES  = ['Text', 'WithIcon', 'IconOnly'];

  var allComponents = [];

  STYLES.forEach(function(style) {
    COLORS.forEach(function(color) {
      SIZE_KEYS.forEach(function(size) {
        STATES.forEach(function(state) {
          TYPES.forEach(function(type) {
            allComponents.push(createVariant(style, color, size, state, type));
          });
        });
      });
    });
  });

  // ---------------------------------------------------------------------------
  // ASSEMBLE COMPONENT SET
  // ---------------------------------------------------------------------------
  var page = figma.currentPage;
  var componentSet = figma.combineAsVariants(allComponents, page);
  componentSet.name = 'Button';

  // Visual padding inside the set frame
  componentSet.paddingLeft   = 32;
  componentSet.paddingRight  = 32;
  componentSet.paddingTop    = 32;
  componentSet.paddingBottom = 32;
  componentSet.itemSpacing   = 24;

  // Position near origin (or after existing content)
  componentSet.x = 0;
  componentSet.y = 0;

  // Scroll viewport to show the new component set
  figma.viewport.scrollAndZoomIntoView([componentSet]);

  figma.notify(
    '\u2705 Button component set created — ' +
    allComponents.length + ' variants (' +
    STYLES.length + ' styles \u00d7 ' +
    COLORS.length + ' colors \u00d7 ' +
    SIZE_KEYS.length + ' sizes \u00d7 ' +
    STATES.length + ' states \u00d7 ' +
    TYPES.length + ' types)',
    { timeout: 5000 }
  );

})().catch(function(err) {
  figma.notify('\u274C Error: ' + err.message, { error: true });
}).finally(function() {
  figma.closePlugin();
});
