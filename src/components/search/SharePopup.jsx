'use client';

import { useState } from 'react';
import { FiShare2, FiMessageCircle, FiSend, FiUpload } from 'react-icons/fi';

export default function SharePopup() {
  const [isOpen, setIsOpen] = useState(false);

  const shareText = 'Compare flights and weekly fare savings on Travel Router';
  const shareUrl = 'https://travelrouter.ng';

  const shareLinks = [
    {
      name: 'WhatsApp',
      icon: <FiMessageCircle size={16} strokeWidth={1.5} />,
      url: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    },
    {
      name: 'Telegram',
      icon: <FiSend size={16} strokeWidth={1.5} />,
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'Snapchat',
      icon: <FiUpload size={16} strokeWidth={1.5} />,
      url: `snapchat://creativeKitWeb/camera/1?attachmentUrl=${encodeURIComponent(shareUrl)}`,
    },
  ];

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 px-3 inline-flex items-center gap-2 bg-ink-raised text-ink-secondary hover:text-ink-primary border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-lg text-sm font-normal transition-colors duration-150"
      >
        <FiShare2 size={15} strokeWidth={1.5} />
        <span>Share</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-ink-card border border-ink-primary/[0.1] shadow-2xl z-50 overflow-hidden py-1">
            <div className="px-3.5 py-2 text-xs text-ink-muted">Share</div>
            {shareLinks.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-secondary hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150"
                role="menuitem"
                onClick={() => setIsOpen(false)}
              >
                <span className="w-4 flex items-center justify-center text-ink-muted">
                  {link.icon}
                </span>
                <span>{link.name}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
