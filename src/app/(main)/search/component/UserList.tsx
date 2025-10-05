import { useUsersList } from "@/hooks/useUser";

export default function UserList() {
  const { data: userlist, isLoading: userlistloading } = useUsersList();
  if (userlistloading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-400">
        <p className="text-sm text-zinc-500">Loading users...</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-400">
      {userlist?.length === 0 && (
        <p className="text-sm text-zinc-500">No users found</p>
      )}
    </div>
  );
}
