import { ImageIcon } from 'lucide-react';
import { safeHttpUrl } from '../lib/format';

// Gambar dengan nisbah tetap; papar blok warna jika tiada gambar
const ImageBox = ({ src, alt = '', ratio = 'aspect-video', className = '', imgClassName = '' }) => {
  const url = safeHttpUrl(src);
  return (
    <div className={`${ratio} bg-lavender overflow-hidden ${className}`}>
      {url ? (
        <img src={url} alt={alt} loading="lazy" className={`w-full h-full object-cover ${imgClassName}`} />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <ImageIcon size={32} className="text-royal/30" />
        </div>
      )}
    </div>
  );
};

export default ImageBox;
