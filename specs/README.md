# Test Specifications

This directory contains unit tests for the Photometer application components and composables.

## Overview

The tests cover the following components and composables:

1. `Canvas.spec.js` - Tests for the main Canvas component
2. `Toolbar.spec.js` - Tests for the Toolbar component with zoom functionality
3. `ShapeInfoSidebar.spec.js` - Tests for the ShapeInfoSidebar component with color functionality
4. `useCanvas.spec.js` - Tests for the main useCanvas composable
5. `useCanvasState.spec.js` - Tests for the useCanvasState composable

## Key Changes Reflected in Tests

### Canvas Component

- Refactored to use composables instead of having all logic inline
- Added zoom level prop passing to the Toolbar component
- Added zoom level update handling from the Toolbar component
- Added color update handling from the ShapeInfoSidebar component
- **Updated to take full width with floating sidebar**
- **Fixed coordinate mapping issues with proper resize handling**
- **Improved preview line drawing during polygon creation**

### Toolbar Component

- Added zoom level input between zoom in/out buttons
- Added zoom level display as a percentage
- Added ability to update zoom level via input
- Added proper event handling for zoom level updates

### ShapeInfoSidebar Component

- Added color picker for selected shapes
- Added ability to update shape colors
- Added default colors for different shape types
- Added proper event handling for color updates

### Composables

- Created `useCanvas` as the main composable that combines all others
- Created `useCanvasState` for managing canvas state
- Created `useCanvasDrawing` for drawing functions
- Created `useCanvasInteractions` for handling user interactions
- Created `useShapeManagement` for shape-related operations
- Created `useCanvasOperations` for canvas operations (save, download, etc.)

### Drawing Utilities

- Updated drawing functions to use shape colors instead of hardcoded colors
- Added support for custom colors in all shape types
- Maintained default colors for backward compatibility

## Running Tests

To run the tests, use the following command:

```bash
npm run test
```

Note: You may need to install testing dependencies first:

```bash
npm install --save-dev @vue/test-utils vitest jsdom
```

## Test Coverage

The tests cover:

- Component rendering
- Prop passing
- Event emission
- Composable function returns
- State management
- Method availability

## CSS Refactoring

All inline styles have been moved to external CSS files in `src/assets/css/`:

- `canvas.css` - Styles for the Canvas component
- `toolbar.css` - Styles for the Toolbar component
- `shape-info-sidebar.css` - Styles for the ShapeInfoSidebar component
- `landing-page.css` - Styles for the LandingPage component
- `sidebar.css` - Styles for the Sidebar component
- `navbar.css` - Styles for the Navbar component
- `footer.css` - Styles for the Footer component
- `main-content.css` - Styles for the MainContent component
- `dashboard.css` - Styles for the Dashboard component
- `main.css` - Main CSS file that imports all others

## Component Documentation

For detailed documentation of the Canvas component, see:
- `specs/CANVAS_COMPONENT.md` - Complete documentation of the Canvas component
