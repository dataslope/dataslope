import type { NarrationScript } from "../../narration/types";
import { COURSE_MIN_PAUSE } from "../../editorial/course.ts";

/**
 * Narration for "A case: the loss won't fall" (16:9), Part 11 and the last of
 * the Machine Learning Engineer interview prep videos: one open-ended
 * debugging prompt, worked start to finish. It is not on a page and not a
 * numbered question, so the track's count of questions does not include it.
 *
 * The case. "Here's a training script an assistant wrote. The loss won't go
 * down. Debug it." The script reads handwritten digits and has three faults,
 * none of which raises an error:
 *   1. the loop: opt.zero_grad() sits between loss.backward() and opt.step(),
 *      so every update adds zero;
 *   2. the data: the cleaning line drops the incomplete scans from the
 *      pictures and not from the labels, so from the first gap on every
 *      picture sits beside an earlier picture's label;
 *   3. serving: training flips each scan (ink 1, paper 0) and the service
 *      doesn't, so the live model reads photo negatives.
 *
 * The argument, and why it holds (each step is checked in check.mjs):
 *   - "ask": 2.30 is ln 10, the loss of an even guess among ten classes.
 *   - "batch": a working loop memorizes one small batch whatever its labels
 *     are, so a batch that won't move convicts the loop. It says nothing for
 *     or against the data: 30 of this batch's 32 labels are wrong, and once
 *     the loop is mended it learns all 32 ("pairs-batch" pays that off). The
 *     narration says "Wrong labels couldn't do that", never "the data is fine".
 *   - "full", the turn: with the loop mended the full run still crawls. The
 *     fast answer (bigger, longer), which changed nothing before, now takes
 *     the loss to 0.02, by memorizing wrong labels, and it gets 35 of 354
 *     held-out digits right, against the labels the file gives them (which
 *     are as shifted as the training ones; it is all anyone can see at this
 *     point). A merely overfitted digit reader would still beat a guess, so
 *     "nothing carried over" points at the answers. The closing line comes
 *     back to this moment: the loss fell, and the model is worthless.
 *   - "pairs": the top of the file is right, since the first gap is at row
 *     86; the middle is not.
 *   - "serve": 0 of 354 is far below guessing (35), so the model has learned
 *     the digits and is being shown something else.
 *   - "say": each fault, put back alone, brings its failure back.
 *
 * What is given and what is made up. The digits are real, scikit-learn's
 * bundled set (1,797 scans of 8 by 8 pixels). The file is made here, seeded:
 * its rows are shuffled, its scans stored as a camera sees them (dark ink on
 * light paper), and 24 of them have one missing pixel. The seed was picked so
 * that the strips of pictures read clearly; four other seeds tell the same
 * story (loss 2.23 to 2.25 with the loop mended, 91 to 97 percent once both
 * are, none right when served). The bigger network is 512 units for 150
 * passes, against the script's 32 for 10; the nine runs are rates of 0.1,
 * 0.01 and 0.001 by 64, 128 and 256 units, 30 passes each.
 *
 * Why the service forgets a flip and not a scale. Measured first: this
 * network, sent flipped pixels that were never divided by 16, still gets 340
 * of the 354 right, against 341, because ReLU layers scale every score nearly
 * alike. The flip is the same
 * kind of slip, on the same line of code, and it breaks everything.
 *
 * Overlap. Part 3 shuffles features and labels separately, Part 5 applies
 * softmax twice and leaves dropout on in serving, Part 7's skew is a count
 * that is off by one: none of them is used here. Part 10 closes on "will it
 * hold up on data it hasn't seen, and how would you know?"; this one closes
 * on what a falling loss does and doesn't say.
 *
 * On screen, scene by scene (code.ts holds the listings, and check.mjs runs
 * those very lines). The script keeps one place on the page, so a changed
 * line is found by eye each time it comes back:
 *   - "hook" to "fast-run": the script on the left, the loss on the right, a
 *     flat line drawing across ten passes at 2.30; then the assistant's three
 *     suggestions change their three places in the listing, and nine small
 *     charts, rate by size, all draw the same flat line.
 *   - "ask", "ask-new": ten digits, a bar of 10 percent over each, and
 *     log 10 = 2.30. Then the listing again, bracketed into its two halves,
 *     data and loop.
 *   - "batch" to "batch-fix": 32 pictures and a dashed curve for what a
 *     working loop does, with the real one flat above it; then ten weights as
 *     dots, whose arrows are worked out, wiped, and step nowhere. The two
 *     lines swap places and the batch's loss follows the dashes to 0.01.
 *   - "full" to "full-turn": one chart. The mended run crawls to 2.25, then
 *     the big one falls to 0.02 in green, a win, until 354 unseen digits land
 *     beside it as a block of squares, 35 right, and the line turns red.
 *   - "pairs" to "pairs-fix": eight pictures over labels that match, eight
 *     that don't; then the strip around row 86, the incomplete scan lifting
 *     out, every picture after it sliding left by one, and the labels staying
 *     where they are. The first batch comes back with its labels, 30 of them
 *     wrong, and the mended run gets 341 of the 354.
 *   - "serve" to "serve-fix": the same 354 squares, all red; one picture
 *     through two paths, and out of the lower one it comes as a negative.
 *   - "say" to "close": the script again, its three mended places lit, what
 *     each fault costs beside them, then the four checks; then the last line,
 *     over that green curve and the anteater at the end of it.
 *
 * Written for Drew's ear: "zero grad" for the call; the log of ten, never
 * "ln"; numbers as they are said.
 */
export const script: NarrationScript = {
  id: "mle-case",
  voice: "drew",
  minPause: COURSE_MIN_PAUSE,
  tail: 2.6,
  beats: [
    // ── The prompt, and the fast answer ───────────────────────────────────
    {
      id: "hook",
      scene: true,
      text: "Here's a training script an assistant wrote. The loss won't go down. Debug it.",
      pauseAfter: 0.7,
    },
    {
      id: "hook-loss",
      text: "It's meant to read handwritten digits. The loss, a measure of how wrong it is, starts at two point three. Ten passes over the data later, it's still two point three.",
      pauseAfter: 0.8,
    },
    {
      id: "fast",
      text: "The usual advice comes fast. The learning rate's too high, so lower it. Use a bigger network. Train for longer.",
      pauseAfter: 0.5,
    },
    {
      id: "fast-run",
      text: "It's sensible advice, so you run it: three lower rates, three bigger networks, three times as long. Nine runs, nine flat lines, and nobody has asked what's wrong.",
    },

    // ── What you ask first ────────────────────────────────────────────────
    {
      id: "ask",
      scene: true,
      text: "First, read the number. How many classes are there? Ten, one for each digit. Give each an even chance, and the loss is the log of ten: two point three. This model isn't learning slowly. It's still guessing.",
      pauseAfter: 0.8,
    },
    {
      id: "ask-new",
      text: "Has the script ever trained anything? Never. The assistant wrote all of it, so the data and the training loop are both suspects, and you want one test that tells them apart.",
    },

    // ── One batch ─────────────────────────────────────────────────────────
    {
      id: "batch",
      scene: true,
      text: "Take thirty-two pictures, and train on those alone, over and over. A working loop memorizes thirty-two answers, even wrong ones, and the loss drops to almost nothing.",
      pauseAfter: 0.6,
    },
    {
      id: "batch-stuck",
      text: "Three hundred steps later, it hasn't moved. Wrong labels couldn't do that, so the fault is in the loop.",
      pauseAfter: 0.7,
    },
    {
      id: "batch-loop",
      text: "Read it in order. Backward works out the gradients: which way to move each weight. Zero grad wipes them. Then step moves every weight by what's left, which is zero.",
      pauseAfter: 0.6,
    },
    {
      id: "batch-fix",
      text: "Wipe first, then work out the new ones, and the loss on those thirty-two falls to point oh one.",
    },

    // ── The turn ──────────────────────────────────────────────────────────
    {
      id: "full",
      scene: true,
      text: "Now the full run. Ten passes, and the loss creeps from two point three to two point two five. Still stuck.",
      pauseAfter: 0.7,
    },
    {
      id: "full-tempt",
      text: "This time, though, the usual advice works. A much bigger network, trained for much longer, takes the loss down to point oh two. You could stop here.",
      pauseAfter: 0.9,
    },
    {
      id: "full-held",
      text: "But show it digits it hasn't seen, and it scores one in ten. That's guessing again.",
      pauseAfter: 0.7,
    },
    { id: "full-turn", text: "It memorized every answer, and nothing carried over. Plain overfitting would still beat guessing, so look at the answers." },

    // ── The pairs ─────────────────────────────────────────────────────────
    {
      id: "pairs",
      scene: true,
      text: "Print a few pictures beside their labels. The first eight match. Take eight from the middle, and none do: this nine is labeled four.",
      pauseAfter: 0.7,
    },
    {
      id: "pairs-why",
      text: "Twenty-four scans had missing pixels. The cleaning line dropped them from the pictures, but not from the labels, so from the first gap on, every picture sits beside another picture's label.",
      pauseAfter: 1.4,
    },
    {
      id: "pairs-batch",
      text: "Even in that first batch, thirty of the thirty-two labels were wrong, and it learned them all.",
      pauseAfter: 0.7,
    },
    {
      id: "pairs-fix",
      text: "Drop the same rows from both, and the small network you started with gets ninety-six percent of new digits right.",
    },

    // ── Served ────────────────────────────────────────────────────────────
    {
      id: "serve",
      scene: true,
      text: "It ships. Then you send the live service those same test digits, three hundred and fifty-four of them, and it gets none right.",
      pauseAfter: 0.7,
    },
    {
      id: "serve-read",
      text: "Read this number too. Guessing would get about thirty-five. To miss every single one, a model has to have learned its digits. So something changes on the way in, or on the way out.",
      pauseAfter: 0.7,
    },
    {
      id: "serve-both",
      text: "Take one saved picture through both paths, training and serving, and compare what reaches the network. Training flips each scan, so ink is one and paper is zero. The service doesn't, so the model sees a photo negative.",
      pauseAfter: 0.6,
    },
    { id: "serve-fix", text: "Put the flip in one function that both paths call, and the answers match again." },

    // ── What you'd say ────────────────────────────────────────────────────
    {
      id: "say",
      scene: true,
      text: "Here's what I'd tell the interviewer. Three faults, and not one raised an error. I'm sure of all three, because putting any of them back brings its failure back. I can't promise there isn't a fourth, so four checks stay in the script.",
      pauseAfter: 0.7,
    },
    {
      id: "say-checks",
      text: "The first loss, against the log of the number of classes. One batch, down to almost nothing. As many labels as pictures, and a few pairs from the middle. And one example, through both paths.",
      pauseAfter: 1.1,
    },
    {
      id: "close",
      text: "An assistant can get a loss to fall. That only tells you the model is learning something. Your job is to find out what.",
    },
  ],
};
