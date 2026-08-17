import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { messagingApi, ConversationsQuery, SendMessageInput, MessagePage } from '../api/messagingApi';
import { toChatMessage } from '../utils/messageMapper';
import { ChatMessage } from '../types';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

/**
 * Conversation list — polled every 20s (Stage 7 polling-cadence approval:
 * "20s conversation list"). Backend contract is REST + polling only, no
 * Realtime, and explicitly left the interval as DECISION_REQUIRED.
 */
export function useConversations(query: ConversationsQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['conversations', query],
    queryFn: () => messagingApi.getConversations(requireToken(), query),
    enabled: isAuthenticated,
    refetchInterval: 20_000,
  });
}

/**
 * Messages in the currently-open conversation — cursor-paginated
 * (`nextCursor`, backend-issued, never re-derived client-side), polled every
 * 5s while open (Stage 7 approval: "5s open chat"). Older pages are fetched
 * via `fetchNextPage`; the backend returns newest-first, so `pages` are
 * flattened in fetch order (newest page first) — callers reverse for display.
 */
export function useMessages(conversationId: string | null | undefined) {
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery({
    queryKey: ['messages', conversationId],
    queryFn: ({ pageParam }) => messagingApi.getMessages(requireToken(), conversationId as string, { limit: 30, cursor: pageParam }),
    getNextPageParam: (lastPage: MessagePage) => lastPage.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    enabled: isAuthenticated && !!conversationId,
    refetchInterval: 5_000,
  });
}

/** Flattens useMessages()'s pages into a single, oldest-first ChatMessage[] ready for rendering. */
export function flattenMessagePages(pages: MessagePage[] | undefined): ChatMessage[] {
  if (!pages) return [];
  // Each page is newest-first; pages themselves are fetched oldest-page-last
  // (page 0 = newest 30, page 1 = the 30 before that, ...). Reverse pages,
  // then reverse each page's contents, to get overall oldest-first order.
  return [...pages].reverse().flatMap((page) => [...page.data].reverse().map(toChatMessage));
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SendMessageInput) => messagingApi.sendMessage(requireToken(), conversationId, input),
    onSuccess: () => {
      // Re-fetch rather than hand-patch the cache — the backend is the only
      // source of the real id/status/createdAt, and the conversation list's
      // lastMessage/updatedCount also needs to reflect this send.
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useMarkMessageRead(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) => messagingApi.markMessageRead(requireToken(), messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useArchiveConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) => messagingApi.archiveConversation(requireToken(), conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useBlockUser() {
  return useMutation({
    mutationFn: (userId: string) => messagingApi.blockUser(requireToken(), userId),
  });
}

export function useGetOrCreateConversation() {
  return useMutation({
    mutationFn: (profileId: string) => messagingApi.getOrCreateConversation(requireToken(), profileId),
  });
}

export function useVoiceUploadUrl() {
  return useMutation({
    mutationFn: (conversationId: string) => messagingApi.createVoiceUploadUrl(requireToken(), conversationId),
  });
}

export function useVoicePlaybackUrl() {
  return useMutation({
    mutationFn: (messageId: string) => messagingApi.createVoicePlaybackUrl(requireToken(), messageId),
  });
}
