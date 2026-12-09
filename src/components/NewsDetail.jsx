import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { supabase } from '../supabase';
import { formatDateLong, safeHttpUrl } from '../lib/format';

const NewsDetail = () => {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    (async () => {
      if (!supabase) return setState('missing');
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();
      if (!active) return;
      if (error || !data) setState('missing');
      else {
        setItem(data);
        setState('ok');
        document.title = `${data.title} | SK Taman Muhibbah`;
      }
    })();
    return () => {
      active = false;
      document.title = 'SK Taman Muhibbah | Portal Rasmi';
    };
  }, [slug]);

  return (
    <main className="pt-16 min-h-[70vh] bg-white">
      <div className="container-x py-10 md:py-14">
        <div className="max-w-[720px] mx-auto">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-royal hover:underline">
            <ArrowLeft size={16} /> Kembali ke laman utama
          </Link>

          {state === 'loading' && <div className="mt-8 h-64 rounded-[20px] bg-mist animate-pulse" />}

          {state === 'missing' && (
            <div className="mt-10">
              <h1 className="text-3xl font-semibold">Berita tidak dijumpai</h1>
              <p className="mt-2 text-muted">Berita ini mungkin telah dipadam atau belum diterbitkan.</p>
            </div>
          )}

          {state === 'ok' && item && (
            <article className="mt-8">
              <div className="flex items-center gap-2 text-sm">
                <span className="chip bg-lavender text-royal">{item.category}</span>
                <time className="text-muted" dateTime={item.date}>{formatDateLong(item.date)}</time>
              </div>
              <h1 className="mt-4 text-3xl md:text-[44px] font-semibold leading-[1.1] tracking-[-0.01em]">{item.title}</h1>
              {item.excerpt && <p className="mt-4 text-lg text-muted">{item.excerpt}</p>}
              {safeHttpUrl(item.image_url) && (
                <img src={safeHttpUrl(item.image_url)} alt={item.image_alt || item.title} className="mt-8 w-full rounded-[20px] shadow-soft" />
              )}
              {item.body && (
                <div className="prose-sktm mt-8 text-ink text-[17px]">
                  <ReactMarkdown
                    components={{
                      a: ({ href, children }) => (
                        <a href={safeHttpUrl(href) || '#'} target="_blank" rel="noopener noreferrer">{children}</a>
                      ),
                      img: () => null,
                    }}
                  >
                    {item.body}
                  </ReactMarkdown>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </main>
  );
};

export default NewsDetail;
