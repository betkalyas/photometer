<template>
  <div class="toolbar">
    <!-- File/Canvas Management -->
    <a-button-group size="small">
      <a-upload :before-upload="handleImageUpload" :show-upload-list="false">
        <a-button title="Upload Image">
          <UploadOutlined />
        </a-button>
      </a-upload>
      <a-button @click="emit('download-canvas')" title="Download Canvas">
        <DownloadOutlined />
      </a-button>
      <a-button @click="emit('save-canvas')" title="Save Canvas">
        <SaveOutlined />
      </a-button>
    </a-button-group>

    <a-divider type="vertical" />

    <a-button-group size="small">
      <a-button @click="clearCanvas" title="Clear Canvas">
        <ClearOutlined />
      </a-button>
      <a-button
        @click="setMode('line')"
        :type="drawingMode === 'line' ? 'primary' : 'default'"
        title="Draw Line"
      >
        <LineOutlined />
      </a-button>
      <a-button
        @click="setMode('polygon')"
        :type="drawingMode === 'polygon' ? 'primary' : 'default'"
        title="Draw Polygon"
      >
        <GatewayOutlined />
      </a-button>
      <a-button
        @click="setMode('cotation')"
        :type="drawingMode === 'cotation' ? 'primary' : 'default'"
        title="Draw Cotation"
      >
        <ColumnWidthOutlined />
      </a-button>
    </a-button-group>

    <a-divider type="vertical" />

    <!-- Interaction Modes -->
    <a-button-group size="small">
      <a-button
        @click="setMode('info')"
        :type="drawingMode === 'info' ? 'primary' : 'default'"
        title="Info Mode"
      >
        <SelectOutlined />
      </a-button>
      <a-button
        @click="toggleSnap"
        :type="snapEnabled ? 'primary' : 'default'"
        title="Toggle Snapping"
      >
        <SnippetsOutlined />
      </a-button>
    </a-button-group>

    <a-divider type="vertical" />

    <a-button-group size="small">
      <a-button
        @click="setMode('pan')"
        :type="drawingMode === 'pan' ? 'primary' : 'default'"
        title="Pan Canvas"
      >
        <DragOutlined />
      </a-button>
      <a-button @click="zoomIn" title="Zoom In">
        <ZoomInOutlined />
      </a-button>
      <a-input-number
        :value="zoomLevel ? Math.round(zoomLevel * 100) : 100"
        @change="updateZoomLevel"
        :min="50"
        :max="200"
        :step="10"
        addonAfter="%"
        class="zoom-input"
        size="small"
        :controls="false"
      />
      <a-button @click="zoomOut" title="Zoom Out">
        <ZoomOutOutlined />
      </a-button>
      <a-button @click="resetView" title="Reset View">
        <CompressOutlined />
      </a-button>
    </a-button-group>
  </div>
</template>

<script setup>
import {
  UploadOutlined,
  LineOutlined,
  GatewayOutlined,
  ColumnWidthOutlined,
  ClearOutlined,
  SelectOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  DragOutlined,
  CompressOutlined,
  DownloadOutlined,
  SaveOutlined,
  SnippetsOutlined, // For snapping toggle
} from "@ant-design/icons-vue";
import { Divider } from "ant-design-vue";
import '../assets/css/toolbar.css';

const props = defineProps({
  drawingMode: String,
  zoomLevel: Number,
  snapEnabled: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits([
  "update:drawingMode",
  "upload-image",
  "clear-canvas",
  "zoom-in",
  "zoom-out",
  "reset-view",
  "download-canvas",
  "save-canvas",
  "update:zoom-level",
  "update:snap-enabled"
]);

const setMode = (mode) => {
  emit("update:drawingMode", mode);
};

const handleImageUpload = (file) => {
  emit("upload-image", file);
  return false; // Prevent default upload behavior
};

const clearCanvas = () => {
  emit("clear-canvas");
};

const zoomIn = () => {
  emit("zoom-in");
};

const zoomOut = () => {
  emit("zoom-out");
};

const resetView = () => {
  emit("reset-view");
};

const updateZoomLevel = (value) => {
  // Ensure the value is within bounds (50-200%)
  if (value >= 50 && value <= 200) {
    emit("update:zoom-level", value / 100);
  }
};

const toggleSnap = () => {
  emit("update:snap-enabled", !props.snapEnabled);
};
</script>

<style scoped>
/* Styles moved to ../assets/css/toolbar.css */
</style>
