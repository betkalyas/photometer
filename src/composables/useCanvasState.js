import { ref, watch } from "vue";

export function useCanvasState() {
  const canvasEl = ref(null);
  const ctx = ref(null);
  const backgroundImage = ref(null);
  const backgroundImageScaled = ref(null);
  const imageFileName = ref("image"); // Default name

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
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 3.0;
  const offsetX = ref(0); // Pan offset X
  const offsetY = ref(0); // Pan offset Y
  const lastPanX = ref(0);
  const lastPanY = ref(0);
  const isDraggingNode = ref(false);
  const draggedNodeIndex = ref(null);
  const isDraggingShape = ref(false);
  const dragStartPoint = ref({ x: 0, y: 0 });

  // Snapping configuration
  const snapEnabled = ref(true); // Toggle for snapping functionality
  const snapDistance = ref(10); // Distance threshold for snapping in pixels
  const snappedPoint = ref(null); // Current snapped point coordinates {x, y}

  // Ensure all existing shapes have IDs
  // This is important for backward compatibility with shapes that were created before ID support
  watch(
    shapes,
    (newShapes) => {
      if (newShapes && Array.isArray(newShapes)) {
        newShapes.forEach((shape) => {
          if (shape && !shape.id) {
            // Assign a unique ID based on the current time and a random number to minimize collision risk
            shape.id = Date.now() + Math.floor(Math.random() * 10000);
          }
        });
      }
    },
    { deep: true }
  );

  // Watch for selected shape changes
  watch(selectedShape, (newValue) => {
    if (newValue === null) {
      rightSidebarCollapsed.value = true;
    } else {
      rightSidebarCollapsed.value = false;
    }
  });

  return {
    // Refs
    canvasEl,
    ctx,
    backgroundImage,
    backgroundImageScaled,
    imageFileName,
    drawingMode,
    isDrawing,
    shapes,
    currentLine,
    currentPolygon,
    lastClickTime,
    currentCotation,
    selectedShape,
    rightSidebarCollapsed,
    zoomLevel,
    ZOOM_STEP,
    MIN_ZOOM,
    MAX_ZOOM,
    offsetX,
    offsetY,
    lastPanX,
    lastPanY,
    isDraggingNode,
    draggedNodeIndex,
    isDraggingShape,
    dragStartPoint,
    // Snapping refs
    snapEnabled,
    snapDistance,
    snappedPoint,

    // Functions
    setDrawingMode: (mode) => {
      drawingMode.value = mode;
      isDrawing.value = false;
      currentLine.value = null;
      currentPolygon.value = null;
      currentCotation.value = null;
      selectedShape.value = null; // Deselect shape when changing mode
    },
  };
}
