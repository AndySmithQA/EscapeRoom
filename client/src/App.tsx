import { Route, Routes } from "react-router-dom";
import { GameProvider } from "./game/GameContext";
import { Home } from "./pages/Home";
import { LostScreen } from "./pages/LostScreen";
import { PlayRedirect } from "./pages/PlayRedirect";
import { PlaySession } from "./pages/PlaySession";
import { RoomRoute } from "./pages/RoomRoute";
import { WinScreen } from "./pages/WinScreen";

export default function App() {
  return (
    <GameProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play/:roomCode" element={<PlaySession />}>
          <Route index element={<PlayRedirect />} />
          <Route path="won" element={<WinScreen />} />
          <Route path="lost" element={<LostScreen />} />
          <Route path=":roomSlug" element={<RoomRoute />} />
        </Route>
      </Routes>
    </GameProvider>
  );
}
