// src/composables/useCanvasMouseMove.js

/**
 * Composable for handling mouse move events on the canvas
 * This handles various drawing modes and interactions including:
 * - Line drawing preview
 * - Polygon drawing preview
 * - Cotation drawing preview
 * - Panning
 * - Shape editing (node dragging, shape moving)
 */
export function useCanvasMouseMove(
  canvasState,
  canvasDrawing,
  canvasInteractions
) {
  const { redrawCanvas } = canvasDrawing;

  /**
   * Handle mouse move events on the canvas
   * This function handles different behaviors based on the current drawing mode
   * and whether we're in a drawing state or interaction state
   */
  const handleMouseMove = (event) => {
    // Get snapped coordinates if applicable
    const originalPos = canvasInteractions.getMousePos(event);
    const { x, y } = canvasInteractions.getSnappedCoordinates(
      originalPos.x,
      originalPos.y
    );

    if (
      canvasState.drawingMode.value === "line" &&
      canvasState.isDrawing.value
    ) {
      // Update the end point of the current line being drawn
      if (canvasState.currentLine.value) {
        canvasState.currentLine.value.endX = x;
        canvasState.currentLine.value.endY = y;
      }
      redrawCanvas();
    } else if (
      canvasState.drawingMode.value === "polygon" &&
      canvasState.currentPolygon.value &&
      canvasState.currentPolygon.value.points.length > 0
    ) {
      // Redraw the canvas to clear previous preview
      redrawCanvas();

      // Get the last point of the polygon to draw a preview line
      const lastPoint =
        canvasState.currentPolygon.value.points[
          canvasState.currentPolygon.value.points.length - 1
        ];

      // Draw preview line with proper transformations
      // This ensures the preview line aligns correctly with the actual drawing
      // even when zoomed or panned
      if (canvasState.ctx.value) {
        canvasState.ctx.value.save(); // Save current context state
        canvasState.ctx.value.scale(
          canvasState.zoomLevel.value,
          canvasState.zoomLevel.value
        ); // Apply zoom
        canvasState.ctx.value.translate(
          canvasState.offsetX.value,
          canvasState.offsetY.value
        ); // Apply pan

        canvasState.ctx.value.beginPath();
        canvasState.ctx.value.moveTo(lastPoint.x, lastPoint.y);
        canvasState.ctx.value.lineTo(x, y);
        canvasState.ctx.value.strokeStyle = "red";
        canvasState.ctx.value.lineWidth = 2 / canvasState.zoomLevel.value;
        canvasState.ctx.value.stroke();

        canvasState.ctx.value.restore(); // Restore context state
      }
    } else if (
      canvasState.drawingMode.value === "cotation" &&
      canvasState.currentCotation.value
    ) {
      // Update the end point of the current cotation being drawn
      canvasState.currentCotation.value.endX = x;
      canvasState.currentCotation.value.endY = y;
      redrawCanvas();
    } else if (
      canvasState.drawingMode.value === "pan" &&
      canvasState.isDrawing.value
    ) {
      // Handle panning by updating the offset based on mouse movement
      const dx = event.clientX - canvasState.lastPanX.value;
      const dy = event.clientY - canvasState.lastPanY.value;
      canvasState.offsetX.value += dx / canvasState.zoomLevel.value;
      canvasState.offsetY.value += dy / canvasState.zoomLevel.value;
      canvasState.lastPanX.value = event.clientX;
      canvasState.lastPanY.value = event.clientY;
      redrawCanvas();
    } else if (
      canvasState.drawingMode.value === "edit" &&
      canvasState.selectedShape.value
    ) {
      // Handle shape editing (node dragging or shape moving)
      const { x, y } = canvasInteractions.getMousePos(event);
      if (
        canvasState.isDraggingNode.value &&
        canvasState.draggedNodeIndex.value !== null
      ) {
        // Update the position of the dragged node
        canvasState.selectedShape.value.points[
          canvasState.draggedNodeIndex.value
        ].x = x;
        canvasState.selectedShape.value.points[
          canvasState.draggedNodeIndex.value
        ].y = y;
        redrawCanvas();
      } else if (canvasState.isDraggingShape.value) {
        // Move the entire shape by updating all points
        const dx = x - canvasState.dragStartPoint.value.x;
        const dy = y - canvasState.dragStartPoint.value.y;
        canvasState.selectedShape.value.points.forEach((p) => {
          p.x += dx;
          p.y += dy;
        });
        canvasState.dragStartPoint.value = { x, y };
        redrawCanvas();
      }
    }
  };

  return {
    handleMouseMove,
  };
}
