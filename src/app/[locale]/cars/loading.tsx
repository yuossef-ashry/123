import s from "./catalogue.module.css";

/** Six skeletons, same box as the real card, so the grid does not shift. */
export default function Loading() {
  return (
    <main className={s.page} aria-busy="true">
      <div className={s.wrap}>
        <div className={s.head}>
          <div className={`${s.sk} ${s.skTitle}`} />
        </div>
        <ul className={s.grid}>
          {Array.from({ length: 6 }).map((_, index) => (
            <li key={index} className={s.skCard}>
              <div className={s.skMedia} />
              <div className={`${s.sk} ${s.skKicker}`} />
              <div className={`${s.sk} ${s.skName}`} />
              <div className={`${s.sk} ${s.skSpec}`} />
              <div className={`${s.sk} ${s.skPrice}`} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
