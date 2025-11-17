import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';

export interface RealtimeNotification {
  id: string;
  type: 'test_completed' | 'test_started' | 'automation_executed' | 'email_sent' | 'segment_updated';
  title: string;
  message: string;
  timestamp: Date;
  data?: Record<string, any>;
}

export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const connect = useCallback(() => {
    try {
      // Construir URL do WebSocket baseado na URL atual
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/api/ws`;

      const websocket = new WebSocket(wsUrl);

      websocket.onopen = () => {
        console.log('WebSocket conectado');
        setIsConnected(true);
      };

      websocket.onmessage = (event) => {
        try {
          const notification: RealtimeNotification = JSON.parse(event.data);
          notification.timestamp = new Date(notification.timestamp);
          
          setNotifications((prev) => [notification, ...prev].slice(0, 50));

          // Mostrar toast com a notificação
          switch (notification.type) {
            case 'test_completed':
              toast.success(`✅ ${notification.title}`, {
                description: notification.message,
              });
              break;
            case 'automation_executed':
              toast.info(`⚙️ ${notification.title}`, {
                description: notification.message,
              });
              break;
            case 'email_sent':
              toast.success(`📧 ${notification.title}`, {
                description: notification.message,
              });
              break;
            case 'segment_updated':
              toast.info(`📊 ${notification.title}`, {
                description: notification.message,
              });
              break;
            default:
              toast.info(notification.title, {
                description: notification.message,
              });
          }
        } catch (error) {
          console.error('Erro ao processar notificação:', error);
        }
      };

      websocket.onerror = (error) => {
        console.error('Erro WebSocket:', error);
        setIsConnected(false);
      };

      websocket.onclose = () => {
        console.log('WebSocket desconectado');
        setIsConnected(false);
        // Tentar reconectar após 3 segundos
        setTimeout(() => {
          connect();
        }, 3000);
      };

      setWs(websocket);
    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
    }
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connect, ws]);

  const sendMessage = useCallback((message: any) => {
    if (ws && isConnected) {
      ws.send(JSON.stringify(message));
    }
  }, [ws, isConnected]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    isConnected,
    sendMessage,
    clearNotifications,
  };
}
