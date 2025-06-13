import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Game from "@/pages/game";
import Welcome from "@/pages/welcome";

function Router() {
  // Check if there's a game ID in the URL
  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get('game');

  return (
    <Switch>
      <Route path="/" component={gameId ? Game : Welcome} />
      <Route path="/game" component={Game} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
