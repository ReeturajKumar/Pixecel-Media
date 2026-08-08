import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// React Testing Library doesn't auto-unmount between tests outside of Jest —
// without this, one test's rendered tree can leak into the next.
afterEach(() => {
  cleanup();
});
