import { useEffect, useState } from "react";
import apiClient from "../services/api-client";
import { CanceledError } from "axios";

interface Game {
  id: number;
  name: string;
  genre: number;
}

interface FeatchGamesResponse {
  count: number;
  results: Game[];
}

const useGames = () => {
  const [games, setGames] = useState<Game[]>();
  const [error, setError] = useState();

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .get<Game[]>("games", { signal: controller.signal })
      .then((res) => {
        setGames(res.data);

        return () => controller.abort();
      })
      .catch((err) => {
        if (err instanceof CanceledError) return;
        setError(err.message);
      });
  }, []);

  return { games, error };
};
export default useGames;
