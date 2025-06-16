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
  
  // Update the ref when the callback changes
  onMessageRef.current = onMessage;

  const startHeartbeat = () => {
    stopHeartbeat();
    heartbeatIntervalRef.current = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        lastHeartbeatRef.current = Date.now();
      }
    }, 30000); // Send ping every 30 seconds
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
          onMessageRef.current(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };
      
      socket.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        setIsReconnecting(true);
        socketRef.current = null;
        connectingRef.current = false;
        stopHeartbeat();
        
        // Attempt to reconnect after 2 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 2000);
      };
      
      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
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
