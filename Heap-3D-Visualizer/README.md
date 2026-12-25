# Heap Sort Visualization
Analysis of Algorithms project — Alishba Nadeem, BCS-F24-E30.

Open index.html in a browser, or open the folder in VS Code and use Live Server. No installation is required.

The interface follows the supplied reference: pale yellow workspace, green controls, red sort button and status bar, magenta array indices, yellow unsorted keys, green sorted keys and a boxed binary tree. The 3D view uses perspective and square nodes; drag to rotate, or use the rotation controls. 2D / 3D switches the depth effect.

## Operations
- Min Heap / Max Heap: build the selected heap from the array.
- Insert Key: enter a number and insert it, then sift up. If the array is not a heap, a max heap is built first.
- Delete Key: enter a value to delete one occurrence; replace it with the last key and repair the heap.
- Sort: build a max heap and sort ascending. Green keys are sorted and detached from the active heap.
- Click one key, enter a new value and press Change Selected. Click two keys to swap. Rebuild a heap after manual changes.
- Slow / Medium / Fast control animation delay. Pause and Start / Resume control playback. Reset restores the original array; Clear empties it. Trace opens the operation log.

## Complexity
| Operation | Time | Auxiliary space |
|---|---|---|
| Build min/max heap | O(n) | O(1) |
| Insert into a valid heap | O(log n) | O(1) |
| Delete by value | O(n) search + O(log n) repair | O(1) |
| Heap sort | O(n log n) | O(1) |
| Change selected value / swap | O(1) | O(1) |

Insert and delete may first require O(n) heap construction. Manual changes can invalidate heap order. Complexity describes the iterative algorithm, not rendering, animation, trace storage or the array itself. Heap sort is in-place and not stable. The displayed time does not depend on animation speed.
