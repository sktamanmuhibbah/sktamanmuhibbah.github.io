// Pecahkan tajuk kepada perkataan supaya GSAP boleh munculkan satu demi satu.
// Dirender oleh React sendiri (bukan ubah DOM selepas render) supaya selamat.
const SplitWords = ({ text = '' }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">
      {String(text)
        .split(/\s+/)
        .filter(Boolean)
        .map((w, i, arr) => (
          <span key={`${w}-${i}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
              <span className="w-i inline-block will-change-transform">{w}</span>
            </span>
            {i < arr.length - 1 ? ' ' : ''}
          </span>
        ))}
    </span>
  </>
);

export default SplitWords;
