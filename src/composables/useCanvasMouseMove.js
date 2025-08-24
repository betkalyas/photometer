import { useCanvasInteractions } from "./useCanvasInteractions";

export function useCanvasMouseMove(
  canvasState,
  canvasDrawing,
  canvasInteractions
) {
  const { redrawCanvas } = canvasDrawing;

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
      redrawCanvas();
      const lastPoint =
        canvasState.currentPolygon.value.points[
          canvasState.currentPolygon.value.points.length - 1
        ];
      // Using the drawLine function from drawingUtils
      if (canvasState.ctx.value) {
        canvasState.ctx.value.beginPath();
        canvasState.ctx.value.moveTo(lastPoint.x, lastPoint.y);
        canvasState.ctx.value.lineTo(x, y);
        canvasState.ctx.value.strokeStyle = "red";
        canvasState.ctx.value.lineWidth = 2 / canvasState.zoomLevel.value;
        canvasState.ctx.value.stroke();
      }
    } else if (
      canvasState.drawingMode.value === "cotation" &&
      canvasState.currentCotation.value
    ) {
      canvasState.currentCotation.value.endX = x;
      canvasState.currentCotation.value.endY = y;
      redrawCanvas();
    } else if (
      canvasState.drawingMode.value === "pan" &&
      canvasState.isDrawing.value
    ) {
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
      const { x, y } = canvasInteractions.getMousePos(event);
      if (
        canvasState.isDraggingNode.value &&
        canvasState.draggedNodeIndex.value !== null
      ) {
        canvasState.selectedShape.value.points[
          canvasState.draggedNodeIndex.value
        ].x = x;
        canvasState.selectedShape.value.points[
          canvasState.draggedNodeIndex.value
        ].y = y;
        redrawCanvas();
      } else if (canvasState.isDraggingShape.value) {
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
