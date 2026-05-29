import { RelativeTime } from "@/components/ui/relative-time";
import { UserAvatar } from "@/components/ui/user-avatar";

type EntityCardAuthorProps = {
  authorName: string;
  createdAt: string;
};

export function EntityCardAuthor({ authorName, createdAt }: EntityCardAuthorProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={authorName} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{authorName}</p>
        <RelativeTime date={createdAt} />
      </div>
    </div>
  );
}
