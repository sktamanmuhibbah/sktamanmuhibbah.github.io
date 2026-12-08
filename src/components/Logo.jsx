import { safeHttpUrl } from '../lib/format';

const Logo = ({ url, name, size = 44, light = false }) => {
  const src = safeHttpUrl(url);
  if (src) {
    return <img src={src} alt={`Logo ${name}`} width={size} height={size} className="object-contain" style={{ width: size, height: size }} />;
  }
  return (
    <div
      aria-hidden="true"
      className={`rounded-full flex items-center justify-center font-display font-bold ${
        light ? 'bg-white text-primary' : 'bg-primary text-white'
      }`}
      style={{ width: size, height: size, fontSize: size * 0.3 }}
    >
      SKTM
    </div>
  );
};

export default Logo;
