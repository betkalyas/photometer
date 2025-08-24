export function useCanvasOperations(canvasState, canvasDrawing) {
  const {
    canvasEl,
    backgroundImage,
    backgroundImageScaled,
    imageFileName,
    shapes,
    currentLine,
    currentPolygon,
    currentCotation,
    selectedShape,
  } = canvasState;

  const { redrawCanvas } = canvasDrawing;

  const handleImageUpload = (file) => {
    imageFileName.value =
      file.name.split(".").slice(0, -1).join(".") || "image";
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

  const clearCanvas = () => {
    shapes.value = [];
    currentLine.value = null;
    currentPolygon.value = null;
    currentCotation.value = null;
    selectedShape.value = null;
    redrawCanvas();
  };

  const downloadCanvas = () => {
    if (!canvasEl.value) return;

    const originalZoomLevel = canvasState.zoomLevel.value;
    const originalOffsetX = canvasState.offsetX.value;
    const originalOffsetY = canvasState.offsetY.value;

    // Temporarily reset zoom and pan for download
    canvasState.zoomLevel.value = 1.0;
    canvasState.offsetX.value = 0;
    canvasState.offsetY.value = 0;
    redrawCanvas(); // Redraw canvas at original scale

    const dataURL = canvasEl.value.toDataURL("image/png");

    // Restore original zoom and pan
    canvasState.zoomLevel.value = originalZoomLevel;
    canvasState.offsetX.value = originalOffsetX;
    canvasState.offsetY.value = originalOffsetY;
    redrawCanvas(); // Redraw canvas to original view

    const link = document.createElement("a");
    link.href = dataURL;

    const timestamp = new Date().toISOString().replace(/[:.-]/g, "");
    link.download = `${imageFileName.value}_${timestamp}.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const saveCanvas = () => {
    console.log("Save button clicked. (Functionality to be implemented)");
  };

  return {
    handleImageUpload,
    clearCanvas,
    downloadCanvas,
    saveCanvas,
  };
}
