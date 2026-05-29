import { Badge } from "@/components/ui/badge";

type TagListProps = {
  tags: string[];
};

export function TagList({ tags }: TagListProps) {
  if (!tags.length) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Badge className="max-w-full truncate" key={tag} variant="secondary">
          {tag}
        </Badge>
      ))}
    </div>
  );
}
