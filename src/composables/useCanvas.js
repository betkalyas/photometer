import { onMounted } from 'vue'
import { useCanvasState } from './useCanvasState'
import { useCanvasDrawing } from './useCanvasDrawing'
import { useCanvasInteractions } from './useCanvasInteractions'
import { useShapeManagement } from './useShapeManagement'
import { useCanvasOperations } from './useCanvasOperations'

export function useCanvas() {
  // Initialize all composables
  const canvasState = useCanvasState()
  const canvasDrawing = useCanvasDrawing(canvasState)
  const canvasInteractions = useCanvasInteractions(canvasState, canvasDrawing)
  const shapeManagement = useShapeManagement(canvasState, canvasDrawing)
  const canvasOperations = useCanvasOperations(canvasState, canvasDrawing)

  // Set up canvas context on mount
  onMounted(() => {
    if (canvasState.canvasEl.value) {
      canvasState.ctx.value = canvasState.canvasEl.value.getContext("2d")
    }
  })

  // Mouse event handlers
  const handleMouseDown = (event) => {
    const { x, y } = canvasInteractions.getMousePos(event)
    const currentTime = new Date().getTime()

    if (canvasState.drawingMode.value === "line") {
      canvasState.isDrawing.value = true
      canvasState.currentLine.value = { 
        startX: x, 
        startY: y, 
        endX: x, 
        endY: y,
        color: "#ff0000" // Default red color for lines
      }
    } else if (canvasState.drawingMode.value === "polygon") {
      if (!canvasState.currentPolygon.value) {
        canvasState.currentPolygon.value = { 
          points: [],
          color: "#0000ff" // Default blue color for polygons
        }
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
            color: "#0000ff" // Default blue color for polygons
          })
          canvasState.currentPolygon.value = null
          canvasState.drawingMode.value = null // Exit drawing mode
          canvasDrawing.redrawCanvas()
        }
      } else {
        // Single click or first click of a double-click
        canvasState.currentPolygon.value.points.push({ x, y })
      }
      canvasState.lastClickTime.value = currentTime
    } else if (canvasState.drawingMode.value === "cotation") {
      if (!canvasState.currentCotation.value) {
        // First click for cotation: set start point
        canvasState.currentCotation.value = { 
          startX: x, 
          startY: y, 
          endX: x, 
          endY: y,
          color: "#008000" // Default green color for cotations
        }
      } else {
        // Second click for cotation: set end point, calculate length, save cotation
        canvasState.currentCotation.value.endX = x
        canvasState.currentCotation.value.endY = y

        const dx = canvasState.currentCotation.value.endX - canvasState.currentCotation.value.startX
        const dy = canvasState.currentCotation.value.endY - canvasState.currentCotation.value.startY
        const length = Math.sqrt(dx * dx + dy * dy)

        canvasState.shapes.value.push({
          type: "cotation",
          startX: canvasState.currentCotation.value.startX,
          startY: canvasState.currentCotation.value.startY,
          endX: canvasState.currentCotation.value.endX,
          endY: canvasState.currentCotation.value.endY,
          length: length.toFixed(2), // Store length, rounded to 2 decimal places
          color: "#008000" // Default green color for cotations
        })
        canvasState.currentCotation.value = null // Reset for next cotation
        canvasState.drawingMode.value = null // Exit cotation drawing mode
        canvasDrawing.redrawCanvas()
      }
    } else if (canvasState.drawingMode.value === "pan") {
      canvasState.isDrawing.value = true
      canvasState.lastPanX.value = event.clientX
      canvasState.lastPanY.value = event.clientY
    } else if (canvasState.drawingMode.value === "delete") {
      // Iterate through shapes in reverse to delete from top (last drawn)
      for (let i = canvasState.shapes.value.length - 1; i >= 0; i--) {
        const shape = canvasState.shapes.value[i]
        let hit = false

        if (shape.type === "line") {
          // Improved hit test for line: check proximity to the line segment
          if (
            canvasInteractions.isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
          ) {
            hit = true
          }
        } else if (shape.type === "polygon") {
          // Simple hit test for polygon: check proximity to any vertex (can be improved later with point-in-polygon)
          for (let j = 0; j < shape.points.length; j++) {
            const p1 = shape.points[j]
            const p2 = shape.points[(j + 1) % shape.points.length] // Connect last point to first
            if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
              hit = true
              break
            }
          }
        } else if (shape.type === "cotation") {
          // Improved hit test for cotation: check proximity to the dimension line
          if (
            canvasInteractions.isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
          ) {
            hit = true
          }
        }

        if (hit) {
          canvasState.shapes.value.splice(i, 1) // Remove the shape
          canvasDrawing.redrawCanvas()
          break // Only delete one shape per click
        }
      }
    } else if (canvasState.drawingMode.value === "info") {
      canvasState.selectedShape.value = null // Deselect by default
      let hit = false // Declare hit outside the loop
      for (let i = canvasState.shapes.value.length - 1; i >= 0; i--) {
        const shape = canvasState.shapes.value[i]
        // let hit = false; // Remove this line

        if (shape.type === "line") {
          if (
            canvasInteractions.isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
          ) {
            hit = true
          }
        } else if (shape.type === "polygon") {
          // Check for edge selection
          for (let j = 0; j < shape.points.length; j++) {
            const p1 = shape.points[j]
            const p2 = shape.points[(j + 1) % shape.points.length]
            if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
              hit = true
              break
            }
          }
          // If not hit by edge, check for inside selection
          if (!hit && canvasInteractions.isPointInPolygon(x, y, shape.points)) {
            hit = true
          }
        } else if (shape.type === "cotation") {
          if (
            canvasInteractions.isNearLine(x, y, shape.startX, shape.startY, shape.endX, shape.endY)
          ) {
            hit = true
          }
        }

        if (hit) {
          canvasState.selectedShape.value = shape
          canvasDrawing.redrawCanvas() // Redraw to highlight selected shape
          break // Select only one shape
        }
      }
      // If no shape was hit, and a shape was previously selected, redraw to unselect it
      if (!hit && canvasState.selectedShape.value !== null) {
        canvasState.selectedShape.value = null
        canvasState.rightSidebarCollapsed.value = true // Collapse sidebar
        canvasDrawing.redrawCanvas()
      }
    } else if (canvasState.drawingMode.value === "edit" && canvasState.selectedShape.value && canvasState.selectedShape.value.type === "polygon") {
      const points = canvasState.selectedShape.value.points
      let nodeHit = false
      // Check if a node is being dragged
      for (let i = 0; i < points.length; i++) {
        if (canvasInteractions.isNearPoint(x, y, points[i].x, points[i].y)) {
          canvasState.isDraggingNode.value = true
          canvasState.draggedNodeIndex.value = i
          nodeHit = true
          break
        }
      }

      // If no node is dragged, check if an edge is dragged (whole shape move)
      if (!nodeHit) {
        for (let i = 0; i < points.length; i++) {
          const p1 = points[i]
          const p2 = points[(i + 1) % points.length]
          if (canvasInteractions.isNearLine(x, y, p1.x, p1.y, p2.x, p2.y)) {
            canvasState.isDraggingShape.value = true
            canvasState.dragStartPoint.value = { x, y }
            break
          }
        }
      }
    }
  }

  const handleMouseMove = (event) => {
    const { x, y } = canvasInteractions.getMousePos(event)

    if (canvasState.drawingMode.value === "line" && canvasState.isDrawing.value) {
      if (canvasState.currentLine.value) {
        canvasState.currentLine.value.endX = x
        canvasState.currentLine.value.endY = y
      }
      canvasDrawing.redrawCanvas()
    } else if (
      canvasState.drawingMode.value === "polygon" &&
      canvasState.currentPolygon.value &&
      canvasState.currentPolygon.value.points.length > 0
    ) {
      canvasDrawing.redrawCanvas()
      const lastPoint =
        canvasState.currentPolygon.value.points[canvasState.currentPolygon.value.points.length - 1]
      // Using the drawLine function from drawingUtils
      if (canvasState.ctx.value) {
        canvasState.ctx.value.beginPath()
        canvasState.ctx.value.moveTo(lastPoint.x, lastPoint.y)
        canvasState.ctx.value.lineTo(x, y)
        canvasState.ctx.value.strokeStyle = "red"
        canvasState.ctx.value.lineWidth = 2 / canvasState.zoomLevel.value
        canvasState.ctx.value.stroke()
      }
    } else if (canvasState.drawingMode.value === "cotation" && canvasState.currentCotation.value) {
      canvasState.currentCotation.value.endX = x
      canvasState.currentCotation.value.endY = y
      canvasDrawing.redrawCanvas()
    } else if (canvasState.drawingMode.value === "pan" && canvasState.isDrawing.value) {
      const dx = event.clientX - canvasState.lastPanX.value
      const dy = event.clientY - canvasState.lastPanY.value
      canvasState.offsetX.value += dx / canvasState.zoomLevel.value
      canvasState.offsetY.value += dy / canvasState.zoomLevel.value
      canvasState.lastPanX.value = event.clientX
      canvasState.lastPanY.value = event.clientY
      canvasDrawing.redrawCanvas()
    } else if (canvasState.drawingMode.value === "edit" && canvasState.selectedShape.value) {
      const { x, y } = canvasInteractions.getMousePos(event)
      if (canvasState.isDraggingNode.value && canvasState.draggedNodeIndex.value !== null) {
        canvasState.selectedShape.value.points[canvasState.draggedNodeIndex.value].x = x
        canvasState.selectedShape.value.points[canvasState.draggedNodeIndex.value].y = y
        canvasDrawing.redrawCanvas()
      } else if (canvasState.isDraggingShape.value) {
        const dx = x - canvasState.dragStartPoint.value.x
        const dy = y - canvasState.dragStartPoint.value.y
        canvasState.selectedShape.value.points.forEach(p => {
          p.x += dx
          p.y += dy
        })
        canvasState.dragStartPoint.value = { x, y }
        canvasDrawing.redrawCanvas()
      }
    }
  }

  const handleMouseUp = () => {
    if (canvasState.drawingMode.value === "line" && canvasState.isDrawing.value) {
      if (!canvasState.currentLine.value) return
      canvasState.shapes.value.push({ 
        type: "line", 
        ...canvasState.currentLine.value,
        color: "#ff0000" // Default red color for lines
      })
      canvasState.currentLine.value = null
      canvasState.isDrawing.value = false
    } else if (canvasState.drawingMode.value === "pan" && canvasState.isDrawing.value) {
      canvasState.isDrawing.value = false
    } else if (canvasState.drawingMode.value === "edit") {
      canvasState.isDraggingNode.value = false
      canvasState.draggedNodeIndex.value = null
      canvasState.isDraggingShape.value = false
    }
  }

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
      const boundedZoomLevel = Math.max(canvasState.MIN_ZOOM, Math.min(canvasState.MAX_ZOOM, newZoomLevel));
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
    setDrawingMode: canvasState.setDrawingMode
  }
}