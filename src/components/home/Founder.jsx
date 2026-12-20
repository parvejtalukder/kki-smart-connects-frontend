import Image from "next/image";

const FOUNDER_PHOTO =
  "https://media.licdn.com/dms/image/v2/D4D03AQFrQr4FPXJRcw/profile-displayphoto-scale_400_400/B4DZ.C7V9hGwAo-/0/1784608023746?e=1799280000&v=beta&t=H9Yoax76-UXR8gwrDfSm1hDoaF338LOqGmlYWlNVDcg";

const Founder = () => (
  <section
    id="about-the-founder"
    aria-labelledby="founder-heading"
    className="border-t border-paper-100 bg-white py-16 sm:py-20"
  >
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          Leadership
        </p>
        <h2
          id="founder-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          About the Founder
        </h2>
      </div>

      <div className="mt-9 overflow-hidden rounded-3xl border border-paper-200 bg-paper-50 p-6 shadow-sm sm:p-9">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-paper-100 shadow-sm sm:h-48 sm:w-48">
            <Image
              src={FOUNDER_PHOTO}
              alt="Parvej Husen Talukder — Founder of Kavya Kishor International"
              fill
              unoptimized
              sizes="(max-width: 640px) 160px, 192px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Md Parvej Husen Talukder
            </h3>
            <p className="mt-1 text-sm font-medium text-brand-700">
              Founder, Kavya Kishor International
            </p>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-ink-500 sm:mx-0">
              Parvej Husen Talukder is a Bangladeshi children’s writer, computer
              programmer, and digital entrepreneur. Known regionally as ‘The King
              Rhymester of Haor Region,’ he is the founder of Kavya Kishor
              International, a youth literary platform dedicated to encouraging
              creativity, literary expression, and meaningful connections. He is also
              the founder of Bhikitia, a multilingual online encyclopedia, and a
              co-founder of WikiGenius. Through his literary and technological
              initiatives, he works to create opportunities for knowledge sharing,
              creativity, and collaboration.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default Founder;