import { drawLine, drawPolygon, drawCotation } from '../utils/drawingUtils'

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
    offsetY
  } = canvasState

  const redrawCanvas = () => {
    if (!ctx.value || !canvasState.canvasEl.value) return

    // Clear and reset transformations
    ctx.value.clearRect(0, 0, canvasState.canvasEl.value.width, canvasState.canvasEl.value.height)
    ctx.value.save() // Save the unscaled state
    ctx.value.scale(zoomLevel.value, zoomLevel.value) // Apply zoom
    ctx.value.translate(offsetX.value, offsetY.value) // Apply pan

    if (backgroundImageScaled.value) {
      ctx.value.drawImage(
        backgroundImageScaled.value.img,
        0,
        0,
        backgroundImageScaled.value.width,
        backgroundImageScaled.value.height
      )
    }

    shapes.value.forEach((shape) => {
      if (shape.type === "line") {
        drawLine(
          ctx.value,
          shape.startX,
          shape.startY,
          shape.endX,
          shape.endY,
          shape === selectedShape.value,
          zoomLevel.value,
          shape
        )
      } else if (shape.type === "polygon") {
        drawPolygon(ctx.value, shape, false, shape === selectedShape.value, zoomLevel.value)
      } else if (shape.type === "cotation") {
        drawCotation(
          ctx.value,
          shape.startX,
          shape.startY,
          shape.endX,
          shape.endY,
          shape.length,
          shape === selectedShape.value,
          zoomLevel.value,
          shape
        )
      }
    })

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
      )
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
      )
    }

    if (currentPolygon.value && currentPolygon.value.points.length > 0) {
      drawPolygon(ctx.value, currentPolygon.value, true, false, zoomLevel.value)
    }

    ctx.value.restore() // Restore to unscaled state for next draw cycle
  }

  return {
    redrawCanvas
  }
}