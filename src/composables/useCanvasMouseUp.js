export function useCanvasMouseUp(canvasState, canvasDrawing) {
  const { redrawCanvas } = canvasDrawing;

  const handleMouseUp = () => {
    if (
      canvasState.drawingMode.value === "line" &&
      canvasState.isDrawing.value
    ) {
      if (!canvasState.currentLine.value) return;
      canvasState.shapes.value.push({
        type: "line",
        ...canvasState.currentLine.value,
        id: Date.now(), // Unique ID for the shape
        color: "#ff0000", // Default red color for lines
      });
      canvasState.currentLine.value = null;
      canvasState.isDrawing.value = false;
    } else if (
      canvasState.drawingMode.value === "pan" &&
      canvasState.isDrawing.value
    ) {
      canvasState.isDrawing.value = false;
    } else if (canvasState.drawingMode.value === "edit") {
      canvasState.isDraggingNode.value = false;
      canvasState.draggedNodeIndex.value = null;
      canvasState.isDraggingShape.value = false;
    }
  };

  return {
    handleMouseUp,
  };
}
