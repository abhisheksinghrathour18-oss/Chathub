export type ChatType = 'DIRECT' | 'GROUP';
export type MemberRole = 'ADMIN' | 'MEMBER';

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface ListUsersResult {
  users: UserSummary[];
  totalCount: number;
}

export interface UserChatItem {
  chatId: string;
  type?: ChatType | string;
  name?: string | null;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserChatsResult {
  userId: string;
  chats: UserChatItem[];
  totalCount: number;
}

export interface PersistedMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  editedAt?: string | null;
  deletedAt?: string | null;
  isDeleted?: boolean;
}

export interface GetMessagesResult {
  chatId: string;
  messages: PersistedMessage[];
  pagination: {
    limit: number;
    nextCursor: string | null;
  };
}

export interface GroupDetailsMember {
  userId: string;
  name: string;
  email: string;
  role: MemberRole;
  joinedAt: string;
}

export interface GroupDetailsResult {
  chatId: string;
  name: string | null;
  type: ChatType;
  creatorId: string | null;
  members: GroupDetailsMember[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroupChatResult {
  chatId: string;
  name: string;
  type: ChatType;
  creatorId: string;
  members: Array<{ userId: string; role: MemberRole }>;
  createdAt: string;
}

export interface AddGroupMemberResult {
  chatId: string;
  userId: string;
  role: MemberRole;
  joinedAt: string;
}

export interface EditMessageResult {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  editedAt: string;
  isDeleted: boolean;
}

export interface DeleteMessageResult {
  id: string;
  chatId: string;
  senderId: string;
  isDeleted: boolean;
  deletedAt: string;
}

export interface ReadReceiptResult {
  chatId: string;
  messageId: string;
  userId: string;
  readAt: string;
  isNew?: boolean;
}

export interface LastSeenResult {
  chatId: string;
  userId: string;
  messageId: string;
  updatedAt: string;
}

export interface HealthResult {
  status: string;
  database?: string;
  timestamp?: string;
}
