import type { Candidate } from "./candidate";

export type AgentResponse =
  | {
      type: "text";
      content: string;
    }
  | {
      type: "candidate_table";
      content: string;
      title: string;
      candidates: Candidate[];
    };

interface ChatMessageBase {
  id: string;
  content: string;
  timestamp: string;
}

export type ChatMessage =
  | (ChatMessageBase & {
      role: "user";
      response?: never;
    })
  | (ChatMessageBase & {
      role: "assistant";
      response?: AgentResponse;
    });