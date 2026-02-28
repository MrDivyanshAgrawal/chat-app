export default function OnlineIndicator({ online }: { online: boolean }) {
  if (!online) return null;

  return (
    <span className="w-2 h-2 bg-green-500 rounded-full inline-block ml-2" />
  );
}