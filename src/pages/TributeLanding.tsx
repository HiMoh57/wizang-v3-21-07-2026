import { Helmet } from "react-helmet-async";
import "./TributeLanding.css";

const portraitUrl = "https://drive.google.com/uc?export=view&id=1dQB7q3ab3hLcriqfnRCW8Jq98qaa6O6o";

export default function TributeLanding() {
  return (
    <main className="tribute-page">
      <Helmet>
        <title>In remembrance of Warren Buffett</title>
        <meta
          name="description"
          content="A tribute to Warren Buffett and the wisdom, generosity, and perspective he shared."
        />
      </Helmet>

      <header className="tribute-logo" aria-label="Wizang">
        <img src="/Group%201.png" alt="Wizang" />
      </header>

      <section className="tribute-card" aria-labelledby="tribute-title">
        <h1 id="tribute-title">Warren Buffett</h1>
        <p className="tribute-years">1930 <span aria-hidden="true">—</span> 2026</p>

        <figure className="tribute-portrait">
          <img src={portraitUrl} alt="Illustration of Warren Buffett" />
        </figure>

        <blockquote className="tribute-quote">
          <p>“Someone’s sitting in the shade today because someone planted a tree a long time ago.”</p>
          <cite>— Warren Buffett</cite>
        </blockquote>
      </section>
    </main>
  );
}
