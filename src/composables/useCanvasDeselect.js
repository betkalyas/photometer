import { useCanvasInteractions } from "./useCanvasInteractions";

export function useCanvasDeselect(
  canvasState,
  canvasDrawing,
  canvasInteractions
) {
  const { redrawCanvas } = canvasDrawing;

  const handleDeselect = (x, y) => {
    // If we're in select mode (drawingMode is null) and we have a selected shape,
    // check if we clicked on empty space to deselect it
    if (
      canvasState.drawingMode.value === null &&
      canvasState.selectedShape.value !== null
    ) {
      let shapeHit = false;

      // Check if we hit any shape
      for (let i = canvasState.shapes.value.length - 1; i >= 0; i--) {
        const shape = canvasState.shapes.value[i];
        let hit = false;

        if (shape.type === "line") {
          if (
            canvasInteractions.isNearLine(
              x,
              y,
              shape.startX,
              shape.startY,
              shape.endX,
              shape.endY
            )
          ) {
            hit = true;
          }
        } else if (shape.type === "polygon") {
          // Check for edge selection
          for (let j = 0; j < shape.points.length; j++) {
            const p1 = shape.points[j];
            const p2 = shape.points[(j + 1) % shape.points.length];
            if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
              hit = true;
              break;
            }
          }
          // If not hit by edge, check for inside selection
          if (!hit && canvasInteractions.isPointInPolygon(x, y, shape.points)) {
            hit = true;
          }
        } else if (shape.type === "cotation") {
          if (
            canvasInteractions.isNearLine(
              x,
              y,
              shape.startX,
              shape.startY,
              shape.endX,
              shape.endY
            )
          ) {
            hit = true;
          }
        }

        if (hit) {
          shapeHit = true;
          break; // Found a hit, no need to check other shapes
        }
      }

      // If no shape was hit, deselect the currently selected shape
      if (!shapeHit) {
        canvasState.selectedShape.value = null;
        canvasState.rightSidebarCollapsed.value = true; // Collapse sidebar
        redrawCanvas();
      }
    }
  };

  return {
    handleDeselect,
  };
}
