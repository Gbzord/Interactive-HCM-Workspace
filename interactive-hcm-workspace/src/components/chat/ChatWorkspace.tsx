import { useState } from "react";
import type { AgentResponse, ChatMessage as ChatMessageData } from "../../types/chat";
import ChatInput from "./ChatInput";
import ChatMessage from "./ChatMessage";

interface ChatWorkspaceProps {
  disabled?: boolean;
  onSendMessage: (message: string) => AgentResponse;
}

const suggestedPrompts = [
  "Mostre os cinco candidatos com maiores pontuações do processo seletivo 001",
  "Quais candidatos estão pendentes?",
  "Mostre os candidatos aprovados",
];

function createMessageId(): string {
  return crypto.randomUUID();
}

function ChatWorkspace({ disabled = false, onSendMessage }: ChatWorkspaceProps) {
  const [messages, setMessages] = useState<ChatMessageData[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Olá! Posso ajudar você a explorar o pipeline de talentos. Peça um ranking ou filtre por status.",
      timestamp: new Date().toISOString(),
    },
  ]);

  function handleSendMessage(content: string) {
    const userMessage: ChatMessageData = {
      id: createMessageId(),
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    const response = onSendMessage(content);
    const assistantMessage: ChatMessageData = {
      id: createMessageId(),
      role: "assistant",
      content: response.content,
      response,
      timestamp: new Date().toISOString(),
    };

    setMessages((previous) => [...previous, userMessage, assistantMessage]);
  }

  return (
    <section className="chat-workspace" id="chat-workspace" aria-labelledby="chat-title">
      <header className="chat-header">
        <div className="chat-heading">
          <span className="chat-heading-icon" aria-hidden="true">✦</span>
          <div>
            <h2 id="chat-title">PeopleSphere IA</h2>
            <span className="assistant-online"><span /> Pronto para ajudar</span>
          </div>
        </div>
        <button
          className="icon-button chat-menu-button"
          type="button"
          aria-label="Opções do assistente"
          title="Assistente demonstrativo"
        >
          ···
        </button>
      </header>

      <div className="chat-messages" aria-live="polite">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {messages.length === 1 && (
          <div className="suggested-prompts">
            <span className="eyebrow">EXPERIMENTE PERGUNTAR</span>
            {suggestedPrompts.map((prompt) => (
              <button
                className="suggested-prompt"
                key={prompt}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                disabled={disabled}
              >
                {prompt}
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chat-compose">
        <ChatInput disabled={disabled} onSend={handleSendMessage} />
        <span className="chat-disclaimer">
          Respostas simuladas · Não use dados pessoais reais
        </span>
      </div>
    </section>
  );
}

export default ChatWorkspace;