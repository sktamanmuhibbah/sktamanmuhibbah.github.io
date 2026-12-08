import { useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { usePublishedList } from "../lib/data";
import { safeHttpUrl } from "../lib/format";
import SectionHeading from "./SectionHeading";

const GROUPS = ["Pentadbir", "Guru", "Staf Sokongan"];

const initials = (name = "") =>
  name
    .replace(/\b(bin|binti|bt|b|a\/l|a\/p)\b\.?/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function Photo({ person, className = "" }) {
  const img = safeHttpUrl(person.image_url);
  return img ? (
    <img
      src={img}
      alt={person.name}
      loading="lazy"
      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-tint to-white font-display text-4xl font-bold text-primary/40">
      {initials(person.name)}
    </div>
  );
}

// Kad besar untuk pentadbir
function LeaderCard({ person, featured }) {
  return (
    <article
      className={`group relative overflow-hidden rounded-2xl bg-primary shadow-sm ${featured ? "sm:col-span-2 lg:col-span-1" : ""}`}
    >
      <div className="aspect-[4/5]">
        <Photo person={person} />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F1A2E]/95 via-[#1F1A2E]/60 to-transparent p-5 pt-16 text-white">
        <p className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
          {person.position}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug">
          {person.name}
        </h3>
      </div>
    </article>
  );
}

// Kad guru: foto, nama dan jawatan
function TeacherCard({ person }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      whileHover={{ y: -6 }}
      className="group text-center"
    >
      <div className="relative mx-auto aspect-square overflow-hidden rounded-2xl ring-1 ring-line bg-white shadow-sm transition-shadow duration-300 group-hover:shadow-lg group-hover:ring-primary/30">
        <Photo person={person} />
        <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
      </div>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-ink">
        {person.name}
      </h3>
      <p className="text-sm text-muted">{person.position}</p>
    </motion.article>
  );
}

// Kad dalam jalur bergerak: gambar, jawatan dan nama di bawah
function MarqueeCard({ person, dup }) {
  return (
    <figure
      className="group w-40 shrink-0 sm:w-48 md:w-52"
      aria-hidden={dup || undefined}
      data-dup={dup || undefined}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-line transition-shadow duration-300 group-hover:shadow-xl group-hover:ring-primary/30">
        <Photo person={person} />
        <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
      </div>
      <figcaption className="mt-3 px-1 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
          {person.position}
        </p>
        <p className="mt-0.5 text-sm font-semibold leading-snug text-ink">
          {person.name}
        </p>
      </figcaption>
    </figure>
  );
}

function MarqueeRow({ people, reverse = false }) {
  if (!people.length) return null;
  // Ulang senarai supaya jalur cukup panjang, kemudian gandakan untuk gelung tanpa sambungan
  const base = [];
  while (base.length < 8) base.push(...people);
  const dur = `${Math.max(25, base.length * 5)}s`;
  return (
    <div className="marquee overflow-hidden py-2">
      <div
        className={`marquee-track flex w-max gap-5 md:gap-6 ${reverse ? "reverse" : ""}`}
        style={{ "--marquee-dur": dur }}
      >
        {base.map((p, i) => (
          <MarqueeCard
            key={`a-${p.id}-${i}`}
            person={p}
            dup={i >= people.length}
          />
        ))}
        {base.map((p, i) => (
          <MarqueeCard key={`b-${p.id}-${i}`} person={p} dup />
        ))}
      </div>
    </div>
  );
}

const ORDER = { Pentadbir: 0, Guru: 1, "Staf Sokongan": 2 };

const Teachers = () => {
  const { rows } = usePublishedList("staff", {
    order: "sort_order",
    ascending: true,
    statusField: "published",
    limit: 200,
  });
  const [tab, setTab] = useState("Semua");
  const [showAll, setShowAll] = useState(false);

  // Semua warga untuk jalur bergerak: pentadbir dahulu, kemudian guru, kemudian staf
  const everyone = useMemo(
    () =>
      [...rows].sort(
        (a, b) =>
          (ORDER[a.category || "Guru"] ?? 9) -
            (ORDER[b.category || "Guru"] ?? 9) ||
          (a.sort_order || 0) - (b.sort_order || 0),
      ),
    [rows],
  );
  const twoRows = everyone.length >= 10;
  const rowA = twoRows ? everyone.filter((_, i) => i % 2 === 0) : everyone;
  const rowB = twoRows ? everyone.filter((_, i) => i % 2 === 1) : [];

  const leaders = useMemo(
    () => rows.filter((r) => (r.category || "Guru") === "Pentadbir"),
    [rows],
  );
  const others = useMemo(
    () => rows.filter((r) => (r.category || "Guru") !== "Pentadbir"),
    [rows],
  );
  const tabs = useMemo(
    () => [
      "Semua",
      ...GROUPS.filter(
        (g) =>
          g !== "Pentadbir" && others.some((r) => (r.category || "Guru") === g),
      ),
    ],
    [others],
  );
  const shown =
    tab === "Semua"
      ? others
      : others.filter((r) => (r.category || "Guru") === tab);

  if (!rows.length) return null;

  return (
    <section id="teachers" className="section bg-surface">
      <div className="container-x">
        <SectionHeading
          eyebrow="Warga Sekolah"
          title="Kenali guru dan staf kami"
        />
      </div>

      <div className="space-y-6" data-fx="fade">
        <MarqueeRow people={rowA} />
        {twoRows && <MarqueeRow people={rowB} reverse />}
      </div>

      <div className="container-x">
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            aria-expanded={showAll}
            className="btn border border-line bg-white text-ink hover:border-primary/40"
          >
            {showAll ? "Tutup senarai penuh" : "Lihat senarai penuh"}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showAll && (
            <motion.div
              key="full"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-12">
                {leaders.length > 0 && (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {leaders.map((p, i) => (
                      <LeaderCard
                        key={p.id}
                        person={p}
                        featured={i === 0 && leaders.length % 2 === 1}
                      />
                    ))}
                  </div>
                )}

                {others.length > 0 && (
                  <div className={leaders.length ? "mt-14" : ""}>
                    {tabs.length > 2 && (
                      <div
                        className="mb-8 flex flex-wrap justify-center gap-2"
                        role="tablist"
                      >
                        {tabs.map((t) => (
                          <button
                            key={t}
                            role="tab"
                            aria-selected={tab === t}
                            onClick={() => setTab(t)}
                            className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                              tab === t
                                ? "text-white"
                                : "bg-white text-ink ring-1 ring-line hover:ring-primary/40"
                            }`}
                          >
                            {tab === t && (
                              <motion.span
                                layoutId="teacher-tab"
                                className="absolute inset-0 rounded-full bg-primary"
                                transition={{
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 30,
                                }}
                              />
                            )}
                            <span className="relative">{t}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <LayoutGroup>
                      <motion.div
                        layout
                        className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-5"
                      >
                        <AnimatePresence mode="popLayout">
                          {shown.map((p) => (
                            <TeacherCard key={p.id} person={p} />
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    </LayoutGroup>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Teachers;
