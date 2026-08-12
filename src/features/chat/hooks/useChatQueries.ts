import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../api/chatService';
import { ChatMessage } from '../types';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => chatService.getConversations(),
  });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => chatService.getMessages(conversationId),
    enabled: !!conversationId,
    // Note: For reverse infinite scrolling, this would be useInfiniteQuery
    // For MVP, we use standard query assuming grouping
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (msg: Omit<ChatMessage, 'id' | 'createdAt' | 'status'>) => chatService.sendMessage(msg),
    onMutate: async (newMsg) => {
      await queryClient.cancelQueries({ queryKey: ['messages', newMsg.conversationId] });
      
      const previousMessages = queryClient.getQueryData<ChatMessage[]>(['messages', newMsg.conversationId]);
      
      // Optimistically append the message with SENDING status
      const optimisticMsg: ChatMessage = {
        ...newMsg,
        id: `opt-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'SENDING'
      } as ChatMessage;

      if (previousMessages) {
        queryClient.setQueryData<ChatMessage[]>(['messages', newMsg.conversationId], [...previousMessages, optimisticMsg]);
      }
      
      return { previousMessages, optimisticMsgId: optimisticMsg.id };
    },
    onSuccess: (savedMsg, variables, context) => {
      // Replace the optimistic message with the real one from the server (which has status 'SENT')
      queryClient.setQueryData<ChatMessage[]>(['messages', savedMsg.conversationId], (old) => {
        if (!old) return [savedMsg];
        return old.map(msg => msg.id === context?.optimisticMsgId ? savedMsg : msg);
      });
    },
    onError: (err, newMsg, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(['messages', newMsg.conversationId], context.previousMessages);
      }
    }
  });
}
