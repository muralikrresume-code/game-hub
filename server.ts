import express, { Request, Response } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { promises as fs } from "fs";
import path from "path";

import { dirname } from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(new URL(import.meta.url));
const __dirname = dirname(__filename);

// Constants
const PORT = 3001;
const DATA_PATH = path.join(__dirname, "data");
const GENRES_FILE = path.join(DATA_PATH, "genres.json");

// Type definitions
interface Game {
  id: number;
  slug: string;
  name: string;
  added: number;
}

interface Genre {
  id: number;
  name: string;
  slug: string;
  games_count: number;
  image_background: string;
  games: Game[];
}

// App setup
const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(bodyParser.json());

// Helper functions
async function readGenres(): Promise<Genre[]> {
  try {
    const data = await fs.readFile(GENRES_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading genres file:", error);
    return [];
  }
}

async function writeGenres(genres: Genre[]): Promise<void> {
  try {
    await fs.writeFile(GENRES_FILE, JSON.stringify(genres, null, 2));
  } catch (error) {
    console.error("Error writing genres file:", error);
    throw error;
  }
}

// Routes
// Add this route with your other routes (before server startup)

// GET all games from all genres (with optional filtering)
app.get("/api/games", async (req, res) => {
  try {
    const { search, genre, limit } = req.query;
    const genres = await readGenres();

    // Aggregate all games with their genre information
    let allGames = genres.flatMap((genreItem) =>
      genreItem.games.map((game) => ({
        ...game,
        genre: {
          id: genreItem.id,
          name: genreItem.name,
          slug: genreItem.slug,
          image_background: genreItem.image_background,
        },
      }))
    );

    /* // Apply filters if provided
    if (search) {
      const searchTerm = search.toString().toLowerCase();
      allGames = allGames.filter(
        (game) =>
          game.name.toLowerCase().includes(searchTerm) ||
          (game.description &&
            game.description.toLowerCase().includes(searchTerm))
      );
    }

    if (genre) {
      const genreSlug = genre.toString().toLowerCase();
      allGames = allGames.filter(
        (game) => game.genre.slug.toLowerCase() === genreSlug
      );
    }

    if (limit) {
      const limitNum = parseInt(limit.toString());
      allGames = allGames.slice(0, limitNum);
    } */

    res.json(allGames);
  } catch (error) {
    console.error("Error fetching all games:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET all genres
app.get("/api/genres", async (req: Request, res: Response<Genre[]>) => {
  try {
    const genres = await readGenres();
    res.json(genres);
  } catch (error) {
    res.status(500).json([]);
  }
});

// GET single genre
app.get(
  "/api/genres/:id",
  async (req: Request, res: Response<Genre | { message: string }>) => {
    try {
      const genres = await readGenres();
      const genre = genres.find((g) => g.id === parseInt(req.params.id));

      if (!genre) {
        return res.status(404).json({ message: "Genre not found" });
      }

      res.json(genre);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// POST new genre
app.post(
  "/api/genres",
  async (
    req: Request<{}, {}, Omit<Genre, "id" | "games">>,
    res: Response<Genre>
  ) => {
    try {
      const genres = await readGenres();
      const newGenre: Genre = {
        id: genres.length > 0 ? Math.max(...genres.map((g) => g.id)) + 1 : 1,
        games: [],
        ...req.body,
      };

      if (!newGenre.name || !newGenre.slug) {
        return res
          .status(400)
          .json({ message: "Name and slug are required" } as any);
      }

      genres.push(newGenre);
      await writeGenres(genres);
      res.status(201).json(newGenre);
    } catch (error) {
      res.status(500).json({ message: "Server error" } as any);
    }
  }
);

// PUT update genre
app.put(
  "/api/genres/:id",
  async (
    req: Request<{ id: string }, {}, Partial<Genre>>,
    res: Response<Genre | { message: string }>
  ) => {
    try {
      const genres = await readGenres();
      const genreId = parseInt(req.params.id);
      const genreIndex = genres.findIndex((g) => g.id === genreId);

      if (genreIndex === -1) {
        return res.status(404).json({ message: "Genre not found" });
      }

      // Preserve existing games array
      const existingGames = genres[genreIndex].games;
      const updatedGenre = {
        ...genres[genreIndex],
        ...req.body,
        games: existingGames,
      };

      genres[genreIndex] = updatedGenre;
      await writeGenres(genres);
      res.json(updatedGenre);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// DELETE genre
app.delete(
  "/api/genres/:id",
  async (req: Request, res: Response<{ message: string }>) => {
    try {
      const genres = await readGenres();
      const genreId = parseInt(req.params.id);
      const updatedGenres = genres.filter((g) => g.id !== genreId);

      if (genres.length === updatedGenres.length) {
        return res.status(404).json({ message: "Genre not found" });
      }

      await writeGenres(updatedGenres);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// GAMES CRUD within a genre

// POST game to genre
app.post(
  "/api/genres/:genreId/games",
  async (
    req: Request<{ genreId: string }, {}, Omit<Game, "id">>,
    res: Response<Game | { message: string }>
  ) => {
    try {
      const genres = await readGenres();
      const genreId = parseInt(req.params.genreId);
      const genreIndex = genres.findIndex((g) => g.id === genreId);

      if (genreIndex === -1) {
        return res.status(404).json({ message: "Genre not found" });
      }

      const genreGames = genres[genreIndex].games;
      const newGame: Game = {
        id:
          genreGames.length > 0
            ? Math.max(...genreGames.map((g) => g.id)) + 1
            : 1,
        ...req.body,
      };

      if (!newGame.name || !newGame.slug) {
        return res.status(400).json({ message: "Name and slug are required" });
      }

      genres[genreIndex].games.push(newGame);
      await writeGenres(genres);
      res.status(201).json(newGame);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// PUT update game in genre
app.put(
  "/api/genres/:genreId/games/:gameId",
  async (
    req: Request<{ genreId: string; gameId: string }, {}, Partial<Game>>,
    res: Response<Game | { message: string }>
  ) => {
    try {
      const genres = await readGenres();
      const genreId = parseInt(req.params.genreId);
      const gameId = parseInt(req.params.gameId);

      const genreIndex = genres.findIndex((g) => g.id === genreId);
      if (genreIndex === -1) {
        return res.status(404).json({ message: "Genre not found" });
      }

      const gameIndex = genres[genreIndex].games.findIndex(
        (g) => g.id === gameId
      );
      if (gameIndex === -1) {
        return res.status(404).json({ message: "Game not found" });
      }

      const updatedGame = {
        ...genres[genreIndex].games[gameIndex],
        ...req.body,
      };
      genres[genreIndex].games[gameIndex] = updatedGame;

      await writeGenres(genres);
      res.json(updatedGame);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// DELETE game from genre
app.delete(
  "/api/genres/:genreId/games/:gameId",
  async (
    req: Request<{ genreId: string; gameId: string }>,
    res: Response<{ message: string }>
  ) => {
    try {
      const genres = await readGenres();
      const genreId = parseInt(req.params.genreId);
      const gameId = parseInt(req.params.gameId);

      const genreIndex = genres.findIndex((g) => g.id === genreId);
      if (genreIndex === -1) {
        return res.status(404).json({ message: "Genre not found" });
      }

      const initialLength = genres[genreIndex].games.length;
      genres[genreIndex].games = genres[genreIndex].games.filter(
        (g) => g.id !== gameId
      );

      if (genres[genreIndex].games.length === initialLength) {
        return res.status(404).json({ message: "Game not found" });
      }

      await writeGenres(genres);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Handle process termination
process.on("SIGINT", () => {
  console.log("\nServer shutting down...");
  server.close(() => {
    console.log("Server process terminated");
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  server.close(() => process.exit(1));
});

// Handle unhandled rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});
