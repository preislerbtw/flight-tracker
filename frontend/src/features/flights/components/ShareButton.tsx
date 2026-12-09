import { useState } from 'react';

interface Props {
  getShareLink: () => string;
}

export function ShareButton({ getShareLink }: Props) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    await navigator.clipboard.writeText(getShareLink());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={handleShare} className="share-btn">
      {copied ? '✓ Link copiado!' : '🔗 Compartilhar voo'}
    </button>
  );
}