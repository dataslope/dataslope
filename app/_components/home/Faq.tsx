"use client";

import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import styles from "./Faq.module.css";

const FAQS: { q: string; a: string }[] = [
  {
    q: "Do I need to sign up or install anything?",
    a: "No. Everything runs in your browser, no sign-in, and nothing to install beyond the one-time language runtime that downloads automatically on your first run. Creating a free account is optional; it lets you save and share your work in the cloud across devices.",
  },
  {
    q: "Is it really free?",
    a: "Yes, all the courses, playgrounds, and quizzes are completely free and fully accessible, with no paywall on any of the content. Accounts are free too, Dataslope only offers free memberships.",
  },
  {
    q: "What does a free account add?",
    a: "No learning content is ever gated behind it, but a free account lets you save your workspaces to the cloud, pick them up on another device, and manage your share links. You can sign up with Google, GitHub, or an email address.",
  },
  {
    q: "Why learn the basics when AI can do the heavy lifting?",
    a: "Because someone still has to judge what comes back. AI is fastest in the hands of people who can read the code it writes, spot the wrong join or the off-by-one, and say precisely what they wanted instead, and that judgment only comes from having written enough of it yourself. The playgrounds are here so you can run things and see the result for yourself rather than take anyone's word for it.",
  },
  {
    q: "Which languages and databases are supported?",
    a: "Python, R, JavaScript, TypeScript, HTML/CSS, React, PHP, C, C++, Java, and C#, plus PostgreSQL, SQLite, and DuckDB for SQL, and a Git and Bash playground for the command line.",
  },
  {
    q: "Is my work saved?",
    a: "Your editor contents are kept in your browser's local storage, so refreshing the page or returning later restores your progress on the same device and browser. With a free account you can also save workspaces to the cloud and open them on another device.",
  },
  {
    q: "Can I use it on mobile?",
    a: "Yes, the site and playgrounds are responsive. A larger screen is more comfortable for serious coding, but everything works on a phone.",
  },
];

export function Faq() {
  return (
    // `id` is the `/#faq` deep-link target; `scroll-mt-20` clears the sticky
    // header so the heading isn't parked underneath it.
    <section id="faq" className={styles.section}>
      <h2 className={styles.heading}>Frequently asked questions</h2>
      <Accordion.Root className={styles.list}>
        {FAQS.map((item) => (
          <Accordion.Item key={item.q} className={styles.item}>
            <Accordion.Header>
              {/* Neutral near-black rather than --ds-gray-900 (blue cast),
                  matching the page foreground. */}
              <Accordion.Trigger className={styles.trigger}>
                {item.q}
                <ChevronDown
                  size={18}
                  className={styles.chevron}
                  aria-hidden="true"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel className={styles.panel}>
              <p className={styles.answer}>{item.a}</p>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}
