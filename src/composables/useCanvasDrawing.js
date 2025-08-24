import { drawLine, drawPolygon, drawCotation } from "../utils/drawingUtils";

export function useCanvasDrawing(canvasState) {
  const {
    ctx,
    backgroundImageScaled,
    shapes,
    currentLine,
    currentCotation,
    currentPolygon,
    selectedShape,
    zoomLevel,
    offsetX,
    offsetY,
    drawingMode,
    snappedPoint,
  } = canvasState;

  /**
   * Draw visual indicator for snapped point
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {number} x - X coordinate of snap point
   * @param {number} y - Y coordinate of snap point
   */
  const drawSnapIndicator = (ctx, x, y) => {
    if (!ctx) return;

    const radius = 5 / zoomLevel.value; // Scale with zoom
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = "rgba(255, 0, 0, 0.7)"; // Red with transparency
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 1 / zoomLevel.value;
    ctx.stroke();
  };

  /**
   * Draw snap points for all existing shapes (in drawing modes)
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  const drawSnapPoints = (ctx) => {
    if (!ctx || !drawingMode.value) return;

    // Only show snap points in drawing modes
    const drawingModes = ["line", "polygon", "cotation"];
    if (!drawingModes.includes(drawingMode.value)) return;

    const radius = 3 / zoomLevel.value; // Scale with zoom

    shapes.value.forEach((shape) => {
      if (shape.type === "line" || shape.type === "cotation") {
        // Draw snap points for start and end
        [shape.startX, shape.endX].forEach((x, i) => {
          const y = i === 0 ? shape.startY : shape.endY;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, 2 * Math.PI);
          ctx.fillStyle = "rgba(0, 0, 255, 0.5)"; // Blue with transparency
          ctx.fill();
        });
      } else if (shape.type === "polygon") {
        // Draw snap points for all vertices
        shape.points.forEach((point) => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
          ctx.fillStyle = "rgba(0, 0, 255, 0.5)"; // Blue with transparency
          ctx.fill();
        });
      }
    });
  };

  const redrawCanvas = () => {
    if (!ctx.value || !canvasState.canvasEl.value) return;

    // Clear and reset transformations
    ctx.value.clearRect(
      0,
      0,
      canvasState.canvasEl.value.width,
      canvasState.canvasEl.value.height
    );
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

    // Draw snap points for existing shapes (in drawing modes)
    drawSnapPoints(ctx.value);

    shapes.value.forEach((shape) => {
      const isShapeSelected = selectedShape.value !== null && shape.id === selectedShape.value.id;
      
      if (shape.type === "line") {
        drawLine(
          ctx.value,
          shape.startX,
          shape.startY,
          shape.endX,
          shape.endY,
          isShapeSelected,
          zoomLevel.value,
          shape
        );
      } else if (shape.type === "polygon") {
        drawPolygon(
          ctx.value,
          shape,
          false,
          isShapeSelected,
          zoomLevel.value
        );
      } else if (shape.type === "cotation") {
        drawCotation(
          ctx.value,
          shape.startX,
          shape.startY,
          shape.endX,
          shape.endY,
          shape.length,
          isShapeSelected,
          zoomLevel.value,
          shape
        );
      }
    });

    if (currentLine.value) {
      drawLine(
        ctx.value,
        currentLine.value.startX,
        currentLine.value.startY,
        currentLine.value.endX,
        currentLine.value.endY,
        false,
        zoomLevel.value,
        currentLine.value
      );
    }

    if (currentCotation.value) {
      drawCotation(
        ctx.value,
        currentCotation.value.startX,
        currentCotation.value.startY,
        currentCotation.value.endX,
        currentCotation.value.endY,
        "", // Draw preview without length
        false,
        zoomLevel.value,
        currentCotation.value
      );
    }

    if (currentPolygon.value && currentPolygon.value.points.length > 0) {
      drawPolygon(
        ctx.value,
        currentPolygon.value,
        true,
        false,
        zoomLevel.value
      );
    }

    // Draw snap indicator if we have a snapped point
    if (snappedPoint.value) {
      drawSnapIndicator(ctx.value, snappedPoint.value.x, snappedPoint.value.y);
    }

    ctx.value.restore(); // Restore to unscaled state for next draw cycle
  };

  return {
    redrawCanvas,
  };
}
