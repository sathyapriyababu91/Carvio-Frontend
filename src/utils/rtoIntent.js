// The Home page "RTO" card opens the Buy page straight on its RTO tab.
// A small flag is enough, so App.js does not need to change.
let pending = false;

export const requestRTOTab = () => {
  pending = true;
};

// Reads the flag without clearing it (safe to call while rendering).
export const peekRTOTab = () => pending;

export const clearRTOTab = () => {
  pending = false;
};