# Canvas Component Improvement Propositions

## 1. Component Structure & Organization

### Current State
The component is well-structured with a clean separation of concerns using Vue 3 Composition API and custom composables.

### Propositions
- **Enhance Component Documentation**: Add JSDoc comments to explain the purpose of each imported composable and key methods.
- **Consider Component Splitting**: The component is already well-split, but you might consider extracting the canvas element and its event handlers into a separate sub-component for better organization.

## 2. State Management

### Current State
Uses a centralized composable system for state management which is good for maintainability.

### Propositions
- **Add Reactive Getters**: Consider adding computed properties for derived state values (e.g., formatted zoom level) to avoid repeated calculations in templates.
- **Improve Type Safety**: Add JSDoc type annotations for all refs and reactive objects returned by `useCanvas()` to improve IDE support and code clarity.

## 3. Event Handling

### Current State
Events are properly connected between the template and the composable.

### Propositions
- **Add Touch Support**: Implement touch event handlers (`@touchstart`, `@touchmove`, `@touchend`) to make the canvas work on mobile devices.
- **Optimize Event Listeners**: Consider using `.passive` modifier for wheel events to improve scroll performance:
  ```vue
  @wheel.passive="handleWheel"
  ```

## 4. Performance Optimizations

### Current State
The canvas redraws on every mouse move during drawing operations.

### Propositions
- **Implement Throttling**: Add throttling to `handleMouseMove` to prevent excessive redraws during continuous operations.
- **Use `useEventListener`**: Consider using VueUse's `useEventListener` for better event listener management.
- **Add Canvas Size Optimization**: Implement dynamic canvas sizing based on container dimensions with a `ResizeObserver`. **(IMPLEMENTED)**

## 5. User Experience Improvements

### Current State
The UI provides basic functionality with a toolbar and sidebar.

### Propositions
- **Add Keyboard Shortcuts**: Implement keyboard shortcuts for common actions (e.g., Ctrl+Z for undo, Delete for deleting shapes).
- **Improve Zoom Controls**: Add a dropdown with preset zoom levels (25%, 50%, 100%, 200%).
- **Add Loading States**: Implement loading indicators for image uploads and save operations.
- **Enhance Right Sidebar**: Add a default message when no shape is selected instead of hiding the entire sidebar content. **(PARTIALLY ADDRESSED - Sidebar is now floating and can be dismissed)**

## 6. Code Quality & Maintainability

### Current State
The component uses a clean composable architecture.

### Propositions
- **Add Error Boundaries**: Implement error handling for canvas operations (e.g., when getContext fails).
- **Add Proper Cleanup**: Ensure all event listeners and observers are properly cleaned up in `onUnmounted`. **(PARTIALLY ADDRESSED - ResizeObserver cleanup implemented)**
- **Improve Naming Conventions**: Consider renaming `rightSidebarCollapsed` to `isRightSidebarCollapsed` for clarity.

## 7. Accessibility

### Current State
Limited accessibility features.

### Propositions
- **Add ARIA Labels**: Include proper ARIA attributes for canvas element and toolbar buttons.
- **Implement Focus Management**: Add keyboard navigation support for toolbar buttons.
- **Add Screen Reader Support**: Implement live regions for announcing shape selection and operations.

## 8. Testing & Debugging

### Current State
Has spec files but could be enhanced.

### Propositions
- **Add Comprehensive Tests**: Expand test coverage for edge cases in drawing operations.
- **Add Debugging Tools**: Implement a debug mode that shows canvas coordinates, zoom level, and shape counts.

## 9. Feature Enhancements

### Current State
Supports basic drawing operations.

### Propositions
- **Add Undo/Redo**: Implement undo/redo functionality for all operations.
- **Add Shape Snapping**: Add grid snapping and shape-to-shape snapping for precise drawing.
- **Add Export Options**: Extend beyond PNG to include SVG and PDF export.
- **Add Layer Support**: Implement layers for organizing complex drawings.

## 10. Styling Improvements

### Current State
Uses external CSS files which is good for separation.

### Propositions
- **Add Responsive Design**: Implement responsive behavior for different screen sizes. **(PARTIALLY ADDRESSED - Canvas now takes full width)**
- **Enhance Visual Feedback**: Add visual indicators for active tools and hover states.
- **Improve Canvas Styling**: Add a more distinctive border or shadow to make the canvas stand out.