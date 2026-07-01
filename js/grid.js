// US tile-grid map layout.
// Each jurisdiction is placed at [row, col] on a grid that roughly preserves
// geographic position. This "tile grid map" style renders cleanly as 8-bit
// pixel blocks and lets territories appear as equal, visible tiles.
// Grid is 12 columns wide. Rows top (north) -> bottom (south).
window.GRID_LAYOUT = {
  //            row, col
  AK: [0, 0],
  ME: [0, 11],
  WI: [1, 5],                     VT: [1, 10], NH: [1, 11],
  WA: [2, 0], ID: [2, 1], MT: [2, 2], ND: [2, 3], MN: [2, 4], IL: [2, 5], MI: [2, 6],
              NY: [2, 9], MA: [2, 10], RI: [2, 11],
  OR: [3, 0], NV: [3, 1], WY: [3, 2], SD: [3, 3], IA: [3, 4], IN: [3, 5], OH: [3, 6],
  PA: [3, 8], NJ: [3, 9], CT: [3, 10],
  CA: [4, 0], UT: [4, 1], CO: [4, 2], NE: [4, 3], MO: [4, 4], KY: [4, 5], WV: [4, 6],
  VA: [4, 7], MD: [4, 8], DE: [4, 9],
              AZ: [5, 1], NM: [5, 2], KS: [5, 3], AR: [5, 4], TN: [5, 5], NC: [5, 6],
  SC: [5, 7], DC: [5, 8],
                          OK: [6, 3], LA: [6, 4], MS: [6, 5], AL: [6, 6], GA: [6, 7],
  HI: [7, 0], TX: [7, 3], FL: [7, 8],
  // Territories — placed along the bottom as a labeled band
  AS: [9, 3], GU: [9, 4], MP: [9, 5], PR: [9, 7], VI: [9, 8],
};

// Full display names for territories band label
window.TERRITORY_CODES = ["AS", "GU", "MP", "PR", "VI"];
window.GRID_COLS = 12;
window.GRID_ROWS = 10;
