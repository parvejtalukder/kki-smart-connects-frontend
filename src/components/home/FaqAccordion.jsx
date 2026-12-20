"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "What is Kavya Kishor International (KKI)?",
    answer:
      "KKI is a connected digital platform that brings together authors, readers and contributors to publish, communicate and collaborate.",
  },
  {
    question: "How can I become an author on KKI?",
    answer:
      "Create an account and submit an authorship application through the Submit Writing section. After approval and verification, you can access the Author Studio and submit your writing.",
  },
  {
    question: "How can I contact an author?",
    answer:
      "Logged-in users can contact verified authors through the Message Author feature available on their public author profiles.",
  },
];

const FaqAccordion = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section
      id="frequently-asked-questions"
      aria-labelledby="faq-heading"
      className="border-t border-paper-100 bg-paper-50/60 py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Help
          </p>
          <h2
            id="faq-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-9 space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-sm"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink transition hover:bg-brand-50/50 sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`size-5 shrink-0 text-brand-600 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-paper-100 px-5 pb-5 pt-4 text-sm leading-7 text-ink-500">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqAccordion;