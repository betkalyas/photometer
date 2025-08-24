export function useShapeManagement(canvasState, canvasDrawing) {
  const {
    shapes,
    selectedShape,
    currentLine,
    currentPolygon,
    currentCotation,
    drawingMode,
    lastClickTime,
  } = canvasState;

  const { redrawCanvas } = canvasDrawing;

  const updateShapeDimensions = ({ longueur, largeur, id }) => {
    const shapeIndex = shapes.value.findIndex((s) => s.id === id);
    if (shapeIndex !== -1) {
      const shape = shapes.value[shapeIndex];
      shape.longueur = longueur;
      shape.largeur = largeur;
      shape.surface = (longueur * largeur).toFixed(2); // Calculate surface and format to 2 decimal places
    }
  };

  const updateShapeColor = ({ id, color }) => {
    const shapeIndex = shapes.value.findIndex((s) => s.id === id);
    if (shapeIndex !== -1) {
      const shape = shapes.value[shapeIndex];
      shape.color = color;
      redrawCanvas();
    }
  };

  const deleteShape = (id) => {
    const index = shapes.value.findIndex((s) => s.id === id);
    if (index !== -1) {
      shapes.value.splice(index, 1);
      selectedShape.value = null; // Deselect the shape after deleting
      redrawCanvas();
    }
  };

  const activateEditMode = (id) => {
    // Ensure the correct shape is selected before activating edit mode
    const shapeToEdit = shapes.value.find((s) => s.id === id);
    if (shapeToEdit) {
      selectedShape.value = shapeToEdit;
      canvasState.setDrawingMode("edit"); // Set drawing mode to edit
    }
  };

  return {
    updateShapeDimensions,
    updateShapeColor,
    deleteShape,
    activateEditMode,
  };
}
