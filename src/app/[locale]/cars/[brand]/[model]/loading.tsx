export default function Loading() {
  return (
    <div aria-busy="true" style={{ minHeight: "60vh" }}>
      <section className="head">
        <div className="crumb">&nbsp;</div>
        <div className="row">
          <h1 className="dsp">&nbsp;</h1>
        </div>
      </section>
    </div>
  );
}
