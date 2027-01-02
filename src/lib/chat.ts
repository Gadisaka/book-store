import { createHash } from "node:crypto";
import { getDb } from "./db";
import type { ChatMessage } from "./types";

export const MAX_MESSAGE = 1000;
export const MAX_THREAD = 200;

/** A visitor's chat is found by a secret kept in their browser; only its hash is stored. */
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export const cleanMessage = (v: unknown) => (typeof v === "string" ? v.replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_MESSAGE) : "");

export interface ChatDoc {
  tokenHash: string;
  page: string;
  messages: ChatMessage<Date>[];
  lastText: string;
  lastFrom: "user" | "admin";
  unread: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function chats() {
  return (await getDb()).collection<ChatDoc>("chats");
}

export const toClient = (messages: ChatMessage<Date>[] = []): ChatMessage[] => messages.map((m) => ({ from: m.from, text: m.text, at: m.at.toISOString() }));
