import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="min-h-screen bg-[#fdf8f4] text-[#3d2c2c]">
      {/* Hero */}
      <section className="px-6 pt-8 pb-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl leading-[1.15] mb-4"
            style={{ fontFamily: "'Cormorant', serif", fontWeight: 500 }}
          >
            Une marque pensée
            <br />
            <span className="italic">pour sublimer chaque femme</span>
          </h1>

          <p className="max-w-xl mx-auto text-sm leading-6 text-[#7d6258]">
            Votre Altesse est née d’une envie simple : proposer des robes
            élégantes, féminines et accessibles, dans lesquelles chaque femme
            peut se reconnaître, se sentir belle et avoir confiance en elle.
          </p>
        </div>
      </section>

      {/* Texte histoire */}
      <section className="px-6 pb-12">
        <div className="max-w-4xl mx-auto grid gap-8 md:grid-cols-2 md:gap-10">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#c8a882]">
              Comment tout a commencé
            </p>

            <h2
              className="mb-3 text-2xl sm:text-3xl leading-[1.2]"
              style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
            >
              Une passion pour la mode
            </h2>

            <p className="text-sm leading-6 text-[#7d6258]">
              Votre Altesse est née d’un constat simple : trouver une robe qui
              met réellement en valeur n’est pas toujours facile. Entre les
              coupes, les styles et les tailles, beaucoup de femmes ne se
              sentent pas toujours représentées.
            </p>

            <p className="mt-3 text-sm leading-6 text-[#7d6258]">
              Nous avons voulu créer un univers plus doux, plus élégant et plus
              féminin, où chaque femme peut trouver une pièce qui lui ressemble,
              sans compromis entre style, confort et confiance.
            </p>
          </div>

          <div className="md:pt-4">
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#c8a882]">
              Notre vision
            </p>

            <h2
              className="mb-3 text-2xl sm:text-3xl leading-[1.2]"
              style={{ fontFamily: "'Cormorant', serif", fontWeight: 600 }}
            >
              Offrir plus qu’une robe
            </h2>

            <p className="text-sm leading-6 text-[#7d6258]">
              Nous croyons que la mode doit accompagner, révéler et valoriser.
              C’est pourquoi nous imaginons des collections pensées pour
              différentes silhouettes, différents goûts et différents moments de
              vie.
            </p>

            <p className="mt-3 text-sm leading-6 text-[#7d6258]">
              À travers Votre Altesse, nous voulons offrir une expérience
              simple, raffinée et rassurante, où chaque cliente se sent
              comprise, inspirée et mise en valeur.
            </p>
          </div>
        </div>
      </section>

      {/* Citation */}
      <section className="px-6 pb-12 ">
        <div className="max-w-2xl mx-auto text-center">
          <p
            className="text-xl sm:text-2xl md:text-3xl leading-[1.3] italic text-[#3d2c2c]"
            style={{ fontFamily: "'Cormorant', serif", fontWeight: 500 }}
          >
            “Chaque femme mérite une robe dans laquelle elle se sent belle,
            élégante et pleinement elle-même.”
          </p>
        </div>
      </section>
    </div>
  );
}