import { ImageIcon } from 'lucide-react';
import { safeHttpUrl } from '../lib/format';

// Gambar dengan nisbah tetap; papar blok warna jika tiada gambar
const ImageBox = ({ src, alt = '', ratio = 'aspect-video', className = '' }) => {
  const url = safeHttpUrl(src);
  return (
    <div className={`${ratio} bg-primary-tint overflow-hidden ${className}`}>
      {url ? (
        <img src={url} alt={alt} loading="lazy" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <ImageIcon size={32} className="text-primary/30" />
        </div>
      )}
    </div>
  );
};

export default ImageBox;
