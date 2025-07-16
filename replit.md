# Prediction Card Game - Replit Configuration

## Overview

This is a real-time multiplayer card game application called "Prediction" built with a full-stack TypeScript architecture. Players make predictions about how many tricks they'll win in each round, then play cards to try to achieve their predictions. The game features multiple rounds with varying hand sizes and includes special rounds where players can see each other's cards.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: React hooks with local state management
- **Real-time Communication**: WebSocket connection for live game updates
- **Routing**: Wouter for lightweight client-side routing
- **Data Fetching**: TanStack Query for server state management

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Real-time**: WebSocket server for game communication
- **Session Management**: In-memory game sessions with automatic cleanup
- **API Design**: RESTful endpoints with WebSocket event handling

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured for Neon serverless)
- **Schema**: User management and game state persistence
- **Migrations**: Drizzle Kit for schema management

## Key Components

### Game Logic
- **Card System**: Standard 52-card deck with suit strength ordering (♣ < ♠ < ♥ < ♦)
- **Round Structure**: Variable rounds with 1-13 cards per player
- **Special Rounds**: Players can see opponents' cards during prediction phase
- **Scoring System**: Points awarded for correct predictions with bonuses

### Real-time Communication
- **Player Support**: 2-7 players per game session with custom names
- **WebSocket Events**: Bidirectional communication for game state updates
- **Event Types**: Game start, round progression, predictions, card plays, scoring
- **Connection Management**: Automatic reconnection with connection status tracking
- **Session Cleanup**: Inactive sessions automatically removed

### UI Components
- **Game Table**: Visual representation of the playing field
- **Player Areas**: Individual player status and card management
- **Modals**: Prediction input and winner announcement
- **Game Log**: Real-time event history with timestamps
- **Responsive Design**: Mobile-first approach with desktop enhancements

## Data Flow

1. **Game Initialization**: Players join via WebSocket connection
2. **State Synchronization**: Server broadcasts game state to all connected clients
3. **Player Actions**: Predictions and card plays sent to server via WebSocket
4. **State Updates**: Server processes actions and broadcasts updated state
5. **Persistence**: Critical game data stored in PostgreSQL database
6. **Session Management**: Active games maintained in server memory

## External Dependencies

### Production Dependencies
- **UI Framework**: React ecosystem (@radix-ui components, React Query)
- **Database**: Drizzle ORM with Neon PostgreSQL driver
- **WebSockets**: Native WebSocket API with custom reconnection logic
- **Styling**: Tailwind CSS with class variance authority for component variants
- **Utilities**: Date manipulation (date-fns), class merging (clsx)

### Development Dependencies
- **Build Tools**: Vite with React plugin and TypeScript support
- **Code Quality**: TypeScript strict mode configuration
- **Development Server**: Express with Vite middleware in development
- **Asset Handling**: Vite asset optimization and hot module replacement

## Deployment Strategy

### Build Process
- **Client Build**: Vite builds React application to `dist/public`
- **Server Build**: esbuild bundles Express server to `dist/index.js`
- **Asset Optimization**: Vite handles code splitting and asset optimization

### Environment Configuration
- **Development**: Hot reloading with Vite dev server
- **Production**: Compiled assets served by Express static middleware
- **Database**: Environment variable configuration for database connection
- **Scaling**: Replit autoscale deployment target for automatic scaling

### Replit Integration
- **Modules**: Node.js 20, web server, and PostgreSQL 16
- **Port Configuration**: Server runs on port 5000, exposed on port 80
- **Workflows**: Automated development server startup
- **Database**: PostgreSQL provisioned via Replit modules

## User Preferences

Preferred communication style: Simple, everyday language.

## Testing Features

### Admin Panel
- **Location**: Bottom-right corner of game interface (expandable with + button)
- **Manual Testing Controls**: Complete control over all players for thorough testing
- **Player Actions**: Make predictions and play cards for any player
- **Game Control**: Start games, force round advancement, view game state
- **Round Information**: Current round, card count, game phase, special round indicators

### Special Round Features
- **Rounds 1 & 14**: Players see others' cards but not their own during prediction phase
- **Visual Indicators**: Purple "Special Round" badges on player areas
- **Turn-based Predictions**: Players make predictions in order with live updates

## Changelog

- June 13, 2025: Initial setup with multiplayer prediction card game
- June 13, 2025: Added special round mechanics for rounds 1 and 14
- June 13, 2025: Implemented admin panel for comprehensive manual testing
- June 13, 2025: Fixed card visibility logic and layout improvements
- June 13, 2025: Completed full multiplayer functionality with host-only game start and turn-based gameplay
- June 13, 2025: Fixed turn order system - same player starts every trick within a round
- June 13, 2025: Fixed round skipping issue with race condition protection
- June 13, 2025: Added transitioning game phase to prevent duplicate round progression calls
- June 13, 2025: Added comprehensive game sounds (card playing, trick wins, round/game endings)
- June 13, 2025: Enhanced turn indicators with clear "It's your turn!" vs "Player X's turn" messaging
- June 13, 2025: Improved final results table showing all players ranked by points and tricks won
- June 13, 2025: Implemented mid-game join prevention - players cannot join after game starts
- June 13, 2025: Added fullscreen mobile optimization for iOS and Android devices with PWA support
- June 13, 2025: Added "Join Existing Game" feature allowing players to enter game URLs or IDs to join sessions
- June 13, 2025: Implemented intelligent session cleanup (7-minute timeout when all players offline) with URL recycling
- June 13, 2025: Fixed mobile header layout with responsive "Share Link" button positioning
- June 14, 2025: Added emoji reaction system with 10 emoji options, floating animations, and unique sound effects for each emoji
- June 14, 2025: Added chat messaging system with text input dialog, multi-player simultaneous display, and longer viewing time for messages
- June 14, 2025: Fixed emoji and chat duplication issues with robust cleanup system - messages now appear once and disappear permanently after viewing time
- June 14, 2025: Added card animation effects with smooth hover, click, and trick display animations using custom CSS keyframes
- June 14, 2025: Implemented procedurally generated background music system with volume controls - completely copyright-free using Web Audio API synthesis
- June 14, 2025: Enhanced background music to full melodic system with chord progressions (C-Am-F-G), layered harmonies, vibrato effects, and natural note envelopes
- June 14, 2025: Replaced harsh oscillator tones with gentle C major scale melody - soft piano-like notes with smooth envelopes and very low volume for pleasant ambiance
- June 14, 2025: Enhanced background music with uplifting C-Am-F-G chord progression, added gentle melody line and fifth harmonics for more energetic yet relaxing atmosphere, fixed continuous playback timing
- June 14, 2025: Completely rebuilt background music system with simple mute/unmute toggle - reliable C-G-Am-F progression with energetic melody, automatic 10-second cycles, device volume control only
- June 14, 2025: Finalized background music system - removed test beep, created energetic 8-note melody sequence (C-E-G-C-A-F-D-C) that plays immediately on unmute and repeats every 5 seconds continuously
- June 14, 2025: Removed background music system completely - players prefer to focus on gameplay without distractions, keeping only essential game sound effects (card playing, emoji reactions, trick wins, round changes)
- June 14, 2025: Enhanced player reconnection system - players can now rejoin ongoing games after losing connection by using the same game URL, maintaining their position and game state
- June 14, 2025: Added connection status monitoring with visual indicator - players can see when they're online/offline/reconnecting, automatic rejoin on connection recovery, heartbeat system prevents silent disconnections
- June 16, 2025: Fixed card visibility issues across all rounds with comprehensive game state broadcasts - players now see remaining cards after each play in all 14 rounds
- June 16, 2025: Enhanced round progression logging to prevent round skipping and verify correct sequence [1,2,3,4,5,6,7,7,6,5,4,3,2,1]
- June 16, 2025: Added scrollable chat history to emoji panel - shows all previous lobby messages with timestamps and player names
- June 16, 2025: Implemented persistent chat history for reconnecting players - all messages and emojis are restored when players rejoin after disconnection
- June 16, 2025: Fixed chat message duplication issues by simplifying message handling logic - messages now appear once and display correctly in scrollable history
- June 16, 2025: Fixed emoji duplication issues with proper deduplication logic and click debouncing - single emoji taps now send only one emoji reaction
- June 16, 2025: Fixed historical message floating animation issue - new players only see historical messages in chat history section, not as floating animations on screen
- June 16, 2025: Implemented batch processing for historical messages to prevent individual messages from showing as floating animations - historical data now sent as complete batches
- June 13, 2025: Fixed round skipping issue caused by race condition in nextRound handler - removed duplicate currentRoundIndex increment
- June 13, 2025: Fixed floating animation issue for historical messages and emojis - new players only see live reactions, historical items only appear in chat history
- June 13, 2025: Enhanced connection monitoring system with improved heartbeat detection, better reconnection handling, and immediate game state restoration after reconnection
- June 13, 2025: Fixed first emoji and message display issue by separating live vs historical message handling - first reactions now show properly as floating animations
- June 14, 2025: Fixed reconnection name persistence issue - players no longer need to re-enter their name when reconnecting after disconnection, names are saved in localStorage and automatically restored
- June 14, 2025: Fixed chat history restoration on reconnection - historical messages and emojis are now properly restored when players reconnect, clearing processed message IDs and replacing batch history
- June 14, 2025: Fixed host reconnection issue - host can now start games after reconnecting by correcting localStorage key mismatch (playerId vs playerId_${gameId})
- June 14, 2025: Enhanced disconnection detection - players now see clear "Connection Lost" dialog after 5 seconds offline with options to refresh or wait for auto-reconnect
- June 14, 2025: Improved WebSocket heartbeat system - more frequent ping/pong (15-second intervals) with better connection health monitoring and automatic reconnection attempts
- June 14, 2025: Fixed round skipping issue - added comprehensive validation to prevent race conditions in round progression, enhanced logging for round transitions
- June 14, 2025: Extended session cleanup timeout - increased from 7 minutes to 30 minutes to prevent premature session deletion during disconnections