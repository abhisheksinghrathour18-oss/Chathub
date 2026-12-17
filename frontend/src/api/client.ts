import type {
  AddGroupMemberResult,
  CreateGroupChatResult,
  DeleteMessageResult,
  EditMessageResult,
  GetMessagesResult,
  GroupDetailsResult,
  HealthResult,
  LastSeenResult,
  ListUsersResult,
  MemberRole,
  PersistedMessage,
  ReadReceiptResult,
  UserChatsResult,
} from '../types/chat';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/+$/,
    '',
  ) || '/api';

export class ApiError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!response.ok) {
    const rawMsg = payload['message'];
    const msg = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : typeof rawMsg === 'string'
        ? rawMsg
        : response.statusText || 'Request failed';
    throw new ApiError(msg, response.status);
  }

  return payload as T;
}

export const chatApi = {
  getHealth: (): Promise<HealthResult> => apiFetch<HealthResult>('/health'),

  listUsers: (): Promise<ListUsersResult> => apiFetch<ListUsersResult>('/user'),

  getUserChats: (userId: string): Promise<UserChatsResult> =>
    apiFetch<UserChatsResult>(`/user/${encodeURIComponent(userId)}/chats`),

  createDirectChat: (
    userAId: string,
    userBId: string,
  ): Promise<{ chatId: string }> =>
    apiFetch<{ chatId: string }>('/chat/create', {
      method: 'POST',
      body: JSON.stringify({ userAId, userBId }),
    }),

  createGroupChat: (
    name: string,
    creatorId: string,
    memberIds: string[],
  ): Promise<CreateGroupChatResult> =>
    apiFetch<CreateGroupChatResult>('/chat/group/create', {
      method: 'POST',
      body: JSON.stringify({ name, creatorId, memberIds }),
    }),

  getGroupDetails: (
    chatId: string,
    userId: string,
  ): Promise<GroupDetailsResult> =>
    apiFetch<GroupDetailsResult>(
      `/chat/group/${encodeURIComponent(chatId)}?userId=${encodeURIComponent(userId)}`,
    ),

  addGroupMember: (
    chatId: string,
    actingUserId: string,
    userId: string,
    role: MemberRole = 'MEMBER',
  ): Promise<AddGroupMemberResult> =>
    apiFetch<AddGroupMemberResult>(
      `/chat/group/${encodeURIComponent(chatId)}/members`,
      {
        method: 'POST',
        body: JSON.stringify({ actingUserId, userId, role }),
      },
    ),

  removeGroupMember: (
    chatId: string,
    targetUserId: string,
    actingUserId: string,
  ): Promise<{ chatId: string; userId: string; removed: boolean }> =>
    apiFetch<{ chatId: string; userId: string; removed: boolean }>(
      `/chat/group/${encodeURIComponent(chatId)}/members/${encodeURIComponent(targetUserId)}?actingUserId=${encodeURIComponent(actingUserId)}`,
      {
        method: 'DELETE',
      },
    ),

  leaveGroup: (
    chatId: string,
    userId: string,
  ): Promise<{ chatId: string; userId: string; left: boolean }> =>
    apiFetch<{ chatId: string; userId: string; left: boolean }>(
      `/chat/group/${encodeURIComponent(chatId)}/leave`,
      {
        method: 'POST',
        body: JSON.stringify({ userId }),
      },
    ),

  getMessages: (
    chatId: string,
    userId: string,
    limit = 50,
    cursor?: string,
  ): Promise<GetMessagesResult> => {
    const params = new URLSearchParams({
      userId,
      limit: String(limit),
    });
    if (cursor) {
      params.set('cursor', cursor);
    }
    return apiFetch<GetMessagesResult>(
      `/chat/${encodeURIComponent(chatId)}/messages?${params.toString()}`,
    );
  },

  sendMessage: (
    chatId: string,
    senderId: string,
    text: string,
  ): Promise<PersistedMessage> =>
    apiFetch<PersistedMessage>(
      `/chat/${encodeURIComponent(chatId)}/message/send`,
      {
        method: 'POST',
        body: JSON.stringify({ senderId, text }),
      },
    ),

  editMessage: (
    chatId: string,
    messageId: string,
    senderId: string,
    text: string,
  ): Promise<EditMessageResult> =>
    apiFetch<EditMessageResult>(
      `/chat/${encodeURIComponent(chatId)}/message/${encodeURIComponent(messageId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ senderId, text }),
      },
    ),

  deleteMessage: (
    chatId: string,
    messageId: string,
    senderId: string,
  ): Promise<DeleteMessageResult> =>
    apiFetch<DeleteMessageResult>(
      `/chat/${encodeURIComponent(chatId)}/message/${encodeURIComponent(messageId)}?senderId=${encodeURIComponent(senderId)}`,
      {
        method: 'DELETE',
      },
    ),

  markMessageRead: (
    chatId: string,
    messageId: string,
    userId: string,
  ): Promise<ReadReceiptResult> =>
    apiFetch<ReadReceiptResult>(
      `/chat/${encodeURIComponent(chatId)}/message/${encodeURIComponent(messageId)}/read`,
      {
        method: 'POST',
        body: JSON.stringify({ userId }),
      },
    ),

  updateLastSeen: (
    chatId: string,
    userId: string,
    messageId: string,
  ): Promise<LastSeenResult> =>
    apiFetch<LastSeenResult>(
      `/chat/${encodeURIComponent(chatId)}/lastseen`,
      {
        method: 'POST',
        body: JSON.stringify({ userId, messageId }),
      },
    ),
};
