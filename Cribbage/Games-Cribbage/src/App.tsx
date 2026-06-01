/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Game } from "./components/Game";
import { Overview } from "./components/Overview";

export default function App() {
  const [showOverview, setShowOverview] = useState(true);

  if (showOverview) {
    return <Overview onStart={() => setShowOverview(false)} />;
  }

  return <Game onShowRules={() => setShowOverview(true)} />;
}
