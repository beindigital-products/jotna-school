"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";

import { Section } from "./section";
import { FAQ_ITEMS } from "./faq-items";

export function FAQ() {
  return (
    <Section
      id="faq"
      eyebrow="Questions fréquentes"
      title="Tout ce que vous vous demandez."
      description="Les réponses aux questions qui reviennent le plus souvent."
    >
      <Accordion.Root className="mx-auto max-w-3xl divide-y divide-gray-100 overflow-hidden rounded-3xl border border-gray-100 bg-white">
        {FAQ_ITEMS.map((item) => (
          <Accordion.Item key={item.q}>
            <Accordion.Header>
              <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-gray-900 outline-none transition-colors hover:bg-gray-50 focus-visible:bg-gray-50">
                <span>{item.q}</span>
                <Plus
                  className="size-5 flex-none text-gray-400 transition-transform group-data-[panel-open]:rotate-45"
                  aria-hidden
                />
              </Accordion.Trigger>
            </Accordion.Header>
            {/* `hiddenUntilFound` : la réponse fermée reste dans le HTML pré-rendu
                (attribut `hidden="until-found"`). Sans lui, le panneau fermé
                n'existe pas dans la page exportée, et ni Google ni les IA ne
                lisent les réponses ; la recherche du navigateur (Ctrl+F)
                ouvre aussi la bonne question. */}
            <Accordion.Panel
              hiddenUntilFound
              className="h-[var(--accordion-panel-height)] overflow-hidden text-sm leading-7 text-gray-600 transition-[height] duration-200 data-[ending-style]:h-0 data-[starting-style]:h-0">
              <div className="px-6 pb-5">{item.a}</div>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </Section>
  );
}
