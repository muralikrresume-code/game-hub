import { fileURLToPath } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import express, { Request, Response } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import fs from "fs";
import path from "path";

// Type definitions
interface User {
  id: number;
  name: string;
  email: string;
}

interface Game {
  id: number;
  slug: string;
  name: string;
  added: number;
}

// App setup
const app = express();
const PORT = 3001;
const usersFilePath = path.join(__dirname, "data", "users.json");
const gamesFilePath = path.join(__dirname, "data", "games.json");
console.log("Full path to games.json:", path.resolve(gamesFilePath));
console.log("Directory contents:", fs.readdirSync(path.dirname(gamesFilePath)));
//const data = fs.readFileSync(usersFilePath, "utf-8");
//console.log("data@@@@:" + JSON.parse(data));

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173", // Update with your Vite frontend URL
  })
);
app.use(bodyParser.json());

// Helper functions
//Users
const readUsers = (): User[] => {
  try {
    const data = fs.readFileSync(usersFilePath, "utf-8");
    console.log("data@@@@:" + data);
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading users file:", error);
    return [];
  }
};

const writeUsers = (users: User[]): void => {
  try {
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing users file:", error);
  }
};

const readGames = (): User[] => {
  try {
    const data = fs.readFileSync(gamesFilePath, "utf-8");
    console.log("data@@@@:" + data);
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading games file:", error);
    return [];
  }
};

const writeGames = (games: Game[]): void => {
  try {
    fs.writeFileSync(gamesFilePath, JSON.stringify(games, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing games file:", error);
  }
};

// Comment out all routes and add just a basic test route
app.get("/", (req, res) => {
  res.send("Server is working");
});

// Then gradually uncomment other routes to find which one causes the crash

// Routes
app.get("/api/games", (req: Request, res: Response<User[]>) => {
  const games = readGames();
  res.json(games);
});
app.get("/api/users", (req: Request, res: Response<User[]>) => {
  const users = readUsers();
  res.json(users);
});

/* app.get(
  "/api/users/:id",
  (req: Request<{ id: string }>, res: Response<User | { message: string }>) => {
    const users = readUsers();
    const user = users.find((u) => u.id === parseInt(req.params.id));

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  }
);

app.post(
  "/api/users",
  (req: Request<{}, {}, Omit<User, "id">>, res: Response<User>) => {
    const users = readUsers();
    const newUser: User = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
      ...req.body,
    };

    if (!newUser.name || !newUser.email) {
      return res
        .status(400)
        .json({ message: "Name and email are required" } as any);
    }

    users.push(newUser);
    writeUsers(users);
    res.status(201).json(newUser);
  }
);

app.patch(
  "/api/users/:id",
  (
    req: Request<{ id: string }, {}, Partial<User>>,
    res: Response<User | { message: string }>
  ) => {
    const users = readUsers();
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = { ...users[userIndex], ...req.body };
    users[userIndex] = updatedUser;
    writeUsers(users);
    res.json(updatedUser);
  }
);

app.delete(
  "/api/users/:id",
  (req: Request<{ id: string }>, res: Response<User | { message: string }>) => {
    const users = readUsers();
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    const [deletedUser] = users.splice(userIndex, 1);
    writeUsers(users);
    res.json(deletedUser);
  }
);

// ----- GAMES Routes -----
app.get("/api/games", (req: Request, res: Response<Game[]>) => {
  const games = readGames();
  res.json(games);
});

app.get(
  "/api/games/:id",
  (req: Request<{ id: string }>, res: Response<Game | { message: string }>) => {
    const games = readGames();
    const game = games.find((g) => g.id === parseInt(req.params.id));
    if (game) {
      res.json(game);
    } else {
      res.status(404).json({ message: "Game not found" });
    }
  }
);

app.post(
  "/api/games",
  (req: Request<{}, {}, Omit<Game, "id">>, res: Response<Game>) => {
    const games = readGames();
    const newGame: Game = {
      id: games.length > 0 ? Math.max(...games.map((g) => g.id)) + 1 : 1,
      ...req.body,
    };

    if (!newGame.slug || !newGame.name) {
      return res
        .status(400)
        .json({ message: "Slug and name are required" } as any);
    }

    games.push(newGame);
    writeGames(games);
    res.status(201).json(newGame);
  }
);

app.patch(
  "/api/games/:id",
  (
    req: Request<{ id: string }, {}, Partial<Game>>,
    res: Response<Game | { message: string }>
  ) => {
    const games = readGames();
    const gameId = parseInt(req.params.id);
    const gameIndex = games.findIndex((g) => g.id === gameId);

    if (gameIndex === -1) {
      return res.status(404).json({ message: "Game not found" });
    }

    games[gameIndex] = { ...games[gameIndex], ...req.body };
    writeGames(games);
    res.json(games[gameIndex]);
  }
);

app.delete(
  "/api/games/:id",
  (req: Request<{ id: string }>, res: Response<{ message: string }>) => {
    const games = readGames();
    const gameId = parseInt(req.params.id);
    const gameIndex = games.findIndex((g) => g.id === gameId);

    if (gameIndex === -1) {
      return res.status(404).json({ message: "Game not found" });
    }

    games.splice(gameIndex, 1);
    writeGames(games);
    res.status(204).send();
  }
);

// Add this temporary route
app.get("/api/test-games", (req, res) => {
  try {
    const rawData = fs.readFileSync(gamesFilePath, "utf-8");
    res.send(rawData); // Return raw file content
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/debug", (req, res) => {
  res.json({
    __dirname,
    gamesFilePath,
    fileExists: fs.existsSync(gamesFilePath),
  });
}); */
// Start server
try {
  app.listen(PORT, () => {
    console.log(`__dirname:${__dirname}`);
    console.log(`gamesFilePath:${gamesFilePath}`);
    console.log(`fileExists:${fs.existsSync(gamesFilePath)}`);
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.log("Server failed to start:", error);
}
