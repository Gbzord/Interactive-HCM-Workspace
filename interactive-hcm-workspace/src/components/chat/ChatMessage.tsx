import type { ChatMessage as ChatMessageData } from "../../types/chat";

interface ChatMessageProps {
  message: ChatMessageData;
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <article className={`chat-message ${message.role}`}>
      {isAssistant && <span className="assistant-avatar" aria-hidden="true">P</span>}
      <div className="chat-message-content">
        <div className="chat-message-meta">
          <strong>{isAssistant ? "PeopleSphere IA" : "Você"}</strong>
          <time dateTime={message.timestamp}>{formatTime(message.timestamp)}</time>
        </div>
        <p>{message.content}</p>
        {isAssistant && message.response?.type === "candidate_table" && (
          <span className="message-result">
            <span aria-hidden="true">▦</span>
            {message.response.candidates.length} registros na tabela
          </span>
        )}
      </div>
    </article>
  );
}

export default ChatMessage;