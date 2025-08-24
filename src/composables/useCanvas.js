import { onMounted } from "vue";
import { useCanvasState } from "./useCanvasState";
import { useCanvasDrawing } from "./useCanvasDrawing";
import { useCanvasInteractions } from "./useCanvasInteractions";
import { useShapeManagement } from "./useShapeManagement";
import { useCanvasOperations } from "./useCanvasOperations";
import { useCanvasMouseDown } from "./useCanvasMouseDown";
import { useCanvasMouseMove } from "./useCanvasMouseMove";
import { useCanvasMouseUp } from "./useCanvasMouseUp";
import { useCanvasDeselect } from "./useCanvasDeselect";

export function useCanvas() {
  // Initialize all composables
  const canvasState = useCanvasState();
  const canvasDrawing = useCanvasDrawing(canvasState);
  const canvasInteractions = useCanvasInteractions(canvasState, canvasDrawing);
  const shapeManagement = useShapeManagement(canvasState, canvasDrawing);
  const canvasOperations = useCanvasOperations(canvasState, canvasDrawing);
  const canvasMouseDown = useCanvasMouseDown(
    canvasState,
    canvasDrawing,
    canvasInteractions
  );
  const canvasMouseMove = useCanvasMouseMove(
    canvasState,
    canvasDrawing,
    canvasInteractions
  );
  const canvasMouseUp = useCanvasMouseUp(canvasState, canvasDrawing);
  const canvasDeselect = useCanvasDeselect(
    canvasState,
    canvasDrawing,
    canvasInteractions
  );

  // Set up canvas context on mount
  onMounted(() => {
    if (canvasState.canvasEl.value) {
      canvasState.ctx.value = canvasState.canvasEl.value.getContext("2d");
    }
  });

  // Enhanced mouse event handlers that integrate all the smaller handlers
  const handleMouseDown = (event) => {
    // First, let the mouse down handler do its work
    canvasMouseDown.handleMouseDown(event);

    // Then, check for deselection in all modes except active drawing/editing modes
    // Only check for deselection when we have a selected shape
    if (canvasState.selectedShape.value !== null) {
      // Define modes where we should NOT check for deselection (active interaction modes)
      const activeModes = [
        "line",
        "polygon",
        "cotation",
        "pan",
        "delete",
        "edit",
      ];

      // If we're not in an active mode, check for deselection
      if (!activeModes.includes(canvasState.drawingMode.value)) {
        const { x, y } = canvasInteractions.getMousePos(event);
        canvasDeselect.handleDeselect(x, y);
      }
    }
  };

  const handleMouseMove = (event) => {
    canvasMouseMove.handleMouseMove(event);
  };

  const handleMouseUp = () => {
    canvasMouseUp.handleMouseUp();
  };

  // Return all necessary properties and functions
  return {
    // State
    ...canvasState,

    // Drawing functions
    redrawCanvas: canvasDrawing.redrawCanvas,

    // Interaction functions
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel: canvasInteractions.handleWheel,
    zoomIn: canvasInteractions.zoomIn,
    zoomOut: canvasInteractions.zoomOut,
    resetView: canvasInteractions.resetView,
    setZoomLevel: (newZoomLevel) => {
      // Ensure the zoom level is within bounds
      const boundedZoomLevel = Math.max(
        canvasState.MIN_ZOOM,
        Math.min(canvasState.MAX_ZOOM, newZoomLevel)
      );
      canvasState.zoomLevel.value = boundedZoomLevel;
      canvasDrawing.redrawCanvas();
    },

    // Shape management functions
    updateShapeDimensions: shapeManagement.updateShapeDimensions,
    updateShapeColor: shapeManagement.updateShapeColor,
    deleteShape: shapeManagement.deleteShape,
    activateEditMode: shapeManagement.activateEditMode,

    // Canvas operations
    handleImageUpload: canvasOperations.handleImageUpload,
    clearCanvas: canvasOperations.clearCanvas,
    downloadCanvas: canvasOperations.downloadCanvas,
    saveCanvas: canvasOperations.saveCanvas,

    // Utility functions
    setDrawingMode: canvasState.setDrawingMode,
  };
}
