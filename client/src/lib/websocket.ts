import { useEffect, useRef, useState } from 'react';
import type { GameMessage } from '@shared/schema';

export function useWebSocket(onMessage: (message: GameMessage) => void) {
  const [isConnected, setIsConnected] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const onMessageRef = useRef(onMessage);
  const connectingRef = useRef(false);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout>();
  const lastHeartbeatRef = useRef<number>(Date.now());
  const connectionLostTimeoutRef = useRef<NodeJS.Timeout>();
  
  // Update the ref when the callback changes
  onMessageRef.current = onMessage;

  const startHeartbeat = () => {
    stopHeartbeat();
    heartbeatIntervalRef.current = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        
        // Check if we've received a pong response recently
        if (Date.now() - lastHeartbeatRef.current > 45000) {
          // Connection seems lost, trigger reconnection
          console.log('Heartbeat detected lost connection (no pong), attempting to reconnect...');
          setIsConnected(false);
          setIsReconnecting(true);
          stopHeartbeat();
          
          setTimeout(() => {
            connect();
          }, 1000);
        }
      } else {
        // Connection seems lost, trigger reconnection
        console.log('Heartbeat detected lost connection (socket not open), attempting to reconnect...');
        setIsConnected(false);
        setIsReconnecting(true);
        stopHeartbeat();
        
        setTimeout(() => {
          connect();
        }, 1000);
      }
    }, 15000); // Send ping every 15 seconds
  };

  const stopHeartbeat = () => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = undefined;
    }
  };

  const connect = () => {
    if (connectingRef.current || socketRef.current?.readyState === WebSocket.CONNECTING) {
      return;
    }
    
    connectingRef.current = true;
    
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log(`Attempting WebSocket connection to: ${wsUrl}`);
      const socket = new WebSocket(wsUrl);
      
      socket.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setIsReconnecting(false);
        socketRef.current = socket;
        connectingRef.current = false;
        lastHeartbeatRef.current = Date.now();
        
        // Start heartbeat to detect connection issues
        startHeartbeat();
      };
      
      socket.onmessage = (event) => {
        try {
          const message: GameMessage = JSON.parse(event.data);
          
          // Handle pong response to maintain connection
          if (message.type === 'pong') {
            lastHeartbeatRef.current = Date.now();
            return;
          }
          
          onMessageRef.current(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };
      
      socket.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setIsReconnecting(true);
        socketRef.current = null;
        connectingRef.current = false;
        stopHeartbeat();
        
        // Attempt to reconnect with exponential backoff
        const reconnectDelay = Math.min(2000 * Math.pow(2, 0), 30000); // Start with 2s, max 30s
        reconnectTimeoutRef.current = setTimeout(() => {
          if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
            console.log('Attempting to reconnect...');
            connect();
          }
        }, reconnectDelay);
      };
      
      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        console.error('WebSocket URL was:', wsUrl);
        connectingRef.current = false;
      };
      
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      connectingRef.current = false;
      // Retry connection
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 3000);
    }
  };

  const sendMessage = (message: any) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        ...message,
        timestamp: Date.now()
      }));
    } else {
      console.warn('WebSocket not connected. Cannot send message:', message);
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (connectionLostTimeoutRef.current) {
      clearTimeout(connectionLostTimeoutRef.current);
    }
    stopHeartbeat();
    if (socketRef.current) {
      socketRef.current.close();
    }
  };

  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    isReconnecting,
    sendMessage,
    disconnect
  };
}
