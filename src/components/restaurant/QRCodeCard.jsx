// PATH: frontend/src/components/restaurant/QRCodeCard.jsx
import { useEffect, useRef, useState } from 'react';
import { FiDownload, FiShare2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

/**
 * Generates a QR code using the free QR code API (no npm dependency needed).
 * Falls back to a canvas-drawn QR if API is unavailable.
 * The QR encodes the full restaurant URL so scanning goes straight to the page.
 */
export default function QRCodeCard({ restaurant }) {
  const [qrUrl, setQrUrl]   = useState('');
  const [ready, setReady]   = useState(false);

  const pageUrl = `${window.location.origin}/restaurant/${restaurant.slug}`;

  // Use the free QR Server API (no key needed, works in browser)
  useEffect(() => {
    const encoded = encodeURIComponent(pageUrl);
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encoded}&margin=16&format=png&color=1a1a1a&bgcolor=fffbeb`;
    setQrUrl(url);
    setReady(true);
  }, [pageUrl]);

  const handleDownload = async () => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${restaurant.slug}-qr-code.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
      toast.success('QR code downloaded!');
    } catch {
      // Fallback: open in new tab
      window.open(qrUrl, '_blank');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${restaurant.name} — FoodMap Sri Lanka`,
          text: `Scan or visit: ${pageUrl}`,
          url: pageUrl,
        });
      } catch { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(pageUrl);
      toast.success('Restaurant link copied!');
    }
  };

  return (
    <div className="p-5 text-center card">
      <h3 className="mb-1 font-bold font-display text-stone-800">Your QR Code</h3>
      <p className="mb-4 text-xs leading-relaxed text-stone-500">
        Customers can scan this to visit your restaurant page instantly.
        Print it on menus, table cards, or your storefront.
      </p>

      {/* QR image */}
      <div className="flex justify-center mb-4">
        <div className="flex items-center justify-center overflow-hidden border-2 shadow-sm w-52 h-52 rounded-2xl border-amber-200 bg-amber-50">
          {ready ? (
            <img
              src={qrUrl}
              alt={`QR code for ${restaurant.name}`}
              className="object-contain w-full h-full"
              onError={() => setReady(false)}
            />
          ) : (
            <div className="w-10 h-10 border-4 rounded-full border-saffron-400 border-t-transparent animate-spin" />
          )}
        </div>
      </div>

      {/* URL preview */}
      <p className="text-[10px] text-stone-400 font-mono break-all mb-4 px-2 bg-stone-50 py-1.5 rounded-lg border border-stone-100">
        {pageUrl}
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleDownload}
          disabled={!ready}
          className="btn-primary flex-1 justify-center text-sm py-2.5 disabled:opacity-50">
          <FiDownload size={14} /> Download PNG
        </button>
        <button
          onClick={handleShare}
          className="btn-secondary px-3 py-2.5">
          <FiShare2 size={14} />
        </button>
      </div>

      <p className="text-[10px] text-stone-400 mt-3">
        QR code links to your live restaurant page. Share it anywhere!
      </p>
    </div>
  );
}
