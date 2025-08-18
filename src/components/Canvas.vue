<template>
  <a-layout style="min-height: 100vh;">
    <a-layout-content style="margin: 0px;">
      <div class="canvas-container" :style="{ padding: '10px', background: '#fff' }">
        <Toolbar
          :drawingMode="drawingMode"
          @update:drawingMode="setDrawingMode"
          @upload-image="handleImageUpload"
          @clear-canvas="clearCanvas"
          @zoom-in="zoomIn"
          @zoom-out="zoomOut"
          @reset-view="resetView"
          @download-canvas="downloadCanvas"
          @save-canvas="saveCanvas"
        />
        <canvas
          ref="canvasEl"
          style="border: 1px solid #ccc"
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
      <ShapeInfoSidebar :shape="selectedShape" @update:shape-dimensions="updateShapeDimensions" @delete-shape="deleteShape" @activate-edit-mode="activateEditMode" />
    </a-layout-sider>
  </a-layout>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import Toolbar from './Toolbar.vue';
import ShapeInfoSidebar from './ShapeInfoSidebar.vue';
import { Layout, Button } from 'ant-design-vue';
import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons-vue';

const canvasEl = ref(null);
const ctx = ref(null);
const backgroundImage = ref(null);
const backgroundImageScaled = ref(null);
const imageFileName = ref('image'); // Default name

const drawingMode = ref(null);
const isDrawing = ref(false);
const shapes = ref([]);
const currentLine = ref(null);
const currentPolygon = ref(null);
const lastClickTime = ref(0);
const currentCotation = ref(null);
const selectedShape = ref(null);
const rightSidebarCollapsed = ref(false);
const zoomLevel = ref(1.0); // Initial zoom level
const ZOOM_STEP = 0.1; // How much to zoom in/out each time
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.0;
const offsetX = ref(0); // Pan offset X
const offsetY = ref(0); // Pan offset Y
const lastPanX = ref(0);
const lastPanY = ref(0);
const isDraggingNode = ref(false);
const draggedNodeIndex = ref(null);
const isDraggingShape = ref(false);
const dragStartPoint = ref({ x: 0, y: 0 });

onMounted(() => {
  if (canvasEl.value) {
    ctx.value = canvasEl.value.getContext("2d");
  }
});

const setDrawingMode = (mode) => {
  drawingMode.value = mode;
  isDrawing.value = false;
  currentLine.value = null;
  currentPolygon.value = null;
  currentCotation.value = null;
  selectedShape.value = null; // Deselect shape when changing mode
};

const handleImageUpload = (file) => {
  imageFileName.value = file.name.split('.').slice(0, -1).join('.') || 'image';
  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      backgroundImage.value = img;

      const maxWidth = window.innerWidth * 0.8;
      const maxHeight = window.innerHeight * 0.7;

      let newWidth = img.width;
      let newHeight = img.height;

      const aspectRatio = img.width / img.height;

      if (newWidth > maxWidth) {
        newWidth = maxWidth;
        newHeight = newWidth / aspectRatio;
      }

      if (newHeight > maxHeight) {
        newHeight = maxHeight;
        newWidth = newHeight * aspectRatio;
      }

      if (canvasEl.value) {
        canvasEl.value.width = newWidth;
        canvasEl.value.height = newHeight;
      }

      backgroundImageScaled.value = {
        img: img,
        width: newWidth,
        height: newHeight,
      };

      redrawCanvas();
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
  return false;
};

const redrawCanvas = () => {
  if (!ctx.value || !canvasEl.value) return;

  // Clear and reset transformations
  ctx.value.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height);
  ctx.value.save(); // Save the unscaled state
  ctx.value.scale(zoomLevel.value, zoomLevel.value); // Apply zoom
  ctx.value.translate(offsetX.value, offsetY.value); // Apply pan

  if (backgroundImageScaled.value) {
    ctx.value.drawImage(
      backgroundImageScaled.value.img,
      0,
      0,
      backgroundImageScaled.value.width,
      backgroundImageScaled.value.height
    );
  }

  shapes.value.forEach((shape) => {
    if (shape.type === "line") {
      drawLine(
        shape.startX,
        shape.startY,
        shape.endX,
        shape.endY,
        shape === selectedShape.value
      );
    } else if (shape.type === "polygon") {
      drawPolygon(shape, false, shape === selectedShape.value);
    } else if (shape.type === "cotation") {
      drawCotation(
        shape.startX,
        shape.startY,
        shape.endX,
        shape.endY,
        shape.length,
        shape === selectedShape.value
      );
    }
  });

  if (currentLine.value) {
    drawLine(
      currentLine.value.startX,
      currentLine.value.startY,
      currentLine.value.endX,
      currentLine.value.endY
    );
  }

  if (currentCotation.value) {
    drawCotation(
      currentCotation.value.startX,
      currentCotation.value.startY,
      currentCotation.value.endX,
      currentCotation.value.endY,
      ""
    ); // Draw preview without length
  }

  if (currentPolygon.value && currentPolygon.value.points.length > 0) {
    drawPolygon(currentPolygon.value, true);
  }

  ctx.value.restore(); // Restore to unscaled state for next draw cycle
};

const zoomIn = () => {
  if (zoomLevel.value < MAX_ZOOM) {
    zoomLevel.value = Math.min(MAX_ZOOM, zoomLevel.value + ZOOM_STEP);
    redrawCanvas();
  }
};

const zoomOut = () => {
  if (zoomLevel.value > MIN_ZOOM) {
    zoomLevel.value = Math.max(MIN_ZOOM, zoomLevel.value - ZOOM_STEP);
    redrawCanvas();
  }
};

const resetView = () => {
  zoomLevel.value = 1.0;
  offsetX.value = 0;
  offsetY.value = 0;
  redrawCanvas();
};

const drawLine = (startX, startY, endX, endY, isSelected = false) => {
  if (!ctx.value) return;
  ctx.value.beginPath();
  ctx.value.moveTo(startX, startY);
  ctx.value.lineTo(endX, endY);
  ctx.value.strokeStyle = isSelected ? "yellow" : "red"; // Highlight color
  ctx.value.lineWidth = (isSelected ? 4 : 2) / zoomLevel.value; // Adjust line width for zoom
  ctx.value.stroke();
};

const drawPolygon = (shape, inProgress = false, isSelected = false) => {
  const points = shape.points;
  if (!ctx.value || points.length < 1) return;
  ctx.value.beginPath();
  ctx.value.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.value.lineTo(points[i].x, points[i].y);
  }
  if (!inProgress && points.length > 2) {
    ctx.value.closePath();
  }
  ctx.value.strokeStyle = isSelected ? "yellow" : "blue"; // Highlight color
  ctx.value.lineWidth = (isSelected ? 4 : 2) / zoomLevel.value; // Adjust line width for zoom
  ctx.value.stroke();
  if (!inProgress) {
    ctx.value.fillStyle = "rgba(0, 0, 255, 0.2)";
    ctx.value.fill();

    // Draw node labels for polygons
    if (points.length > 0) {
      ctx.value.fillStyle = "black"; // Label color
      ctx.value.font = `${14 / zoomLevel.value}px Arial`; // Adjust font size for zoom
      ctx.value.textAlign = "center";
      ctx.value.textBaseline = "middle";

      points.forEach((point, index) => {
        const label = String.fromCharCode(65 + index); // A, B, C...
        // Position the label slightly offset from the point
        const labelOffsetX = 10 / zoomLevel.value;
        const labelOffsetY = 10 / zoomLevel.value;
        ctx.value.fillText(label, point.x + labelOffsetX, point.y + labelOffsetY);
      });
    }

    // Display surface in the center of the polygon
    if (shape.surface !== null && shape.surface !== undefined) {
      // Calculate centroid of the polygon
      let centerX = 0;
      let centerY = 0;
      for (let i = 0; i < points.length; i++) {
        centerX += points[i].x;
        centerY += points[i].y;
      }
      centerX /= points.length;
      centerY /= points.length;

      const surfaceText = `${shape.surface} m²`;
      ctx.value.font = `${16 / zoomLevel.value}px Arial`; // Adjust font size for zoom
      ctx.value.textAlign = "center";
      ctx.value.textBaseline = "middle";

      // Measure text for background rectangle
      const textMetrics = ctx.value.measureText(surfaceText);
      const textWidth = textMetrics.width;
      const textHeight = 16 / zoomLevel.value; // Approximate text height

      // Draw white background rectangle
      ctx.value.fillStyle = "rgba(255, 255, 255, 0.8)"; // White with some transparency
      ctx.value.fillRect(
        centerX - textWidth / 2 - 5 / zoomLevel.value, // Add padding
        centerY - textHeight / 2 - 5 / zoomLevel.value,
        textWidth + 10 / zoomLevel.value,
        textHeight + 10 / zoomLevel.value
      );

      // Draw text
      ctx.value.fillStyle = "black";
      ctx.value.fillText(surfaceText, centerX, centerY);
    }
  }
};

const drawCotation = (
  startX,
  startY,
  endX,
  endY,
  length,
  isSelected = false
) => {
  if (!ctx.value) return;

  ctx.value.strokeStyle = isSelected ? "yellow" : "green"; // Highlight color
  ctx.value.lineWidth = (isSelected ? 2 : 1) / zoomLevel.value; // Thicker line

  // Draw dimension line
  ctx.value.beginPath();
  ctx.value.moveTo(startX, startY);
  ctx.value.lineTo(endX, endY);
  ctx.value.stroke();

  // Draw extension lines (short lines perpendicular to dimension line)
  const angle = Math.atan2(endY - startY, endX - startX);
  const offset = 10 / zoomLevel.value; // Adjust offset for zoom

  // Start extension line
  ctx.value.beginPath();
  ctx.value.moveTo(
    startX - offset * Math.sin(angle),
    startY + offset * Math.cos(angle)
  );
  ctx.value.lineTo(
    startX + offset * Math.sin(angle),
    startY - offset * Math.cos(angle)
  );
  ctx.value.stroke();

  // End extension line
  ctx.value.beginPath();
  ctx.value.moveTo(
    endX - offset * Math.sin(angle),
    endY + offset * Math.cos(angle)
  );
  ctx.value.lineTo(
    endX + offset * Math.sin(angle),
    endY - offset * Math.cos(angle)
  );
  ctx.value.stroke();

  // Draw text
  ctx.value.fillStyle = isSelected ? "yellow" : "green"; // Highlight color
  ctx.value.font = `${12 / zoomLevel.value}px Arial`; // Adjust font size for zoom
  ctx.value.textAlign = "center";
  ctx.value.textBaseline = "middle";

  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;

  // Position text slightly above the dimension line
  const textOffsetX = -10 * Math.sin(angle) / zoomLevel.value;
  const textOffsetY = 10 * Math.cos(angle) / zoomLevel.value;

  ctx.value.save();
  ctx.value.translate(midX + textOffsetX, midY + textOffsetY);
  ctx.value.rotate(angle);
  ctx.value.fillText(`${length}px`, 0, 0);
  ctx.value.restore();
};

const getMousePos = (event) => {
  const rect = canvasEl.value.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / zoomLevel.value - offsetX.value,
    y: (event.clientY - rect.top) / zoomLevel.value - offsetY.value,
  };
};

const isNearPoint = (px, py, x, y, tolerance = 5) => {
  return Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2)) < tolerance / zoomLevel.value;
};

const isNearLine = (px, py, x1, y1, x2, y2, tolerance = 5) => {
  const L2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
  if (L2 === 0) return isNearPoint(px, py, x1, y1, tolerance / zoomLevel.value); // It's a point, not a line

  const t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / L2;
  const projectionX = x1 + t * (x2 - x1);
  const projectionY = y1 + t * (x2 - y1);

  // Check if the projection falls within the line segment
  if (t < 0 || t > 1) {
    // Projection falls outside the segment, check distance to endpoints
    return (
      isNearPoint(px, py, x1, y1, tolerance / zoomLevel.value) ||
      isNearPoint(px, py, x2, y2, tolerance / zoomLevel.value)
    );
  }

  // Projection falls within the segment, check distance to projection
  return isNearPoint(px, py, projectionX, projectionY, tolerance / zoomLevel.value);
};

const isPointInPolygon = (pointX, pointY, polygonPoints) => {
  let inside = false;
  for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
    const xi = polygonPoints[i].x;
    const yi = polygonPoints[i].y;
    const xj = polygonPoints[j].x;
    const yj = polygonPoints[j].y;

    const intersect = ((yi > pointY) !== (yj > pointY)) &&
      (pointX < (xj - xi) * (pointY - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};

const handleMouseDown = (event) => {
  const { x, y } = getMousePos(event);
  const currentTime = new Date().getTime(); // Define currentTime here

  if (drawingMode.value === "line") {
    isDrawing.value = true;
    currentLine.value = { startX: x, startY: y, endX: x, endY: y };
  } else if (drawingMode.value === "polygon") {
    if (!currentPolygon.value) {
      currentPolygon.value = { points: [] };
    }

    // Double-click detection
    if (
      currentPolygon.value.points.length > 0 &&
      currentTime - lastClickTime.value < 300
    ) {
      // This is a double-click
      if (currentPolygon.value.points.length >= 2) {
        // Need at least 2 points to form a line, 3 for a polygon
        shapes.value.push({
          type: "polygon",
          points: currentPolygon.value.points,
          id: Date.now(), // Unique ID for the shape
          longueur: null,
          largeur: null,
          surface: null,
        });
        currentPolygon.value = null;
        drawingMode.value = null; // Exit drawing mode
        redrawCanvas();
      }
    } else {
      // Single click or first click of a double-click
      currentPolygon.value.points.push({ x, y });
    }
    lastClickTime.value = currentTime;
  } else if (drawingMode.value === "cotation") {
    if (!currentCotation.value) {
      // First click for cotation: set start point
      currentCotation.value = { startX: x, startY: y, endX: x, endY: y };
    } else {
      // Second click for cotation: set end point, calculate length, save cotation
      currentCotation.value.endX = x;
      currentCotation.value.endY = y;

      const dx = currentCotation.value.endX - currentCotation.value.startX;
      const dy = currentCotation.value.endY - currentCotation.value.startY;
      const length = Math.sqrt(dx * dx + dy * dy);

      shapes.value.push({
        type: "cotation",
        startX: currentCotation.value.startX,
        startY: currentCotation.value.startY,
        endX: currentCotation.value.endX,
        endY: currentCotation.value.endY,
        length: length.toFixed(2), // Store length, rounded to 2 decimal places
      });
      currentCotation.value = null; // Reset for next cotation
      drawingMode.value = null; // Exit cotation drawing mode
      redrawCanvas();
    }
  } else if (drawingMode.value === "pan") {
    isDrawing.value = true;
    lastPanX.value = event.clientX;
    lastPanY.value = event.clientY;
  } else if (drawingMode.value === "delete") {
    // Iterate through shapes in reverse to delete from top (last drawn)
    for (let i = shapes.value.length - 1; i >= 0; i--) {
      const shape = shapes.value[i];
      let hit = false;

      if (shape.type === "line") {
        // Improved hit test for line: check proximity to the line segment
        if (
          isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
        ) {
          hit = true;
        }
      } else if (shape.type === "polygon") {
        // Simple hit test for polygon: check proximity to any vertex (can be improved later with point-in-polygon)
        for (let j = 0; j < shape.points.length; j++) {
          const p1 = shape.points[j];
          const p2 = shape.points[(j + 1) % shape.points.length]; // Connect last point to first
          if (isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
            hit = true;
            break;
          }
        }
      } else if (shape.type === "cotation") {
        // Improved hit test for cotation: check proximity to the dimension line
        if (
          isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
        ) {
          hit = true;
        }
      }

      if (hit) {
        shapes.value.splice(i, 1); // Remove the shape
        redrawCanvas();
        break; // Only delete one shape per click
      }
    }
  } else if (drawingMode.value === "info") {
    selectedShape.value = null; // Deselect by default
    let hit = false; // Declare hit outside the loop
    for (let i = shapes.value.length - 1; i >= 0; i--) {
      const shape = shapes.value[i];
      // let hit = false; // Remove this line

      if (shape.type === "line") {
        if (
          isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
        ) {
          hit = true;
        }
      } else if (shape.type === "polygon") {
        // Check for edge selection
        for (let j = 0; j < shape.points.length; j++) {
          const p1 = shape.points[j];
          const p2 = shape.points[(j + 1) % shape.points.length];
          if (isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
            hit = true;
            break;
          }
        }
        // If not hit by edge, check for inside selection
        if (!hit && isPointInPolygon(x, y, shape.points)) {
          hit = true;
        }
      } else if (shape.type === "cotation") {
        if (
          isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
        ) {
          hit = true;
        }
      }

      if (hit) {
        selectedShape.value = shape;
        redrawCanvas(); // Redraw to highlight selected shape
        break; // Select only one shape
      }
    }
    // If no shape was hit, and a shape was previously selected, redraw to unselect it
    if (!hit && selectedShape.value !== null) {
      selectedShape.value = null;
      rightSidebarCollapsed.value = true; // Collapse sidebar
      redrawCanvas();
    }
  } else if (drawingMode.value === "edit" && selectedShape.value && selectedShape.value.type === "polygon") {
    const points = selectedShape.value.points;
    let nodeHit = false;
    // Check if a node is being dragged
    for (let i = 0; i < points.length; i++) {
      if (isNearPoint(x, y, points[i].x, points[i].y)) {
        isDraggingNode.value = true;
        draggedNodeIndex.value = i;
        nodeHit = true;
        break;
      }
    }

    // If no node is dragged, check if an edge is dragged (whole shape move)
    if (!nodeHit) {
      for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        const p2 = points[(i + 1) % points.length];
        if (isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
          isDraggingShape.value = true;
          dragStartPoint.value = { x, y };
          break;
        }
      }
    }
  }
};

const handleMouseMove = (event) => {
  const { x, y } = getMousePos(event);

  if (drawingMode.value === "line" && isDrawing.value) {
    if (currentLine.value) {
      currentLine.value.endX = x;
      currentLine.value.endY = y;
    }
    redrawCanvas();
  } else if (
    drawingMode.value === "polygon" &&
    currentPolygon.value &&
    currentPolygon.value.points.length > 0
  ) {
    redrawCanvas();
    const lastPoint =
      currentPolygon.value.points[currentPolygon.value.points.length - 1];
    drawLine(lastPoint.x, lastPoint.y, x, y);
  } else if (drawingMode.value === "cotation" && currentCotation.value) {
    currentCotation.value.endX = x;
    currentCotation.value.endY = y;
    redrawCanvas();
  } else if (drawingMode.value === "pan" && isDrawing.value) {
    const dx = event.clientX - lastPanX.value;
    const dy = event.clientY - lastPanY.value;
    offsetX.value += dx / zoomLevel.value;
    offsetY.value += dy / zoomLevel.value;
    lastPanX.value = event.clientX;
    lastPanY.value = event.clientY;
    redrawCanvas();
  } else if (drawingMode.value === "edit" && selectedShape.value) {
    const { x, y } = getMousePos(event);
    if (isDraggingNode.value && draggedNodeIndex.value !== null) {
      selectedShape.value.points[draggedNodeIndex.value].x = x;
      selectedShape.value.points[draggedNodeIndex.value].y = y;
      redrawCanvas();
    } else if (isDraggingShape.value) {
      const dx = x - dragStartPoint.value.x;
      const dy = y - dragStartPoint.value.y;
      selectedShape.value.points.forEach(p => {
        p.x += dx;
        p.y += dy;
      });
      dragStartPoint.value = { x, y };
      redrawCanvas();
    }
  }
};

const handleMouseUp = () => {
  if (drawingMode.value === "line" && isDrawing.value) {
    if (!currentLine.value) return;
    shapes.value.push({ type: "line", ...currentLine.value });
    currentLine.value = null;
    isDrawing.value = false;
  } else if (drawingMode.value === "pan" && isDrawing.value) {
    isDrawing.value = false;
  } else if (drawingMode.value === "edit") {
    isDraggingNode.value = false;
    draggedNodeIndex.value = null;
    isDraggingShape.value = false;
  }
};

const clearCanvas = () => {
  shapes.value = [];
  currentLine.value = null;
  currentPolygon.value = null;
  redrawCanvas();
};

const handleWheel = (event) => {
  event.preventDefault(); // Prevent page scrolling

  const { x, y } = getMousePos(event); // Get mouse position in canvas coordinates (before potential zoom change)

  const oldZoomLevel = zoomLevel.value;

  if (event.deltaY < 0) {
    // Scroll up (zoom in)
    if (zoomLevel.value < MAX_ZOOM) {
      zoomLevel.value = Math.min(MAX_ZOOM, zoomLevel.value + ZOOM_STEP);
    }
  } else {
    // Scroll down (zoom out)
    if (zoomLevel.value > MIN_ZOOM) {
      zoomLevel.value = Math.max(MIN_ZOOM, zoomLevel.value - ZOOM_STEP);
    }
  }

  // Calculate new offsets for zoom to cursor
  const scale = zoomLevel.value / oldZoomLevel;
  offsetX.value = x - (x - offsetX.value) * scale;
  offsetY.value = y - (y - offsetY.value) * scale;

  redrawCanvas();
};

const updateShapeDimensions = ({ longueur, largeur, id }) => {
  const shapeIndex = shapes.value.findIndex(s => s.id === id);
  if (shapeIndex !== -1) {
    const shape = shapes.value[shapeIndex];
    shape.longueur = longueur;
    shape.largeur = largeur;
    shape.surface = (longueur * largeur).toFixed(2); // Calculate surface and format to 2 decimal places
  }
};

watch(selectedShape, (newValue) => {
  if (newValue === null) {
    rightSidebarCollapsed.value = true;
  } else {
    rightSidebarCollapsed.value = false;
  }
});

const downloadCanvas = () => {
  if (!canvasEl.value) return;

  const originalZoomLevel = zoomLevel.value;
  const originalOffsetX = offsetX.value;
  const originalOffsetY = offsetY.value;

  // Temporarily reset zoom and pan for download
  zoomLevel.value = 1.0;
  offsetX.value = 0;
  offsetY.value = 0;
  redrawCanvas(); // Redraw canvas at original scale

  const dataURL = canvasEl.value.toDataURL('image/png');

  // Restore original zoom and pan
  zoomLevel.value = originalZoomLevel;
  offsetX.value = originalOffsetX;
  offsetY.value = originalOffsetY;
  redrawCanvas(); // Redraw canvas to original view

  const link = document.createElement('a');
  link.href = dataURL;

  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  link.download = `${imageFileName.value}_${timestamp}.png`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const saveCanvas = () => {
  console.log('Save button clicked. (Functionality to be implemented)');
};

const deleteShape = (id) => {
  const index = shapes.value.findIndex(s => s.id === id);
  if (index !== -1) {
    shapes.value.splice(index, 1);
    selectedShape.value = null; // Deselect the shape after deleting
    redrawCanvas();
  }
};

const activateEditMode = (id) => {
  // Ensure the correct shape is selected before activating edit mode
  const shapeToEdit = shapes.value.find(s => s.id === id);
  if (shapeToEdit) {
    selectedShape.value = shapeToEdit;
    setDrawingMode('edit'); // Set drawing mode to edit
  }
};
</script>

<style scoped>
.right-sidebar {
  background: #fff;
  border-left: 1px solid #f0f0f0;
}
</style>