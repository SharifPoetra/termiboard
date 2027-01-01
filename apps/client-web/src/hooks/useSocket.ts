import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { ServerToClientEvents, ClientToServerEvents } from '@termiboard/core';

interface UseSocketOptions {
  boardId?: string | null;
  subscribeNotifications?: boolean;
}

export const useSocket = (options?: UseSocketOptions) => {
  const [socket, setSocket] = useState<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const boardId = options?.boardId;
  const subscribeNotifications = options?.subscribeNotifications;

  useEffect(() => {
    if (!token) return;
    if (!boardId && !subscribeNotifications) return;

    // Fetch the backend URL dynamically from Vite's environment variables
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

    // Initialize socket connection using the dynamic gateway URL
    const instance = io(backendUrl, {
      auth: { token },
      transports: ['websocket'],
    });

    // Publish through state so consumers re-render once the connection is live
    void Promise.resolve().then(() => setSocket(instance));

    instance.on('connect', () => {
      if (boardId) {
        console.log(`[WS] Tunneling board room: ${boardId}`);
        instance.emit('join_board', boardId);
      }
      if (subscribeNotifications && user?.id) {
        console.log(`[WS] Subscribing to notification tunnel for user: ${user.id}`);
        instance.emit('subscribe_notifications', user.id);
      }
    });

    instance.on('disconnect', () => {
      console.log('[WS] Disconnected from gateway stream.');
    });

    instance.on('connect_error', (err) => {
      console.error('[WS] Connection auth failure:', err.message);
    });

    // Cleanup connection stream when component unmounts or boardId shifts
    return () => {
      instance.disconnect();
      setSocket(null);
    };
  }, [boardId, subscribeNotifications, token, user?.id]);

  return socket;
};
