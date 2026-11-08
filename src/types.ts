export interface Vacancy {
  title: string;
  company: string | null;
  salary: string | null;
  location: string | null;
  schedule: string | null;
  requirements: string[];
  responsibilities: string[];
  contact: string | null;
  deadline: string | null;
  extraTags: string[];
}

export type ProcessingStatus =
  | 'received'
  | 'parsed'
  | 'rendered'
  | 'uploaded'
  | 'pending_approval'
  | 'published'
  | 'failed';

export interface ProcessingRecord {
  id: string; // `${chatId}_${messageId}`
  chatId: string | number;
  messageId: number;
  status: ProcessingStatus;
  vacancy?: Vacancy;
  mediaUrls?: string[];
  containerId?: string;
  instagramMediaId?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RenderedSlide {
  index: number;
  buffer: Buffer;
  filename: string;
  altText: string;
}

export interface TelegramUpdate {
  update_id: number;
  channel_post?: {
    message_id: number;
    chat: {
      id: number;
      title?: string;
      username?: string;
      type: string;
    };
    date: number;
    text?: string;
    caption?: string;
  };
  callback_query?: {
    id: string;
    from: {
      id: number;
      is_bot: boolean;
      first_name: string;
      username?: string;
    };
    message?: {
      message_id: number;
      chat: {
        id: number;
      };
    };
    data?: string;
  };
}

export interface InstagramPublishResult {
  success: boolean;
  mediaId?: string;
  containerId?: string;
  error?: string;
}
