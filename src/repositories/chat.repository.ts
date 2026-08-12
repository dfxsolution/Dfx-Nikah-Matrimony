import { useChatStore, ChatConversation, ChatMessage } from '@/stores/chat.store';

export class ChatRepository {
  public static getConversations(): ChatConversation[] {
    return useChatStore.getState().conversations;
  }

  public static getMessages(conversationId: string): ChatMessage[] {
    return useChatStore.getState().messagesMap[conversationId] || [];
  }

  public static async sendMessage(conversationId: string, text: string): Promise<ChatMessage | null> {
    return useChatStore.getState().sendMessage(conversationId, text);
  }

  public static async deleteConversation(conversationId: string): Promise<void> {
    useChatStore.getState().deleteConversation(conversationId);
  }

  public static async blockConversation(conversationId: string): Promise<void> {
    useChatStore.getState().blockConversation(conversationId);
  }
}
