<template>
  <a-layout class="canvas-layout">
    <a-layout-content class="canvas-content">
      <div class="canvas-container">
        <Toolbar
          :drawingMode="drawingMode"
          :zoomLevel="zoomLevel"
          @update:drawingMode="setDrawingMode"
          @upload-image="handleImageUpload"
          @clear-canvas="clearCanvas"
          @zoom-in="zoomIn"
          @zoom-out="zoomOut"
          @reset-view="resetView"
          @download-canvas="downloadCanvas"
          @save-canvas="saveCanvas"
          @update:zoom-level="setZoomLevel"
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
      @update:collapsed="val => rightSidebarCollapsed = val"
      :width="250"
      :collapsedWidth="0"
      theme="light"
      collapsible
      reverseArrow
      class="right-sidebar"
    >
      <template #trigger>
        <a-button type="text" @click="rightSidebarCollapsed = !rightSidebarCollapsed">
          <MenuUnfoldOutlined v-if="rightSidebarCollapsed" />
          <MenuFoldOutlined v-else />
        </a-button>
      </template>
      <ShapeInfoSidebar :shape="selectedShape" @update:shape-dimensions="updateShapeDimensions" @delete-shape="deleteShape" @activate-edit-mode="activateEditMode" @update:shape-color="updateShapeColor" />
    </a-layout-sider>
  </a-layout>
</template>

<script setup>
import { onMounted } from "vue";
import Toolbar from './Toolbar.vue';
import ShapeInfoSidebar from './ShapeInfoSidebar.vue';
import { Layout, Button } from 'ant-design-vue';
import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons-vue';
import { useCanvas } from '../composables/useCanvas';
import '../assets/css/canvas.css';

// Use the canvas composable
const {
  // Refs
  canvasEl,
  drawingMode,
  rightSidebarCollapsed,
  selectedShape,
  zoomLevel,
  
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
  setZoomLevel
} = useCanvas();

// Set up canvas context on mount
onMounted(() => {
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