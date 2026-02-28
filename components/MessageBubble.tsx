import { formatTime } from "@/lib/utils";

export default function MessageBubble({
  message,
  isMe,
  onDelete,
  onReact,
  senderName,
  isGroup,
}: any) {
  return (
    <div
      className={`p-2 rounded relative max-w-xs ${
        isMe ? "bg-blue-500 text-white ml-auto" : "bg-gray-200"
      }`}
    >
      {isGroup && !isMe && (
        <div className="text-xs opacity-70">{senderName}</div>
      )}

      <div>{message.content}</div>

      {!message.deleted && (
        <div className="flex gap-2 mt-1 text-xs">
          <button onClick={onReact}>👍</button>
          {isMe && <button onClick={onDelete}>✕</button>}
        </div>
      )}

      <div className="flex gap-1 mt-1 text-sm">
        {message.reactions?.map((r: any, i: number) => (
          <span key={i}>{r.emoji}</span>
        ))}
      </div>

      <div className="text-xs text-gray-500 mt-1 text-right">
        {formatTime(message.createdAt)}
      </div>
    </div>
  );
}