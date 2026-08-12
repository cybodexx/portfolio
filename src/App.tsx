/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OS } from './components/OS';
import { CustomCursor } from './components/CustomCursor';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050202] text-white overflow-hidden">
      <CustomCursor />
      <OS />
    </div>
  );
}
