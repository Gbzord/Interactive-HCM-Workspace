import { useState, type FormEvent } from "react";

interface ChatInputProps {
  disabled?: boolean;
  onSend: (message: string) => void;
}

function ChatInput({ disabled = false, onSend }: ChatInputProps) {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled) {
      return;
    }

    onSend(trimmedMessage);
    setMessage("");
  }

  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="chat-prompt">
        Escreva uma solicitação
      </label>
      <input
        id="chat-prompt"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Pergunte sobre candidatos..."
        disabled={disabled}
      />
      <button
        className="chat-send-button"
        type="submit"
        disabled={disabled || message.trim().length === 0}
        aria-label="Enviar mensagem"
      >
        ↑
      </button>
    </form>
  );
}

export default ChatInput;