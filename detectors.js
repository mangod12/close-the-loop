/* Deterministic detectors over call transcripts.
   Each detector returns a flag with the exact turns that triggered it and a written cause.
   No model calls, no scoring: these are rules you can read and argue with. */
(function () {
  const SLOT_QUESTIONS = {
    job: /(kaunsa job|kind of work|what work|kaam karte|किस तरह का काम|क्या काम|எந்த வேலை|ఏ పని|ಯಾವ ಕೆಲಸ)/i,
    city: /(kaunse shahar|kahaan rahte|where do you live|कहाँ रहते|எந்த ஊரில்|ఏ ఊరు|ಯಾವ ಊರು)/i
  };

  const CLOSING = /(dhanyavaad|thank you|have a good day|शुभ हो|धन्यवाद|நன்றி|ధన్యవాద|ಧನ್ಯವಾದ|सरि|సరే)/i;

  function norm(s) {
    return (s || "").toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, "").replace(/\s+/g, " ").trim();
  }

  function isBot(t) { return t.who === "bot"; }
  function isUser(t) { return t.who === "user"; }
  function isQuestion(s) { return /\?\s*$/.test((s || "").trim()); }

  function latinRatio(s) {
    const letters = (s || "").match(/\p{L}/gu) || [];
    if (!letters.length) return 0;
    const latin = letters.filter((c) => /[A-Za-z]/.test(c)).length;
    return latin / letters.length;
  }

  function repeatedLine(call) {
    const out = [];
    const seen = {};
    call.turns.forEach((t, i) => {
      if (!isBot(t)) return;
      const k = norm(t.text);
      if (k.length < 8) return;
      (seen[k] = seen[k] || []).push(i);
    });
    Object.keys(seen).forEach((k) => {
      const idx = seen[k];
      if (idx.length < 2) return;
      out.push({
        type: "repeated_line",
        turns: idx,
        confidence: "high",
        cause: "The same bot line is spoken " + idx.length + " times in one call: \"" +
          call.turns[idx[0]].text.slice(0, 60) + "\". The agent is not moving the conversation forward, it is looping.",
        patch: {
          title: "Add a repeat guard to the fallback branch",
          before: "If the caller is not understood, say the apology line and ask again.",
          after: "If the caller is not understood twice in a row, stop repeating the same line: change the wording, offer one concrete example of what you need, and after a third failure offer a human callback and close politely.",
          note: "The guard is what stops a three-times apology from becoming the whole call."
        }
      });
    });
    return out;
  }

  function reaskedKnownAnswer(call) {
    const out = [];
    Object.keys(SLOT_QUESTIONS).forEach((slot) => {
      const re = SLOT_QUESTIONS[slot];
      const asks = [];
      call.turns.forEach((t, i) => { if (isBot(t) && re.test(t.text)) asks.push(i); });
      if (asks.length < 2) return;
      for (let a = 1; a < asks.length; a++) {
        const between = call.turns.slice(asks[a - 1] + 1, asks[a]);
        const answered = between.some((t) => isUser(t) && !isQuestion(t.text) && norm(t.text).length > 1);
        if (answered) {
          out.push({
            type: "reasked_known_answer",
            turns: [asks[a - 1], asks[a]],
            confidence: "high",
            cause: "The " + slot + " question is asked again after the caller already answered it. Whatever the caller said in between was not treated as an answer, so the agent re-asks instead of confirming.",
            patch: {
              title: "Never re-ask a slot that is already filled",
              before: "Ask the " + slot + " question as part of the flow.",
              after: "Before asking the " + slot + " question, check whether the caller has already given it in this call. If they have, confirm it back in one short sentence instead of asking again.",
              note: "One line in the rules covers every slot question in the flow."
            }
          });
          break;
        }
      }
    });
    return out;
  }

  function reconnectReask(call) {
    const out = [];
    for (let i = 1; i < call.turns.length; i++) {
      const t = call.turns[i];
      if (t.who !== "system" || !/reconnect/i.test(t.text)) continue;
      let lastBot = -1;
      for (let j = i - 1; j >= 0; j--) { if (isBot(call.turns[j])) { lastBot = j; break; } }
      let nextBot = -1;
      for (let j = i + 1; j < call.turns.length; j++) { if (isBot(call.turns[j])) { nextBot = j; break; } }
      if (lastBot === -1 || nextBot === -1) continue;
      if (norm(call.turns[lastBot].text) === norm(call.turns[nextBot].text)) {
        out.push({
          type: "reconnect_reask",
          turns: [lastBot, i, nextBot],
          confidence: "high",
          cause: "The call reconnected and the agent repeated the question it was on before the drop. The pending question was not rehydrated, so the caller has to answer it twice.",
          patch: {
            title: "Rehydrate state on reconnect",
            before: "On reconnect, continue the flow from the current question.",
            after: "On reconnect, read the answers already collected in this call before speaking. If the question that was pending has already been answered, acknowledge the answer and move to the next question.",
            note: "This is the pattern that makes a caller say they already told you."
          }
        });
      }
    }
    return out;
  }

  function slotFilled(call, slot) {
    const re = SLOT_QUESTIONS[slot];
    const asks = [];
    call.turns.forEach((t, i) => { if (isBot(t) && re.test(t.text)) asks.push(i); });
    if (!asks.length) return false;
    for (const a of asks) {
      const window = call.turns.slice(a + 1, a + 3);
      if (window.some((t) => isUser(t) && !isQuestion(t.text) && norm(t.text).length > 1)) return true;
    }
    return false;
  }

  function prematureEnd(call) {
    const out = [];
    if (call.end_reason !== "caller_hangup") return out;
    const missing = (call.slots_required || []).filter((s) => !slotFilled(call, s));
    if (missing.length) {
      out.push({
        type: "premature_end",
        turns: [call.turns.length - 1],
        confidence: "medium",
        cause: "The call ends while " + missing.join(" and ") + " are still unanswered. Nothing in the transcript shows the agent trying a different way to get them, so the call is lost rather than closed.",
        patch: {
          title: "Do not close with required slots empty",
          before: "Close the call when the flow reaches the end.",
          after: "Before closing, check the required slots. If one is empty, ask it once more in a different form, and if the caller still does not give it, say what is missing and offer a callback instead of ending quietly.",
          note: "Closing rules sit at the end of the prompt, which is why they lose to everything above them."
        }
      });
    }
    return out;
  }

  function languageMismatch(call) {
    const out = [];
    if (!call.script || call.script === "latin") return out;
    call.turns.forEach((t, i) => {
      if (!isBot(t)) return;
      const r = latinRatio(t.text);
      if (r > 0.6 && (t.text.match(/\p{L}/gu) || []).length > 10) {
        out.push({
          type: "language_mismatch",
          turns: [i],
          confidence: "high",
          cause: "The caller is on a " + call.language + " call but this bot turn is in English. The turn breaks the language of the conversation, which is what makes a caller repeat themselves or hang up.",
          patch: {
            title: "Pin the reply language to the call language",
            before: "Reply in the language the conversation is happening in.",
            after: "Reply only in the language of this call. Never switch to English for a single turn, including for filler, confirmation or closing lines.",
            note: "The rule exists but is not enforced on every turn, so it loses to the turn-level instructions."
          }
        });
      }
    });
    return out;
  }

  function silenceWindow(call) {
    const out = [];
    for (let i = 1; i < call.turns.length; i++) {
      const gap = call.turns[i].t - call.turns[i - 1].t;
      if (gap >= 6 && isUser(call.turns[i])) {
        out.push({
          type: "silence_window",
          turns: [i - 1, i],
          confidence: "medium",
          cause: gap.toFixed(1) + " seconds of silence before the caller speaks again. Either the agent produced nothing, or the audio failed and the caller waited it out.",
          patch: {
            title: "Add a short fill on long silences",
            before: "Wait for the caller to respond.",
            after: "If no speech is detected for 3 seconds after a question, say one short holding line in the call language, then repeat the question once in simpler words.",
            note: "This is a runtime setting as much as a prompt rule; the detector shows where it would have helped."
          }
        });
      }
    }
    return out;
  }

  function unansweredQuestion(call) {
    const out = [];
    call.turns.forEach((t, i) => {
      if (!isUser(t) || !/\?/.test(t.text)) return;
      const nextIdx = [];
      for (let j = i + 1; j < call.turns.length && nextIdx.length < 2; j++) {
        if (isBot(call.turns[j])) nextIdx.push(j);
      }
      if (!nextIdx.length) return;
      const earlierBot = call.turns.slice(0, i).filter(isBot).map((b) => norm(b.text));
      const next = nextIdx.map((j) => call.turns[j]);
      const onlyClosing = next.every((b) => CLOSING.test(b.text));
      const onlyRepeat = norm(next[0].text).length > 8 && earlierBot.indexOf(norm(next[0].text)) !== -1;
      if (onlyClosing || onlyRepeat) {
        out.push({
          type: "unanswered_question",
          turns: [i, nextIdx[0]],
          confidence: "medium",
          cause: onlyRepeat
            ? "The caller asks a direct question and the agent repeats an earlier line instead of answering it. The question is left open and the caller has to ask again."
            : "The caller asks a direct question and the next bot turn is a closing line, so the question is never answered. The call ends with the caller's question open.",
          patch: {
            title: "Answer a caller question before closing",
            before: "If the caller has no more questions, close the call.",
            after: "If the caller asks a question, answer it in one sentence first. Only close after the question has been answered or the caller says they are done.",
            note: "Cheap to fix and the failure is loud: the caller hears a thank-you or a repeat instead of an answer."
          }
        });
      }
    });
    return out;
  }

  function detectCall(call) {
    const flags = []
      .concat(repeatedLine(call))
      .concat(reaskedKnownAnswer(call))
      .concat(reconnectReask(call))
      .concat(prematureEnd(call))
      .concat(languageMismatch(call))
      .concat(silenceWindow(call))
      .concat(unansweredQuestion(call));
    flags.forEach((f, i) => {
      f.id = call.id + "-" + f.type + "-" + i;
      f.callId = call.id;
      f.language = call.language;
      f.version = call.version;
    });
    return flags;
  }

  function detectAll(calls) {
    return calls.reduce((acc, c) => acc.concat(detectCall(c)), []);
  }

  function summarise(flags) {
    const byType = {};
    flags.forEach((f) => { byType[f.type] = (byType[f.type] || 0) + 1; });
    return byType;
  }

  const api = { detectCall, detectAll, summarise, slotFilled, SLOT_QUESTIONS };
  if (typeof window !== "undefined") window.Detectors = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
