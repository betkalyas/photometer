# Canvas Component Documentation

## Overview

The Canvas component is the core drawing area of the Photometer application. It provides a flexible and interactive environment for creating and manipulating geometric shapes including lines, polygons, and dimension lines (cotation).

## Features

### Drawing Modes
- **Line Drawing**: Create straight lines between two points
- **Polygon Drawing**: Create multi-point polygons with automatic area calculation
- **Cotation Drawing**: Create dimension lines with length measurements
- **Pan Mode**: Navigate large drawings by dragging the viewport
- **Edit Mode**: Modify existing shapes by dragging nodes or moving entire shapes

### Visualization Features
- **Zoom and Pan**: Scale the view from 25% to 300% and navigate large drawings
- **Snapping**: Automatically align points to existing shape nodes for precision
- **Background Images**: Load and display reference images for tracing
- **Shape Selection**: Click to select shapes and view/edit their properties
- **Visual Feedback**: Highlight selected shapes and provide visual cues during drawing

### Export Capabilities
- **PNG Export**: Download the canvas as a PNG image
- **Data Persistence**: Save and load drawing data

## Component Structure

The Canvas component uses a composable architecture for clean separation of concerns:

```
Canvas.vue
├── useCanvas() - Main composable that combines all others
│   ├── useCanvasState() - Manages all canvas state
│   ├── useCanvasDrawing() - Handles drawing operations
│   ├── useCanvasInteractions() - Manages user interactions
│   ├── useShapeManagement() - Handles shape operations
│   └── useCanvasOperations() - Handles file operations
├── Toolbar.vue - Drawing tools and controls
└── ShapeInfoSidebar.vue - Shape properties and editing
```

## Recent Improvements

### Full Width Canvas with Floating Sidebar
The canvas now takes up the full available width with a small padding around the edges. The shape information sidebar has been converted to a floating panel that appears when a shape is selected and can be dismissed completely.

### Coordinate System Fixes
Fixed coordinate mapping issues that occurred when resizing the canvas:
- Added automatic canvas resizing using ResizeObserver
- Implemented proper preview line drawing during polygon creation
- Ensured consistent mouse coordinate mapping regardless of zoom level or pan position

### Performance Optimizations
- Added resize handling to maintain proper canvas dimensions
- Optimized preview drawing to work correctly with zoom and pan transformations
- Implemented proper cleanup of event listeners and observers

## Technical Implementation

### Canvas Sizing
The canvas element's `width` and `height` properties are automatically synchronized with its CSS display dimensions using a ResizeObserver. This ensures that mouse coordinates map correctly to drawing coordinates.

### Coordinate Transformations
All drawing operations account for the current zoom level and pan offset:
- Mouse coordinates are transformed from screen space to canvas space
- Drawing operations apply the inverse transformations to ensure proper placement
- Preview elements during drawing apply the same transformations as final elements

### Event Handling
The component handles various mouse events:
- **MouseDown**: Start drawing operations or select shapes
- **MouseMove**: Update drawing previews or pan the view
- **MouseUp**: Complete drawing operations or finalize interactions
- **Wheel**: Handle zooming in and out

## API

### Props
None (uses composables for state management)

### Events
Handled through composable callbacks:
- `update:drawingMode` - Change the current drawing mode
- `update:shape-dimensions` - Update polygon dimensions
- `update:shape-color` - Update shape color
- `delete-shape` - Remove a shape from the canvas
- `activate-edit-mode` - Switch to shape editing mode

### Methods
Provided by the `useCanvas` composable:
- `handleMouseDown`, `handleMouseMove`, `handleMouseUp` - Mouse event handlers
- `zoomIn`, `zoomOut`, `resetView` - View control methods
- `handleImageUpload`, `clearCanvas`, `downloadCanvas` - File operations
- `updateShapeDimensions`, `updateShapeColor`, `deleteShape` - Shape operations

## Styling

The component uses scoped CSS with external stylesheets for maintainability:
- `src/assets/css/canvas.css` - Base canvas styles
- `src/assets/css/shape-info-sidebar.css` - Sidebar styles
- Component-scoped styles for layout and positioning

## Future Enhancements

See `CANVAS_COMPONENT_PROPOSITIONS.md` for detailed improvement suggestions including:
- Touch support for mobile devices
- Keyboard shortcuts for common operations
- Undo/redo functionality
- Grid snapping and enhanced shape snapping
- Export options beyond PNG
- Layer support for complex drawings