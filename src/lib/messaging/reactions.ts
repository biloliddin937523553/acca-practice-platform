'use client';

import type { MessageReaction } from '@/types';
import { requireSupabase } from './helpers';

/** Toggles an emoji reaction on a message (add if missing, remove if present). */
export async function toggleMessageReaction(messageId: string, emoji: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('toggle_message_reaction', {
    p_message_id: messageId,
    p_emoji: emoji,
  });
  if (error) throw error;
}

/** Gets all reactions for a message. */
export async function getMessageReactions(messageId: string): Promise<MessageReaction[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_message_reactions', {
    p_message_id: messageId,
  });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    messageId: String(r.message_id),
    userId: String(r.user_id),
    emoji: String(r.emoji),
    createdAt: String(r.created_at),
  }));
}

/** Toggles an emoji reaction on a class chat message. */
export async function toggleClassMessageReaction(messageId: string, emoji: string): Promise<void> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const { data: existing, error: checkError } = await client
    .from('class_message_reactions')
    .select('message_id')
    .eq('message_id', messageId)
    .eq('user_id', me.id)
    .eq('emoji', emoji)
    .maybeSingle();
  if (checkError) throw checkError;

  if (existing) {
    const { error } = await client
      .from('class_message_reactions')
      .delete()
      .eq('message_id', messageId)
      .eq('user_id', me.id)
      .eq('emoji', emoji);
    if (error) throw error;
  } else {
    const { error } = await client
      .from('class_message_reactions')
      .insert({ message_id: messageId, user_id: me.id, emoji });
    if (error) throw error;
  }
}

/** Gets all reactions for a class chat message. */
export async function getClassMessageReactions(messageId: string): Promise<Array<{
  userId: string;
  emoji: string;
  createdAt: string;
}>> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('class_message_reactions')
    .select('user_id, emoji, created_at')
    .eq('message_id', messageId);

  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    userId: String(r.user_id),
    emoji: String(r.emoji),
    createdAt: String(r.created_at),
  }));
}
