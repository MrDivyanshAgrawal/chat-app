export default function UserList({ users, onSelect }: any) {
  return (
    <div className="space-y-2">
      {users.map((u: any) => (
        <div
          key={u._id}
          onClick={() => onSelect(u)}
          className="p-2 border rounded cursor-pointer"
        >
          {u.name}
        </div>
      ))}
    </div>
  );
}