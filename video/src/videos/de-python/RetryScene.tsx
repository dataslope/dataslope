import React from "react";
import { AbsoluteFill } from "remotion";
import { QuestionCard } from "../../editorial/interview";
import { useLayout } from "../../editorial/layout";
import { ACCENT_INK, INK, note } from "../../editorial/style";
import { Note } from "../../editorial/ui";
import { useNarration } from "../../narration/NarrationContext";
import { Sfx } from "../../sound/Sfx";
import { RETRY } from "./data";
import { Code, Console, Drift, ErrorBox, FadeIn, lineOf, Listing, listingHeight, Mark, MARK, MARK_BAD, MARK_OK, OK_INK, Title, X0 } from "./parts";

const TOP = 330;
const SIZE = 19;
const RIGHT_X = 1070;
/** "What not to retry", under the console. */
const NOT_Y = 520;

/**
 * Question 11. The page's with_retries, its doubling delay and the console
 * it prints (fail, 0.010 s, fail, 0.020 s, ok). Under it, the line that
 * adds full jitter to the delay, and what it is for: clients that failed
 * together don't all come back together. Under the console, what not to
 * retry: a bad request raises on its first call, and a payment is safe to
 * repeat only with an idempotency key.
 */
export const RetryScene: React.FC = () => {
  const n = useNarration();
  const { y, h } = useLayout();

  const from = n.beat("retry").from;
  const qAt = n.word("retry", "Question eleven");
  const textAt = n.word("retry", "How do you make a network call");
  const catchAt = n.word("retry-loop", "Catch transient errors");
  const waitAt = n.word("retry-loop", "wait, and try again");
  const doublingAt = n.word("retry-loop", "doubling the wait each time");
  const failsAt = n.word("retry-loop", "Here the call fails twice");
  const tenAt = n.word("retry-loop", "waits ten milliseconds");
  const twentyAt = n.word("retry-loop", "then twenty");
  const thirdAt = n.word("retry-loop", "succeeds on the third try");
  const jitterAt = n.word("retry-jitter", "Then add jitter");
  const partAt = n.word("retry-jitter", "a random part of each wait");
  const togetherAt = n.word("retry-jitter", "clients that failed together");
  const notAt = n.word("retry-not", "Know what not to retry");
  const badAt = n.word("retry-not", "A bad request fails the same way every time");
  const onceAt = n.word("retry-not", "raised at once");
  const capAt = n.word("retry-not", "Cap the attempts");
  const safeAt = n.word("retry-not", "retry only what's safe to repeat");
  const chargeAt = n.word("retry-not", "a retried payment can charge twice");
  const keyAt = n.word("retry-key", "Give each request an idempotency key");
  const chargesOnceAt = n.word("retry-key", "the server charges it once");
  const end = n.beat("idem-in").to;

  const F = RETRY.fn;
  const fH = listingHeight(F.length, SIZE);
  const outLines = RETRY.page.out;
  const consoleTop = y(TOP);

  const jitterTop = y(TOP) + fH + h(26);
  const notTop = y(NOT_Y);
  const jitterLine = RETRY.schedule[lineOf(RETRY.schedule, "rng.uniform")].trim();

  return (
    <AbsoluteFill>
      <Sfx name="el-tap" at={failsAt + 4} level={-36} />
      <Sfx name="el-tap" at={twentyAt} level={-36} />
      <Sfx name="el-pop" at={thirdAt + 4} level={-34} />
      <Sfx name="el-sprinkle" at={partAt} level={-36} />
      <Sfx name="el-scratch" at={onceAt} level={-33} />

      <Drift from={from} to={end + 40}>
        <QuestionCard n={11} at={qAt - 4} textAt={textAt - 4} size={60}>
          How do you make a network call resilient with retries and backoff?
        </QuestionCard>

        {/* ── The page's retry loop ── */}
        <Listing
          lines={F}
          x={X0}
          top={y(TOP)}
          width={910}
          size={SIZE}
          at={catchAt - 4}
          marks={[
            { line: lineOf(F, "except ConnectionError"), at: catchAt + 2, out: waitAt + 10 },
            { line: lineOf(F, "time.sleep(delay)"), at: waitAt, out: doublingAt },
            { line: lineOf(F, "delay = base * (2 **"), at: doublingAt, out: capAt },
            { line: lineOf(F, "if attempt == max_tries"), at: capAt, color: MARK_OK },
          ]}
        />
        <Console
          lines={outLines}
          x={RIGHT_X}
          top={consoleTop}
          width={620}
          size={20}
          at={failsAt - 4}
          lineAt={[failsAt + 2, twentyAt, thirdAt]}
          marks={[
            { line: lineOf(outLines, "0.010s"), at: tenAt, color: MARK },
            { line: lineOf(outLines, "0.020s"), at: twentyAt + 4, color: MARK },
            { line: lineOf(outLines, "ok"), at: thirdAt + 4, color: MARK_OK },
          ]}
        />

        {/* ── Jitter ── */}
        <Note at={jitterAt} x={X0} y={jitterTop}>
          <Title>
            Add jitter<FadeIn at={partAt - 2}>: a random part of each wait</FadeIn>
          </Title>
        </Note>
        <Note at={partAt} x={X0} y={jitterTop + h(44)}>
          <Code line={jitterLine} size={22} />
        </Note>
        <Note at={togetherAt - 2} x={X0} y={jitterTop + h(88)}>
          <span style={{ ...note(24, OK_INK), whiteSpace: "nowrap" }}>Clients that failed together don&apos;t all come back together</span>
        </Note>

        {/* ── What not to retry ── */}
        <Note at={badAt} x={RIGHT_X} y={notTop + h(36)}>
          <Code line={RETRY.permanent.lines[0]} size={22} />
        </Note>
        <ErrorBox x={RIGHT_X} top={notTop + h(80)} width={720} at={onceAt - 4} kind={RETRY.permanent.kind} message={RETRY.permanent.message} size={21} />
        <Note at={onceAt + 6} x={RIGHT_X + 340} y={notTop + h(36)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            <Mark at={onceAt + 10} color={MARK_BAD}>{RETRY.permanentCalls} call</Mark>, no retry
          </span>
        </Note>
        {/* Under the permanent error: what is safe to retry, the payment that
            is not, and what makes it safe. */}
        <Note at={safeAt} x={RIGHT_X} y={notTop + h(146)}>
          <span style={{ ...note(24, INK), whiteSpace: "nowrap" }}>
            Retry only what&apos;s safe to repeat:
            <br />
            <FadeIn at={chargeAt - 2}>
              <span style={{ color: ACCENT_INK }}>a retried payment can charge twice</span>
            </FadeIn>
          </span>
        </Note>
        <Note at={keyAt} x={RIGHT_X} y={notTop + h(222)}>
          <span style={{ ...note(24, OK_INK), fontWeight: 500, whiteSpace: "nowrap" }}>
            <Mark at={keyAt + 6} color={MARK_OK}>Send an idempotency key</Mark>
            <FadeIn at={chargesOnceAt - 2}>, and the server charges once</FadeIn>
          </span>
        </Note>
        <Note at={notAt} x={RIGHT_X} y={notTop}>
          <Title color={ACCENT_INK}>What not to retry</Title>
        </Note>
      </Drift>
    </AbsoluteFill>
  );
};
