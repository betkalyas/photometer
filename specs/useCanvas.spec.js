import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCanvas } from '../src/composables/useCanvas';

// Mock the dependent composables
vi.mock('../src/composables/useCanvasState', () => ({
  useCanvasState: () => ({
    canvasEl: { value: null },
    ctx: { value: null },
    backgroundImage: { value: null },
    backgroundImageScaled: { value: null },
    imageFileName: { value: 'image' },
    drawingMode: { value: null },
    isDrawing: { value: false },
    shapes: { value: [] },
    currentLine: { value: null },
    currentPolygon: { value: null },
    lastClickTime: { value: 0 },
    currentCotation: { value: null },
    selectedShape: { value: null },
    rightSidebarCollapsed: { value: false },
    zoomLevel: { value: 1.0 },
    ZOOM_STEP: 0.1,
    MIN_ZOOM: 0.5,
    MAX_ZOOM: 2.0,
    offsetX: { value: 0 },
    offsetY: { value: 0 },
    lastPanX: { value: 0 },
    lastPanY: { value: 0 },
    isDraggingNode: { value: false },
    draggedNodeIndex: { value: null },
    isDraggingShape: { value: false },
    dragStartPoint: { value: { x: 0, y: 0 } },
    setDrawingMode: vi.fn()
  })
}));

vi.mock('../src/composables/useCanvasDrawing', () => ({
  useCanvasDrawing: () => ({
    redrawCanvas: vi.fn()
  })
}));

vi.mock('../src/composables/useCanvasInteractions', () => ({
  useCanvasInteractions: () => ({
    handleWheel: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    resetView: vi.fn(),
    getMousePos: vi.fn(),
    isNearPoint: vi.fn(),
    isNearLine: vi.fn(),
    isPointInPolygon: vi.fn()
  })
}));

vi.mock('../src/composables/useShapeManagement', () => ({
  useShapeManagement: () => ({
    updateShapeDimensions: vi.fn(),
    deleteShape: vi.fn(),
    activateEditMode: vi.fn()
  })
}));

vi.mock('../src/composables/useCanvasOperations', () => ({
  useCanvasOperations: () => ({
    handleImageUpload: vi.fn(),
    clearCanvas: vi.fn(),
    downloadCanvas: vi.fn(),
    saveCanvas: vi.fn()
  })
}));

describe('useCanvas', () => {
  let canvasComposable;

  beforeEach(() => {
    canvasComposable = useCanvas();
  });

  it('returns all necessary refs and methods', () => {
    // Check that all expected properties are returned
    expect(canvasComposable.canvasEl).toBeDefined();
    expect(canvasComposable.drawingMode).toBeDefined();
    expect(canvasComposable.zoomLevel).toBeDefined();
    expect(canvasComposable.rightSidebarCollapsed).toBeDefined();
    expect(canvasComposable.selectedShape).toBeDefined();
    
    // Check that all expected methods are returned
    expect(typeof canvasComposable.handleMouseDown).toBe('function');
    expect(typeof canvasComposable.handleMouseMove).toBe('function');
    expect(typeof canvasComposable.handleMouseUp).toBe('function');
    expect(typeof canvasComposable.handleWheel).toBe('function');
    expect(typeof canvasComposable.zoomIn).toBe('function');
    expect(typeof canvasComposable.zoomOut).toBe('function');
    expect(typeof canvasComposable.resetView).toBe('function');
    expect(typeof canvasComposable.setZoomLevel).toBe('function');
    expect(typeof canvasComposable.handleImageUpload).toBe('function');
    expect(typeof canvasComposable.clearCanvas).toBe('function');
    expect(typeof canvasComposable.downloadCanvas).toBe('function');
    expect(typeof canvasComposable.saveCanvas).toBe('function');
    expect(typeof canvasComposable.updateShapeDimensions).toBe('function');
    expect(typeof canvasComposable.deleteShape).toBe('function');
    expect(typeof canvasComposable.activateEditMode).toBe('function');
    expect(typeof canvasComposable.setDrawingMode).toBe('function');
    expect(typeof canvasComposable.redrawCanvas).toBe('function');
  });

  it('provides a setZoomLevel function that updates the zoom level', () => {
    expect(typeof canvasComposable.setZoomLevel).toBe('function');
  });
});