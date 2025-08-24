<template>
  <a-layout class="canvas-layout">
    <a-layout-content class="canvas-content">
      <div class="canvas-container">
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
          @update:snap-enabled="(val) => (snapEnabled = val)"
        />
        <canvas
          ref="canvasEl"
          class="canvas-element"
          @mousedown="handleMouseDown"
          @mousemove="handleMouseMove"
          @mouseup="handleMouseUp"
          @wheel="handleWheel"
        ></canvas>
      </div>
    </a-layout-content>
    <a-layout-sider
      :collapsed="rightSidebarCollapsed"
      @update:collapsed="(val) => (rightSidebarCollapsed = val)"
      :width="250"
      :collapsedWidth="0"
      theme="light"
      collapsible
      reverseArrow
      class="right-sidebar"
    >
      <template #trigger>
        <a-button
          type="text"
          @click="rightSidebarCollapsed = !rightSidebarCollapsed"
        >
          <MenuUnfoldOutlined v-if="rightSidebarCollapsed" />
          <MenuFoldOutlined v-else />
        </a-button>
      </template>
      <ShapeInfoSidebar
        :shape="selectedShape"
        @update:shape-dimensions="updateShapeDimensions"
        @delete-shape="deleteShape"
        @activate-edit-mode="activateEditMode"
        @update:shape-color="updateShapeColor"
      />
    </a-layout-sider>
  </a-layout>
</template>

<script setup>
import { onMounted } from "vue";
import Toolbar from "./Toolbar.vue";
import ShapeInfoSidebar from "./ShapeInfoSidebar.vue";
import { Layout, Button } from "ant-design-vue";
import { MenuUnfoldOutlined, MenuFoldOutlined } from "@ant-design/icons-vue";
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

// Set up canvas context on mount and ensure all shapes have IDs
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

  redrawCanvas();
});
</script>

<style scoped>
.canvas-layout {
  min-height: 100vh;
}

.canvas-content {
  margin: 0px;
}
</style>
