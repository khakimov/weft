/**
 * Telegram MCP Tool Definitions
 *
 * Single source of truth for Telegram tool schemas using Zod.
 * Used for both JSON Schema generation (getTools) and runtime validation (callTool).
 */

import { z } from 'zod';
import { defineTools } from '../utils/zodTools';

// ============================================================================
// Output Schemas
// ============================================================================

const messageOutput = z.object({
  message_id: z.number().describe('Unique message identifier'),
  chat_id: z.number().describe('Chat ID where message was sent'),
  date: z.number().describe('Unix timestamp when message was sent'),
  text: z.string().optional().describe('Message text'),
});

const chatOutput = z.object({
  id: z.number().describe('Chat ID'),
  type: z.string().describe('Chat type (private, group, supergroup, channel)'),
  title: z.string().optional().describe('Chat title (for groups/channels)'),
  username: z.string().optional().describe('Chat username'),
});

// ============================================================================
// Tool Definitions
// ============================================================================

export const telegramTools = defineTools({
  send_message: {
    description: 'Send a text message to a Telegram chat',
    input: z.object({
      chat_id: z.union([z.string(), z.number()])
        .describe('Chat ID or @username of the target chat'),
      text: z.string().max(4096)
        .describe('Message text (max 4096 characters)'),
      parse_mode: z.enum(['HTML', 'Markdown', 'MarkdownV2']).optional()
        .describe('Message formatting mode'),
      disable_notification: z.boolean().optional()
        .describe('Send message silently'),
    }),
    output: messageOutput,
    requiresApproval: true,
    approvalRequiredFields: ['chat_id', 'text'],
  },

  send_photo: {
    description: 'Send a photo to a Telegram chat',
    input: z.object({
      chat_id: z.union([z.string(), z.number()])
        .describe('Chat ID or @username of the target chat'),
      photo: z.string()
        .describe('Photo URL or file_id'),
      caption: z.string().max(1024).optional()
        .describe('Photo caption (max 1024 characters)'),
      parse_mode: z.enum(['HTML', 'Markdown', 'MarkdownV2']).optional()
        .describe('Caption formatting mode'),
    }),
    output: messageOutput,
    requiresApproval: true,
    approvalRequiredFields: ['chat_id', 'photo', 'caption'],
  },

  send_document: {
    description: 'Send a document/file to a Telegram chat',
    input: z.object({
      chat_id: z.union([z.string(), z.number()])
        .describe('Chat ID or @username of the target chat'),
      document: z.string()
        .describe('Document URL or file_id'),
      caption: z.string().max(1024).optional()
        .describe('Document caption (max 1024 characters)'),
    }),
    output: messageOutput,
    requiresApproval: true,
    approvalRequiredFields: ['chat_id', 'document', 'caption'],
  },

  get_chat: {
    description: 'Get information about a chat',
    input: z.object({
      chat_id: z.union([z.string(), z.number()])
        .describe('Chat ID or @username'),
    }),
    output: chatOutput,
  },

  get_me: {
    description: 'Get information about the bot',
    input: z.object({}),
    output: z.object({
      id: z.number().describe('Bot user ID'),
      is_bot: z.boolean().describe('Always true'),
      first_name: z.string().describe('Bot name'),
      username: z.string().optional().describe('Bot username'),
    }),
  },
});

export type TelegramToolName = keyof typeof telegramTools;
