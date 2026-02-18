import { Channel } from '@/lib/types';
import { X } from 'lucide-react';

interface ChannelListProps {
  channels: Channel[];
  selectedChannelId: string | null;
  onChannelSelect: (channel: Channel) => void;
  onClose: () => void;
}

export default function ChannelList({
  channels,
  selectedChannelId,
  onChannelSelect,
  onClose,
}: ChannelListProps) {
  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div
        className="flex-1 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="w-80 bg-card border-l border-border flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Canales</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Channels List */}
        <div className="flex-1 overflow-y-auto">
          {channels.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No hay canales disponibles
            </div>
          ) : (
            <div className="divide-y divide-border">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => {
                    onChannelSelect(channel);
                    onClose();
                  }}
                  className={`w-full text-left p-4 transition-all duration-200 hover:bg-muted ${
                    selectedChannelId === channel.id
                      ? 'bg-primary/20 border-l-2 border-primary'
                      : ''
                  }`}
                >
                  <div className="font-medium text-foreground truncate">
                    {channel.name}
                  </div>
                  {channel.category && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {channel.category}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
