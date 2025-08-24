import { useCanvasInteractions } from "./useCanvasInteractions";

export function useCanvasMouseDown(
  canvasState,
  canvasDrawing,
  canvasInteractions
) {
  const { redrawCanvas } = canvasDrawing;

  const handleMouseDown = (event) => {
    // Get snapped coordinates if applicable
    const originalPos = canvasInteractions.getMousePos(event);
    const { x, y } = canvasInteractions.getSnappedCoordinates(
      originalPos.x,
      originalPos.y
    );
    const currentTime = new Date().getTime();

    if (canvasState.drawingMode.value === "line") {
      canvasState.isDrawing.value = true;
      canvasState.currentLine.value = {
        startX: x,
        startY: y,
        endX: x,
        endY: y,
        color: "#ff0000", // Default red color for lines
      };
    } else if (canvasState.drawingMode.value === "polygon") {
      if (!canvasState.currentPolygon.value) {
        canvasState.currentPolygon.value = {
          points: [],
          color: "#0000ff", // Default blue color for polygons
        };
      }

      // Double-click detection
      if (
        canvasState.currentPolygon.value.points.length > 0 &&
        currentTime - canvasState.lastClickTime.value < 300
      ) {
        // This is a double-click
        if (canvasState.currentPolygon.value.points.length >= 2) {
          // Need at least 2 points to form a line, 3 for a polygon
          canvasState.shapes.value.push({
            type: "polygon",
            points: canvasState.currentPolygon.value.points,
            id: Date.now(), // Unique ID for the shape
            longueur: null,
            largeur: null,
            surface: null,
            color: "#0000ff", // Default blue color for polygons
          });
          canvasState.currentPolygon.value = null;
          canvasState.drawingMode.value = null; // Exit drawing mode
          redrawCanvas();
        }
      } else {
        // Single click or first click of a double-click
        canvasState.currentPolygon.value.points.push({ x, y });
      }
      canvasState.lastClickTime.value = currentTime;
    } else if (canvasState.drawingMode.value === "cotation") {
      if (!canvasState.currentCotation.value) {
        // First click for cotation: set start point
        canvasState.currentCotation.value = {
          startX: x,
          startY: y,
          endX: x,
          endY: y,
          color: "#008000", // Default green color for cotations
        };
      } else {
        // Second click for cotation: set end point, calculate length, save cotation
        canvasState.currentCotation.value.endX = x;
        canvasState.currentCotation.value.endY = y;

        const dx =
          canvasState.currentCotation.value.endX -
          canvasState.currentCotation.value.startX;
        const dy =
          canvasState.currentCotation.value.endY -
          canvasState.currentCotation.value.startY;
        const length = Math.sqrt(dx * dx + dy * dy);

        canvasState.shapes.value.push({
          type: "cotation",
          startX: canvasState.currentCotation.value.startX,
          startY: canvasState.currentCotation.value.startY,
          endX: canvasState.currentCotation.value.endX,
          endY: canvasState.currentCotation.value.endY,
          length: length.toFixed(2), // Store length, rounded to 2 decimal places
          id: Date.now(), // Unique ID for the shape
          color: "#008000", // Default green color for cotations
        });
        canvasState.currentCotation.value = null; // Reset for next cotation
        canvasState.drawingMode.value = null; // Exit cotation drawing mode
        redrawCanvas();
      }
    } else if (canvasState.drawingMode.value === "pan") {
      canvasState.isDrawing.value = true;
      canvasState.lastPanX.value = event.clientX;
      canvasState.lastPanY.value = event.clientY;
    } else if (canvasState.drawingMode.value === "delete") {
      // Iterate through shapes in reverse to delete from top (last drawn)
      for (let i = canvasState.shapes.value.length - 1; i >= 0; i--) {
        const shape = canvasState.shapes.value[i];
        let hit = false;

        if (shape.type === "line") {
          // Improved hit test for line: check proximity to the line segment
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
          // Simple hit test for polygon: check proximity to any vertex (can be improved later with point-in-polygon)
          for (let j = 0; j < shape.points.length; j++) {
            const p1 = shape.points[j];
            const p2 = shape.points[(j + 1) % shape.points.length]; // Connect last point to first
            if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
              hit = true;
              break;
            }
          }
        } else if (shape.type === "cotation") {
          // Improved hit test for cotation: check proximity to the dimension line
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
          canvasState.shapes.value.splice(i, 1); // Remove the shape
          redrawCanvas();
          break; // Only delete one shape per click
        }
      }
    } else if (canvasState.drawingMode.value === "info") {
      canvasState.selectedShape.value = null; // Deselect by default
      let hit = false; // Declare hit outside the loop
      for (let i = canvasState.shapes.value.length - 1; i >= 0; i--) {
        const shape = canvasState.shapes.value[i];
        // let hit = false; // Remove this line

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
          canvasState.selectedShape.value = shape;
          redrawCanvas(); // Redraw to highlight selected shape
          break; // Select only one shape
        }
      }
      // If no shape was hit, and a shape was previously selected, redraw to unselect it
      if (!hit && canvasState.selectedShape.value !== null) {
        canvasState.selectedShape.value = null;
        canvasState.rightSidebarCollapsed.value = true; // Collapse sidebar
        redrawCanvas();
      }
    } else if (
      canvasState.drawingMode.value === "edit" &&
      canvasState.selectedShape.value &&
      canvasState.selectedShape.value.type === "polygon"
    ) {
      const points = canvasState.selectedShape.value.points;
      let nodeHit = false;
      // Check if a node is being dragged
      for (let i = 0; i < points.length; i++) {
        if (canvasInteractions.isNearPoint(x, y, points[i].x, points[i].y)) {
          canvasState.isDraggingNode.value = true;
          canvasState.draggedNodeIndex.value = i;
          nodeHit = true;
          break;
        }
      }

      // If no node is dragged, check if an edge is dragged (whole shape move)
      if (!nodeHit) {
        for (let i = 0; i < points.length; i++) {
          const p1 = points[i];
          const p2 = points[(i + 1) % points.length];
          if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
            canvasState.isDraggingShape.value = true;
            canvasState.dragStartPoint.value = { x, y };
            break;
          }
        }
      }
    }
  };

  return {
    handleMouseDown,
  };
}
