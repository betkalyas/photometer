export function useCanvasInteractions(canvasState, canvasDrawing) {
  const {
    canvasEl,
    drawingMode,
    isDrawing,
    currentLine,
    currentPolygon,
    lastClickTime,
    currentCotation,
    shapes,
    selectedShape,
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
    snapEnabled,
    snapDistance,
    snappedPoint,
  } = canvasState;

  const { redrawCanvas } = canvasDrawing;

  const getMousePos = (event) => {
    const rect = canvasEl.value.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / zoomLevel.value - offsetX.value,
      y: (event.clientY - rect.top) / zoomLevel.value - offsetY.value,
    };
  };

  const isNearPoint = (px, py, x, y, tolerance = 5) => {
    return (
      Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2)) <
      tolerance / zoomLevel.value
    );
  };

  const isNearLine = (px, py, x1, y1, x2, y2, tolerance = 5) => {
    const L2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
    if (L2 === 0)
      return isNearPoint(px, py, x1, y1, tolerance / zoomLevel.value); // It's a point, not a line

    const t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / L2;
    const projectionX = x1 + t * (x2 - x1);
    const projectionY = y1 + t * (y2 - y1);

    // Check if the projection falls within the line segment
    if (t < 0 || t > 1) {
      // Projection falls outside the segment, check distance to endpoints
      return (
        isNearPoint(px, py, x1, y1, tolerance / zoomLevel.value) ||
        isNearPoint(px, py, x2, y2, tolerance / zoomLevel.value)
      );
    }

    // Projection falls within the segment, check distance to projection
    return isNearPoint(
      px,
      py,
      projectionX,
      projectionY,
      tolerance / zoomLevel.value
    );
  };

  const isPointInPolygon = (pointX, pointY, polygonPoints) => {
    let inside = false;
    for (
      let i = 0, j = polygonPoints.length - 1;
      i < polygonPoints.length;
      j = i++
    ) {
      const xi = polygonPoints[i].x;
      const yi = polygonPoints[i].y;
      const xj = polygonPoints[j].x;
      const yj = polygonPoints[j].y;

      const intersect =
        yi > pointY !== yj > pointY &&
        pointX < ((xj - xi) * (pointY - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  /**
   * Find the nearest snap point to the given coordinates
   * @param {number} x - X coordinate to check
   * @param {number} y - Y coordinate to check
   * @returns {Object|null} Snapped point coordinates or null if no snap point found
   */
  const findNearestSnapPoint = (x, y) => {
    // Return null if snapping is disabled
    if (!snapEnabled.value) {
      return null;
    }

    let nearestPoint = null;
    let minDistance = snapDistance.value / zoomLevel.value;

    // Check all existing shape points
    for (const shape of shapes.value) {
      if (shape.type === "line" || shape.type === "cotation") {
        // Check start and end points
        const points = [
          { x: shape.startX, y: shape.startY },
          { x: shape.endX, y: shape.endY },
        ];

        for (const point of points) {
          const distance = Math.sqrt(
            Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2)
          );
          if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = point;
          }
        }
      } else if (shape.type === "polygon") {
        // Check all polygon vertices
        for (const point of shape.points) {
          const distance = Math.sqrt(
            Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2)
          );
          if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = point;
          }
        }
      }
    }

    return nearestPoint;
  };

  /**
   * Get snapped coordinates if within snapping distance, otherwise return original coordinates
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {Object} Coordinates (snapped or original)
   */
  const getSnappedCoordinates = (x, y) => {
    const snapPoint = findNearestSnapPoint(x, y);
    if (snapPoint) {
      // Store the snapped point for visual feedback
      snappedPoint.value = { x: snapPoint.x, y: snapPoint.y };
      return { x: snapPoint.x, y: snapPoint.y };
    } else {
      // Clear snapped point if no snap point found
      snappedPoint.value = null;
      return { x, y };
    }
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

  return {
    getMousePos,
    isNearPoint,
    isNearLine,
    isPointInPolygon,
    findNearestSnapPoint,
    getSnappedCoordinates,
    zoomIn,
    zoomOut,
    resetView,
    handleWheel,
  };
}
