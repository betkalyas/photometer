<template>
  <div class="canvas-fullscreen">
    <Toolbar
      :drawingMode="drawingMode"
      :zoomLevel="zoomLevel"
      :snapEnabled="snapEnabled"
      @update:drawingMode="setDrawingMode"
      @upload-image="handleImageUpload"
      @clear-canvas="clearCanvas"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-view="resetView"
      @download-canvas="downloadCanvas"
      @save-canvas="saveCanvas"
      @update:zoom-level="setZoomLevel"
      @update:snap-enabled="(val) => (snapEnabled.value = val)"
    />
    <div class="canvas-wrapper">
      <canvas
        ref="canvasEl"
        class="canvas-element"
        @mousedown="handleMouseDown"
        @mousemove="handleMouseMove"
        @mouseup="handleMouseUp"
        @wheel="handleWheel"
      ></canvas>
    </div>
    <div v-if="selectedShape && !rightSidebarCollapsed" class="floating-sidebar">
      <div class="sidebar-header">
        <a-button
          type="text"
          @click="rightSidebarCollapsed = true"
          class="close-button"
        >
          <CloseOutlined />
        </a-button>
      </div>
      <ShapeInfoSidebar
        :shape="selectedShape"
        @update:shape-dimensions="updateShapeDimensions"
        @delete-shape="deleteShape"
        @activate-edit-mode="activateEditMode"
        @update:shape-color="updateShapeColor"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch } from "vue";
import Toolbar from "./Toolbar.vue";
import ShapeInfoSidebar from "./ShapeInfoSidebar.vue";
import { CloseOutlined } from "@ant-design/icons-vue";
import { useCanvas } from "../composables/useCanvas";
import "../assets/css/canvas.css";

/**
 * Canvas Component
 *
 * This component provides a drawing canvas with support for multiple shape types:
 * - Lines
 * - Polygons
 * - Cotation (dimension lines)
 *
 * Features:
 * - Drawing modes for each shape type
 * - Shape selection and editing
 * - Zoom and pan functionality
 * - Image background support
 * - Snapping to existing shape nodes (start/end points)
 *
 * The component uses a composable architecture with the following main composables:
 * - useCanvasState: Manages all canvas state including shapes, drawing mode, and UI state
 * - useCanvasDrawing: Handles all canvas drawing operations
 * - useCanvasInteractions: Manages user interactions and event handling
 * - useShapeManagement: Handles shape selection, editing, and properties
 * - useCanvasOperations: Handles file operations like save, load, and export
 */
const {
  // Refs
  canvasEl,
  drawingMode,
  rightSidebarCollapsed,
  selectedShape,
  zoomLevel,
  shapes,
  snapEnabled,

  // Methods
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  handleWheel,
  zoomIn,
  zoomOut,
  resetView,
  handleImageUpload,
  clearCanvas,
  downloadCanvas,
  saveCanvas,
  updateShapeDimensions,
  updateShapeColor,
  deleteShape,
  activateEditMode,
  setDrawingMode,
  redrawCanvas,
  setZoomLevel,
} = useCanvas();

// Resize observer to handle canvas resizing
let resizeObserver = null;

/**
 * Update canvas dimensions to match its display size
 * This ensures that the canvas drawing surface matches its CSS dimensions
 * which is critical for proper mouse coordinate mapping
 */
const updateCanvasSize = () => {
  if (canvasEl.value) {
    const displayWidth = canvasEl.value.clientWidth;
    const displayHeight = canvasEl.value.clientHeight;
    
    // Only update if dimensions have changed to avoid unnecessary redraws
    if (canvasEl.value.width !== displayWidth || canvasEl.value.height !== displayHeight) {
      canvasEl.value.width = displayWidth;
      canvasEl.value.height = displayHeight;
      redrawCanvas();
    }
  }
};

/**
 * Set up canvas context on mount and ensure all shapes have IDs
 * Also set up resize handling to maintain proper canvas dimensions
 */
onMounted(() => {
  // Assign IDs to any existing shapes that don't have them
  // This ensures backward compatibility with shapes created before ID support
  if (shapes && shapes.value && Array.isArray(shapes.value)) {
    shapes.value.forEach((shape) => {
      if (shape && !shape.id) {
        shape.id = Date.now() + Math.floor(Math.random() * 10000);
      }
    });
  }

  // Set initial canvas size
  updateCanvasSize();

  // Set up resize observer to handle canvas resizing
  // This ensures the canvas drawing surface dimensions match the display dimensions
  if (window.ResizeObserver && canvasEl.value) {
    resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(canvasEl.value);
  } else {
    // Fallback to window resize event for older browsers
    window.addEventListener('resize', updateCanvasSize);
  }
});

/**
 * Clean up resize observer to prevent memory leaks
 */
onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  } else {
    window.removeEventListener('resize', updateCanvasSize);
  }
});

/**
 * Watch for zoom level changes and redraw to apply transformations
 */
watch(zoomLevel, () => {
  redrawCanvas();
});
</script>

<style scoped>
.canvas-fullscreen {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  padding: 10px;
  box-sizing: border-box;
}

.canvas-wrapper {
  flex: 1;
  overflow: hidden;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.canvas-element {
  width: 100%;
  height: 100%;
  display: block;
}

.floating-sidebar {
  position: absolute;
  top: 70px;
  right: 30px;
  width: 300px;
  background: transparent; /* Make background transparent so sidebar's background shows */
  border-radius: 8px;
  z-index: 1000;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  justify-content: flex-end;
  padding: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.close-button {
  font-size: 16px;
}
</style>
