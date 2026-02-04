import { Button } from "./button";

interface Props {
  title: string;
  subtitle?: string;
  actionText?: string;
  onAction?: () => void;
}

export default function PageHeader({
  title,
  subtitle,
  actionText,
  onAction,
}: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-gray-500">{subtitle}</p>}
      </div>

      {actionText && <Button onClick={onAction}>{actionText}</Button>}
    </div>
  );
}
