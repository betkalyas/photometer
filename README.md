# Photometer

This is a Vue 3 application built with Vite that provides image analysis and drawing tools.

## Key Features

- Image upload and display
- Drawing tools (lines, polygons, cotations)
- Zoom and pan functionality
- Shape measurement and dimensioning
- Canvas export functionality

## Major Refactoring Changes

### Component Restructuring
- Refactored the large Canvas.vue component into smaller, more manageable pieces
- Created multiple composables to handle different aspects of the canvas functionality:
  - `useCanvas` - Main composable that combines all others
  - `useCanvasState` - Manages canvas state (refs, constants, etc.)
  - `useCanvasDrawing` - Handles drawing functions
  - `useCanvasInteractions` - Manages user interactions (mouse events, zoom, pan)
  - `useShapeManagement` - Handles shape-related operations
  - `useCanvasOperations` - Manages canvas operations (save, download, clear)

### CSS Restructuring
- Moved all inline styles to external CSS files in `src/assets/css/`
- Created separate CSS files for each component:
  - `canvas.css`
  - `toolbar.css`
  - `shape-info-sidebar.css`
  - `landing-page.css`
  - `sidebar.css`
  - `navbar.css`
  - `footer.css`
  - `main-content.css`
  - `dashboard.css`
- Created a main CSS file that imports all component styles

### Zoom Functionality Enhancement
- Added a zoom level input between the zoom in/out buttons in the toolbar
- Zoom level is displayed as a percentage
- Users can directly input a zoom level between 50% and 200%
- Zoom level is properly synchronized between the canvas and toolbar

### Color Customization Feature
- Added a color picker in the right sidebar for selected shapes
- Users can customize the color of lines, polygons, and cotations
- Default colors for each shape type (red for lines, blue for polygons, green for cotations)
- Real-time color updates on the canvas
- Color persistence for shapes

## Recent Improvements

### Canvas Layout and Usability
- Canvas now takes full width with small padding around edges
- Shape information sidebar converted to floating panel that can be dismissed completely
- Improved visual design and layout consistency

### Coordinate System Fixes
- Fixed coordinate mapping issues that occurred when resizing the canvas
- Added automatic canvas resizing using ResizeObserver
- Implemented proper preview line drawing during polygon creation
- Ensured consistent mouse coordinate mapping regardless of zoom level or pan position

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Run Tests

```sh
npm run test
```

Note: You may need to install testing dependencies first:

```sh
npm install --save-dev @vue/test-utils vitest jsdom
```

## Directory Structure

- `src/components/` - Vue components
- `src/composables/` - Vue composables
- `src/assets/css/` - CSS stylesheets
- `src/test/` - Test setup and mocks
- `specs/` - Unit tests and documentation