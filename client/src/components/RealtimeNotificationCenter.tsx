import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { Bell, X, Wifi, WifiOff } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function RealtimeNotificationCenter() {
  const { notifications, isConnected, clearNotifications } = useRealtimeNotifications();
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.length;

  return (
    <div className="relative">
      {/* Status Indicator */}
      <div className="absolute -top-2 -right-2">
        {isConnected ? (
          <div className="flex items-center gap-1 bg-green-600 text-white text-xs px-2 py-1 rounded-full">
            <Wifi className="h-3 w-3" />
            <span>Online</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 bg-red-600 text-white text-xs px-2 py-1 rounded-full">
            <WifiOff className="h-3 w-3" />
            <span>Offline</span>
          </div>
        )}
      </div>

      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative text-gray-400 hover:text-white hover:bg-gray-800"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {/* Notifications Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
          <div className="p-4 border-b border-gray-700 flex items-center justify-between">
            <h3 className="font-semibold text-white">Notificações em Tempo Real</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Nenhuma notificação</p>
              </div>
            ) : (
              <div className="space-y-2 p-2">
                {notifications.map((notif) => (
                  <Card
                    key={notif.id}
                    className="bg-gray-700 border-gray-600 p-3 cursor-pointer hover:bg-gray-600 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-white text-sm">{notif.title}</p>
                        <p className="text-gray-300 text-xs mt-1">{notif.message}</p>
                        <p className="text-gray-500 text-xs mt-2">
                          {new Date(notif.timestamp).toLocaleTimeString("pt-BR")}
                        </p>
                      </div>
                      <div className="text-xl">
                        {notif.type === "test_completed" && "✅"}
                        {notif.type === "test_started" && "🚀"}
                        {notif.type === "automation_executed" && "⚙️"}
                        {notif.type === "email_sent" && "📧"}
                        {notif.type === "segment_updated" && "📊"}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-700">
              <Button
                variant="outline"
                size="sm"
                onClick={() => clearNotifications()}
                className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Limpar Notificações
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
