import { Navigate, useParams } from "react-router-dom";

export function PlayRedirect() {
  const { roomCode } = useParams<{ roomCode: string }>();
  return <Navigate to={`/play/${roomCode}/noc`} replace />;
}
