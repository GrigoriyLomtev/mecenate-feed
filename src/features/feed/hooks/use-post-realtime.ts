import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { sessionStore } from '../../../stores/session-store';
import {
  applyIncomingComment,
  updatePostLikeInCaches,
} from '../api/cache-updaters';
import { Author, Comment } from '../types';

type RealtimeEvent =
  | { type: 'ping' }
  | { type: 'like_updated'; postId: string; likesCount: number }
  | { type: 'comment_added'; postId: string; comment: Comment };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAuthor(value: unknown): value is Author {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.username === 'string' &&
    typeof value.displayName === 'string' &&
    typeof value.avatarUrl === 'string' &&
    typeof value.bio === 'string' &&
    typeof value.subscribersCount === 'number' &&
    typeof value.isVerified === 'boolean'
  );
}

function isComment(value: unknown): value is Comment {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.postId === 'string' &&
    isAuthor(value.author) &&
    typeof value.text === 'string' &&
    typeof value.createdAt === 'string'
  );
}

function parseRealtimeEvent(rawData: unknown): RealtimeEvent | null {
  if (typeof rawData !== 'string') {
    return null;
  }

  let payload: unknown;

  try {
    payload = JSON.parse(rawData);
  } catch {
    return null;
  }

  if (!isRecord(payload) || typeof payload.type !== 'string') {
    return null;
  }

  if (payload.type === 'ping') {
    return { type: 'ping' };
  }

  if (
    payload.type === 'like_updated' &&
    typeof payload.postId === 'string' &&
    typeof payload.likesCount === 'number'
  ) {
    return {
      likesCount: payload.likesCount,
      postId: payload.postId,
      type: 'like_updated',
    };
  }

  if (
    payload.type === 'comment_added' &&
    typeof payload.postId === 'string' &&
    isComment(payload.comment)
  ) {
    return {
      comment: payload.comment,
      postId: payload.postId,
      type: 'comment_added',
    };
  }

  return null;
}

export function usePostRealtime(postId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    let isDisposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let socket: WebSocket | null = null;

    const clearReconnectTimer = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const connect = () => {
      clearReconnectTimer();

      socket = new WebSocket(sessionStore.realtimeUrl);

      socket.onmessage = (event) => {
        const realtimeEvent = parseRealtimeEvent(event.data);

        if (!realtimeEvent || realtimeEvent.type === 'ping') {
          return;
        }

        if (realtimeEvent.type === 'like_updated') {
          updatePostLikeInCaches(queryClient, realtimeEvent.postId, {
            likesCount: realtimeEvent.likesCount,
          });
          return;
        }

        if (realtimeEvent.postId === postId) {
          applyIncomingComment(queryClient, realtimeEvent.comment);
        }
      };

      socket.onerror = () => {
        socket?.close();
      };

      socket.onclose = () => {
        if (!isDisposed) {
          reconnectTimer = setTimeout(connect, 1200);
        }
      };
    };

    connect();

    return () => {
      isDisposed = true;
      clearReconnectTimer();
      socket?.close();
    };
  }, [postId, queryClient]);
}
