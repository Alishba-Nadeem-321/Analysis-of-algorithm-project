# Analysis of Algorithm Project — Quick Sort

Traditional yellow/red visualization of Hoare partitioning, implemented with HTML, CSS and JavaScript. Open `index.html` in a browser or use VS Code Live Server. No dependencies required.

## Controls
- Select Strings, Integers or Decimals (switching resets the sample).
- Enter a key and click INSERT. START sorts; click PAUSE or RESUME during animation.
- RESET restores the sample for the selected type; CLEAR removes all keys.
- Select Slow, Medium or Fast to change the animation delay.
- The right panel highlights the current pseudocode line; the array shows i and j, comparisons and swaps.

## Complexity
For quicksort, best and average time O(n log n), worst time O(n²). Recursive stack space is O(log n) average and O(n) worst. This implementation uses the first element as pivot, so already sorted inputs can cause worst-case behavior. These bounds exclude visualization and logging overhead. Hoare partition returns a split index, not necessarily the final pivot location.

## GitHub
Add this folder to your existing Analysis-of-algorithm-project repository, preferably under `quick-sort/` to preserve the heap visualizer. Commit and push from your local authenticated Git terminal.
