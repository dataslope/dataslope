// The Python this case is about, as strings, so the lines on screen are the
// lines that ran: check.mjs executes these in Pyodide (over the small NumPy
// kit it defines there: load, split, batches, Net, SGD) and the scenes list
// them. Pure.

/** The training script as the assistant wrote it, with two faults in it: the
 *  gradients are cleared between backward() and step(), and the incomplete
 *  rows are dropped from the scans and not from the labels. */
export const TRAIN = `scans, labels = load("digits.csv")

# drop incomplete scans
scans = scans[~np.isnan(scans).any(axis=1)]
x = 1 - scans / 16    # ink is 1, paper is 0

train, test = split(len(x))
net = Net(64, 32, 10)
opt = SGD(net, lr=0.5)

for epoch in range(10):
    for i in batches(train, 32):
        loss = net.loss(x[i], labels[i])
        loss.backward()
        opt.zero_grad()
        opt.step()
    print(epoch, net.loss(x[train], labels[train]))`;

/** The first fault, and its fix: clear the old gradients before computing
 *  the new ones, not after. */
export const LOOP_BAD = `        loss.backward()
        opt.zero_grad()
        opt.step()`;
export const LOOP_GOOD = `        opt.zero_grad()
        loss.backward()
        opt.step()`;

/** The second, and its fix: one mask, for both arrays. */
export const CLEAN_BAD = `scans = scans[~np.isnan(scans).any(axis=1)]`;
export const CLEAN_GOOD = `ok = ~np.isnan(scans).any(axis=1)
scans, labels = scans[ok], labels[ok]`;

/** The test that splits the problem: the same loop, on one batch only. */
export const ONE_BATCH = `i = train[:32]
for step in range(300):
    loss = net.loss(x[i], labels[i])
    loss.backward()
    opt.zero_grad()
    opt.step()`;

/** The service, without the training script's flip, and with one function
 *  for both paths. */
export const SERVE_BAD = `def predict(scan):
    return net(scan / 16).argmax()`;
export const SERVE_GOOD = `def prepare(scan):
    return 1 - scan / 16

def predict(scan):
    return net(prepare(scan)).argmax()`;

// ── The script as it stands on the page ──────────────────────────────────────
//
// The scenes set the script once and never move it: every change below keeps
// its 17 lines, line for line, so a mended line is found by eye. check.mjs
// runs each of these too, and compares it with the run it stands for.

const swap = (src: string, ...pairs: [string, string][]) =>
  pairs.reduce((s, [from, to]) => {
    if (s.split(from).length !== 2) throw new Error(`${JSON.stringify(from)} is not in the script once`);
    return s.replace(from, to);
  }, src);

/** One of the assistant's nine runs. */
export const SCRIPT_FAST = swap(TRAIN, ["lr=0.5", "lr=0.1"], ["Net(64, 32, 10)", "Net(64, 256, 10)"], ["range(10)", "range(30)"]);

/** The one-batch test, written into the script's own loop. */
export const SCRIPT_BATCH = swap(
  TRAIN,
  ["for epoch in range(10):", "for step in range(300):"],
  ["for i in batches(train, 32):", "for i in [train[:32]]:    # the same 32"],
  ["print(epoch, net.loss(x[train], labels[train]))", "print(step, net.loss(x[i], labels[i]))"],
);
export const SCRIPT_BATCH_FIXED = swap(SCRIPT_BATCH, [LOOP_BAD, LOOP_GOOD]);

/** The loop mended; then the assistant's advice on top of it. */
export const SCRIPT_LOOP_FIXED = swap(TRAIN, [LOOP_BAD, LOOP_GOOD]);
export const SCRIPT_BIG = swap(SCRIPT_LOOP_FIXED, ["Net(64, 32, 10)", "Net(64, 512, 10)"], ["range(10)", "range(150)"]);

/** Both arrays cleaned: the two new lines take the comment's place and the
 *  old line's. */
export const SCRIPT_DATA_FIXED = swap(SCRIPT_LOOP_FIXED, [`# drop incomplete scans\n${CLEAN_BAD}`, CLEAN_GOOD]);

/** And the flip in the function the service calls too (SERVE_GOOD's). */
export const SCRIPT_FIXED = swap(SCRIPT_DATA_FIXED, ["x = 1 - scans / 16    # ink is 1, paper is 0", "x = prepare(scans)    # the service calls it too"]);
