/**
 * TelegramMCP - Hosted MCP wrapper for Telegram Bot API
 *
 * Enables workflows to send messages, photos, and documents via Telegram.
 */

import { HostedMCPServer, type MCPToolSchema, type MCPToolCallResult } from '../mcp/MCPClient';
import { toolsToMCPSchemas, parseToolArgs } from '../utils/zodTools';
import { telegramTools } from './telegramTools';

const TELEGRAM_API_BASE = 'https://api.telegram.org';

export class TelegramMCPServer extends HostedMCPServer {
  readonly name = 'Telegram';
  readonly description = 'Send messages and files via Telegram Bot API';

  private botToken: string;

  constructor(botToken: string) {
    super();
    this.botToken = botToken;
  }

  getTools(): MCPToolSchema[] {
    return toolsToMCPSchemas(telegramTools);
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<MCPToolCallResult> {
    try {
      switch (name) {
        case 'send_message':
          return await this.sendMessage(args);
        case 'send_photo':
          return await this.sendPhoto(args);
        case 'send_document':
          return await this.sendDocument(args);
        case 'get_chat':
          return await this.getChat(args);
        case 'get_me':
          return await this.getMe();
        default:
          return this.errorContent(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return this.errorContent(error instanceof Error ? error.message : String(error));
    }
  }

  // ============================================================================
  // Tool Implementations
  // ============================================================================

  private async sendMessage(args: Record<string, unknown>): Promise<MCPToolCallResult> {
    const { chat_id, text, parse_mode, disable_notification } = parseToolArgs(
      telegramTools.send_message.input,
      args
    );

    const response = await this.telegramFetch('sendMessage', {
      chat_id,
      text,
      parse_mode,
      disable_notification,
    });

    const data = await response.json() as { ok: boolean; result: unknown; description?: string };

    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    const result = data.result as {
      message_id: number;
      chat: { id: number };
      date: number;
      text?: string;
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      structuredContent: {
        message_id: result.message_id,
        chat_id: result.chat.id,
        date: result.date,
        text: result.text,
      },
    };
  }

  private async sendPhoto(args: Record<string, unknown>): Promise<MCPToolCallResult> {
    const { chat_id, photo, caption, parse_mode } = parseToolArgs(
      telegramTools.send_photo.input,
      args
    );

    const response = await this.telegramFetch('sendPhoto', {
      chat_id,
      photo,
      caption,
      parse_mode,
    });

    const data = await response.json() as { ok: boolean; result: unknown; description?: string };

    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    const result = data.result as {
      message_id: number;
      chat: { id: number };
      date: number;
      caption?: string;
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      structuredContent: {
        message_id: result.message_id,
        chat_id: result.chat.id,
        date: result.date,
        text: result.caption,
      },
    };
  }

  private async sendDocument(args: Record<string, unknown>): Promise<MCPToolCallResult> {
    const { chat_id, document, caption } = parseToolArgs(
      telegramTools.send_document.input,
      args
    );

    const response = await this.telegramFetch('sendDocument', {
      chat_id,
      document,
      caption,
    });

    const data = await response.json() as { ok: boolean; result: unknown; description?: string };

    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    const result = data.result as {
      message_id: number;
      chat: { id: number };
      date: number;
      caption?: string;
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      structuredContent: {
        message_id: result.message_id,
        chat_id: result.chat.id,
        date: result.date,
        text: result.caption,
      },
    };
  }

  private async getChat(args: Record<string, unknown>): Promise<MCPToolCallResult> {
    const { chat_id } = parseToolArgs(telegramTools.get_chat.input, args);

    const response = await this.telegramFetch('getChat', { chat_id });

    const data = await response.json() as { ok: boolean; result: unknown; description?: string };

    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    const result = data.result as {
      id: number;
      type: string;
      title?: string;
      username?: string;
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  }

  private async getMe(): Promise<MCPToolCallResult> {
    const response = await this.telegramFetch('getMe', {});

    const data = await response.json() as { ok: boolean; result: unknown; description?: string };

    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }

    const result = data.result as {
      id: number;
      is_bot: boolean;
      first_name: string;
      username?: string;
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  }

  private async telegramFetch(method: string, body: Record<string, unknown>): Promise<Response> {
    const url = `${TELEGRAM_API_BASE}/bot${this.botToken}/${method}`;

    // Remove undefined values
    const cleanBody = Object.fromEntries(
      Object.entries(body).filter(([, v]) => v !== undefined)
    );

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cleanBody),
    });

    return response;
  }
}
