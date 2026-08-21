import NotificationBell, { NotificationItem } from "./NotificationBell";
import UserMenu from "./UserMenu";

interface HeaderProps {
  activePageTitle: string;
  notifications: NotificationItem[];
  onAcknowledgeNotification: (zoneId: string) => void;
  onViewFanSettings: (zoneId: string) => void;
}

export default function Header({
  activePageTitle,
  notifications,
  onAcknowledgeNotification,
  onViewFanSettings,
}: HeaderProps) {
  return (
    <header className="h-[76px] bg-cream-100/85 backdrop-blur border-b border-cream-300/70 px-8 flex items-center justify-between sticky top-0 z-20 gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <h1 className="font-display font-semibold text-dashboard text-charcoal-950 tracking-tight truncate">
          {activePageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <NotificationBell
          notifications={notifications}
          onAcknowledge={onAcknowledgeNotification}
          onViewFanSettings={onViewFanSettings}
        />
        <UserMenu />
      </div>
    </header>
  );
}
