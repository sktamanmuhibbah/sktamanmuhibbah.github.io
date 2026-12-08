import SplitWords from './SplitWords';

const SectionHeading = ({ eyebrow, title, sub, center = false, action }) => (
  <div className={`mb-10 md:mb-12 flex flex-col gap-4 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
    <div>
      {eyebrow && <p className="eyebrow" data-fx="eyebrow">{eyebrow}</p>}
      <h2 className="section-title" data-fx="words">
        <SplitWords text={title} />
      </h2>
      {sub && <p className={`section-sub ${center ? 'mx-auto' : ''}`} data-fx="fade">{sub}</p>}
    </div>
    {action}
  </div>
);

export default SectionHeading;
