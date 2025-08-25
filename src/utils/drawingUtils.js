export function drawLine(ctx, startX, startY, endX, endY, isSelected = false, zoomLevel = 1.0, shape = null) {
  if (!ctx) return
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  // Use shape color if available, otherwise use default
  const defaultColor = "red"
  const shapeColor = shape && shape.color ? shape.color : defaultColor
  ctx.strokeStyle = isSelected ? "yellow" : shapeColor
  ctx.lineWidth = (isSelected ? 4 : 2) / zoomLevel // Adjust line width for zoom
  ctx.stroke()
}

export function drawPolygon(ctx, shape, inProgress = false, isSelected = false, zoomLevel = 1.0) {
  const points = shape.points
  if (!ctx || points.length < 1) return
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y)
  }
  if (!inProgress && points.length > 2) {
    ctx.closePath()
  }
  // Use shape color if available, otherwise use default
  const defaultColor = "blue"
  const shapeColor = shape && shape.color ? shape.color : defaultColor
  ctx.strokeStyle = isSelected ? "yellow" : shapeColor
  ctx.lineWidth = (isSelected ? 4 : 2) / zoomLevel // Adjust line width for zoom
  ctx.stroke()
  if (!inProgress) {
    // Use shape color with transparency for fill, otherwise use default
    const defaultFillColor = "rgba(0, 0, 255, 0.2)"
    const shapeFillColor = shape && shape.color ? 
      `rgba(${parseInt(shape.color.slice(1, 3), 16)}, ${parseInt(shape.color.slice(3, 5), 16)}, ${parseInt(shape.color.slice(5, 7), 16)}, 0.2)` : 
      defaultFillColor
    ctx.fillStyle = shapeFillColor
    ctx.fill()

    // Draw node labels for polygons
    if (points.length > 0) {
      // Calculate centroid of the polygon for label positioning
      let centerX = 0
      let centerY = 0
      for (let i = 0; i < points.length; i++) {
        centerX += points[i].x
        centerY += points[i].y
      }
      centerX /= points.length
      centerY /= points.length

      // Use the same color as the shape for labels
      ctx.fillStyle = shapeColor
      // Make the font bold
      ctx.font = `bold ${14 / zoomLevel}px Arial` // Adjust font size for zoom
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      points.forEach((point, index) => {
        const label = String.fromCharCode(65 + index) // A, B, C...
        
        // Position the label inside the polygon by moving it from the vertex toward the centroid
        // Calculate direction vector from vertex to centroid
        const dx = centerX - point.x
        const dy = centerY - point.y
        
        // Normalize and scale the vector to position the label inside the polygon
        const distance = Math.sqrt(dx * dx + dy * dy)
        const scale = distance > 0 ? Math.min(15 / zoomLevel, distance * 0.3) / distance : 0
        
        const labelX = point.x + dx * scale
        const labelY = point.y + dy * scale
        
        ctx.fillText(label, labelX, labelY)
      })
    }

    // Draw edge dimension labels (AB, BC values) for polygons with at least 3 points
    if (points.length >= 3) {
      // Use the same color as the shape for edge labels
      ctx.fillStyle = shapeColor
      // Make the font bold
      ctx.font = `bold ${12 / zoomLevel}px Arial` // Adjust font size for zoom
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      // Draw dimension value for AB edge (from A to B) if it exists
      if (points.length >= 2 && shape.longueur !== undefined && shape.longueur !== null) {
        const p1 = points[0] // Point A
        const p2 = points[1] // Point B
        
        // Calculate midpoint of the edge
        const midX = (p1.x + p2.x) / 2
        const midY = (p1.y + p2.y) / 2
        
        // Calculate edge vector
        const edgeDx = p2.x - p1.x
        const edgeDy = p2.y - p1.y
        
        // Calculate perpendicular vector for label offset
        const length = Math.sqrt(edgeDx * edgeDx + edgeDy * edgeDy)
        const perpDx = -edgeDy / length
        const perpDy = edgeDx / length
        
        // Position label with offset from the edge
        const labelOffset = 20 / zoomLevel
        const labelX = midX + perpDx * labelOffset
        const labelY = midY + perpDy * labelOffset
        
        // Show the AB dimension value
        ctx.fillText(`${shape.longueur}m`, labelX, labelY)
      }

      // Draw dimension value for BC edge (from B to C) if it exists
      if (points.length >= 3 && shape.largeur !== undefined && shape.largeur !== null) {
        const p1 = points[1] // Point B
        const p2 = points[2] // Point C
        
        // Calculate midpoint of the edge
        const midX = (p1.x + p2.x) / 2
        const midY = (p1.y + p2.y) / 2
        
        // Calculate edge vector
        const edgeDx = p2.x - p1.x
        const edgeDy = p2.y - p1.y
        
        // Calculate perpendicular vector for label offset
        const length = Math.sqrt(edgeDx * edgeDx + edgeDy * edgeDy)
        const perpDx = -edgeDy / length
        const perpDy = edgeDx / length
        
        // Position label with offset from the edge
        const labelOffset = 20 / zoomLevel
        const labelX = midX + perpDx * labelOffset
        const labelY = midY + perpDy * labelOffset
        
        // Show the BC dimension value
        ctx.fillText(`${shape.largeur}m`, labelX, labelY)
      }
    }

    // Display surface in the center of the polygon
    if (shape.surface !== null && shape.surface !== undefined) {
      // Calculate centroid of the polygon
      let centerX = 0
      let centerY = 0
      for (let i = 0; i < points.length; i++) {
        centerX += points[i].x
        centerY += points[i].y
      }
      centerX /= points.length
      centerY /= points.length

      const surfaceText = `${shape.surface} m²`
      // Make the font bold for surface text as well
      ctx.font = `bold ${16 / zoomLevel}px Arial` // Adjust font size for zoom
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      // Measure text for background rectangle
      const textMetrics = ctx.measureText(surfaceText)
      const textWidth = textMetrics.width
      const textHeight = 16 / zoomLevel // Approximate text height

      // Draw background rectangle with customizable color
      // Default to white with some transparency, but allow customization
      const backgroundColor = shape.surfaceBackgroundColor || "rgba(255, 255, 255, 0.8)"
      ctx.fillStyle = backgroundColor
      ctx.fillRect(
        centerX - textWidth / 2 - 5 / zoomLevel, // Add padding
        centerY - textHeight / 2 - 5 / zoomLevel,
        textWidth + 10 / zoomLevel,
        textHeight + 10 / zoomLevel
      )

      // Draw text with the same color as the shape
      ctx.fillStyle = shapeColor
      ctx.fillText(surfaceText, centerX, centerY)
    }
  }
}

export function drawCotation(ctx, startX, startY, endX, endY, length, isSelected = false, zoomLevel = 1.0, shape = null) {
  if (!ctx) return

  // Use shape color if available, otherwise use default
  const defaultColor = "green"
  const shapeColor = shape && shape.color ? shape.color : defaultColor
  ctx.strokeStyle = isSelected ? "yellow" : shapeColor
  ctx.lineWidth = (isSelected ? 2 : 1) / zoomLevel // Thicker line

  // Draw dimension line
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  ctx.stroke()

  // Draw extension lines (short lines perpendicular to dimension line)
  const angle = Math.atan2(endY - startY, endX - startX)
  const offset = 10 / zoomLevel // Adjust offset for zoom

  // Start extension line
  ctx.beginPath()
  ctx.moveTo(
    startX - offset * Math.sin(angle),
    startY + offset * Math.cos(angle)
  )
  ctx.lineTo(
    startX + offset * Math.sin(angle),
    startY - offset * Math.cos(angle)
  )
  ctx.stroke()

  // End extension line
  ctx.beginPath()
  ctx.moveTo(
    endX - offset * Math.sin(angle),
    endY + offset * Math.cos(angle)
  )
  ctx.lineTo(
    endX + offset * Math.sin(angle),
    endY - offset * Math.cos(angle)
  )
  ctx.stroke()

  // Draw text
  ctx.fillStyle = isSelected ? "yellow" : shapeColor
  // Make the font bold
  ctx.font = `bold ${12 / zoomLevel}px Arial` // Adjust font size for zoom
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"

  const midX = (startX + endX) / 2
  const midY = (startY + endY) / 2

  // Position text slightly above the dimension line
  const textOffsetX = -10 * Math.sin(angle) / zoomLevel
  const textOffsetY = 10 * Math.cos(angle) / zoomLevel

  ctx.save()
  ctx.translate(midX + textOffsetX, midY + textOffsetY)
  ctx.rotate(angle)
  ctx.fillText(`${length}px`, 0, 0)
  ctx.restore()
}