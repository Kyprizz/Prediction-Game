import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { GameState, Player } from '@shared/schema';

interface AdminPanelProps {
  gameState: GameState | null;
  onSendMessage: (message: any) => void;
  onTestScoreboard?: () => void;
}

export default function AdminPanel({ gameState, onSendMessage, onTestScoreboard }: AdminPanelProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [predictionValue, setPredictionValue] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!gameState) {
    return null;
  }

  const handlePlayerPrediction = (playerId: string, prediction: number) => {
    onSendMessage({
      type: 'makePrediction',
      playerId,
      prediction
    });
  };

  const handlePlayerPlayCard = (playerId: string, cardIndex: number) => {
    onSendMessage({
      type: 'playCard',
      playerId,
      cardIndex
    });
  };

  const handleStartGame = () => {
    onSendMessage({ type: 'startGame' });
  };

  const handleNewRound = () => {
    onSendMessage({ type: 'nextRound' });
  };

  const isSpecialRound = gameState.currentRoundIndex === 0 || gameState.currentRoundIndex === 13;
  const currentRoundCards = gameState.roundOrder[gameState.currentRoundIndex] || 1;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="bg-slate-900/95 backdrop-blur-sm border-yellow-500/30 text-white min-w-80">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-yellow-500 text-sm">Admin Controls</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-yellow-500 hover:text-yellow-400"
            >
              {isExpanded ? '−' : '+'}
            </Button>
          </div>
        </CardHeader>
        
        {isExpanded && (
          <CardContent className="space-y-4">
            {/* Game Status */}
            <div className="space-y-2">
              <div className="text-xs text-slate-300">
                <div>Round: {gameState.currentRoundIndex + 1}/14</div>
                <div>Cards: {currentRoundCards}</div>
                <div>Phase: {gameState.gamePhase}</div>
                {isSpecialRound && <Badge variant="outline" className="text-purple-400 border-purple-400">Special Round</Badge>}
              </div>
            </div>

            {/* Game Controls */}
            <div className="space-y-2">
              <Button 
                onClick={handleStartGame} 
                size="sm" 
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={gameState.gamePhase !== 'waiting'}
              >
                Start Game
              </Button>
              
              <Button 
                onClick={handleNewRound} 
                size="sm" 
                variant="outline"
                className="w-full"
                disabled={gameState.gamePhase === 'waiting' || gameState.gamePhase === 'finished'}
              >
                Force Next Round
              </Button>

              {onTestScoreboard && (
                <Button
                  onClick={onTestScoreboard}
                  size="sm"
                  variant="outline"
                  className="w-full border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                >
                  🏆 Preview Scoreboard
                </Button>
              )}
            </div>

            {/* Player Controls */}
            <div className="space-y-3">
              <Label className="text-xs text-slate-300">Player Actions</Label>
              
              {gameState.players.map((player) => (
                <div key={player.id} className="space-y-2 border border-slate-700 rounded p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{player.name}</span>
                    <div className="text-xs text-slate-400">
                      Pred: {player.prediction} | Wins: {player.wins} | Pts: {player.points}
                    </div>
                  </div>
                  
                  {/* Prediction Controls */}
                  {gameState.gamePhase === 'predicting' && (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        min="0"
                        max={currentRoundCards}
                        value={predictionValue}
                        onChange={(e) => setPredictionValue(parseInt(e.target.value) || 0)}
                        className="w-16 h-6 text-xs bg-slate-800 border-slate-600"
                        placeholder="0"
                      />
                      <Button
                        size="sm"
                        onClick={() => handlePlayerPrediction(player.id, predictionValue)}
                        className="h-6 text-xs bg-blue-600 hover:bg-blue-700"
                      >
                        Predict
                      </Button>
                    </div>
                  )}
                  
                  {/* Card Play Controls */}
                  {gameState.gamePhase === 'playing' && player.hand.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-xs text-slate-400">Play Card:</div>
                      <div className="flex flex-wrap gap-1">
                        {player.hand.map((card, index) => (
                          <Button
                            key={index}
                            size="sm"
                            onClick={() => handlePlayerPlayCard(player.id, index)}
                            className="h-6 px-2 text-xs bg-slate-700 hover:bg-slate-600"
                            title={`${card.rank}${card.suit}`}
                          >
                            {card.rank}{card.suit}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Current Trick Info */}
            {gameState.currentTrick.length > 0 && (
              <div className="space-y-2 border border-slate-700 rounded p-2">
                <Label className="text-xs text-slate-300">Current Trick</Label>
                {gameState.currentTrick.map((play, index) => (
                  <div key={index} className="text-xs text-slate-400">
                    {play.player.name}: {play.card.rank}{play.card.suit}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}