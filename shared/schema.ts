import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  status: text("status").notNull(), // 'waiting', 'playing', 'finished'
  currentRound: integer("current_round").default(0),
  currentPhase: text("current_phase").notNull(), // 'dealing', 'predicting', 'playing', 'scoring'
  players: jsonb("players").notNull(), // Array of player data
  gameState: jsonb("game_state").notNull(), // Current game state
  createdAt: integer("created_at").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameSchema = createInsertSchema(games).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;

// Game-specific types
export interface Card {
  rank: string;
  suit: string;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  prediction: number;
  wins: number;
  points: number;
  connected: boolean;
}

export interface GameState {
  id: string;
  players: Player[];
  currentRound: number;
  roundOrder: number[];
  currentRoundIndex: number;
  startingPlayerIndex: number;
  currentPlayerIndex: number;
  deck: Card[];
  currentTrick: { player: Player; card: Card }[];
  gamePhase: 'waiting' | 'dealing' | 'predicting' | 'playing' | 'scoring' | 'finished' | 'transitioning';
  winner?: Player;
  hostId?: string;
}

export interface EmojiReaction {
  id: string;
  emoji: string;
  playerId: string;
  playerName: string;
  timestamp: number;
  x: number;
  y: number;
}

export interface ChatMessage {
  id: string;
  message: string;
  playerId: string;
  playerName: string;
  timestamp: number;
  x: number;
  y: number;
}

export interface GameMessage {
  type: 'gameState' | 'playerJoined' | 'playerLeft' | 'gameStarted' | 'roundStarted' | 'cardPlayed' | 'trickWon' | 'roundEnded' | 'gameEnded' | 'predictionMade' | 'error' | 'specialRoundStarted' | 'playerTurnToPredictSpecial' | 'cardsRevealed' | 'specialRoundWinner' | 'playerTurnToPredict' | 'allPredictionsMade' | 'emojiReaction' | 'chatMessage' | 'chatHistoryBatch' | 'emojiHistoryBatch' | 'reconnected';
  data: any;
  playerId?: string;
  timestamp: number;
}
