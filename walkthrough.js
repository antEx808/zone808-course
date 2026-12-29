/* By Grok 27.12; Claude: whole address instead of its ends, the look-alike in the history, the paper test, a test transfer on the way out.
 * Z8Walk — a drawn phone that teaches one step at a time.
 * No libraries, no network, no storage. textContent only.
 *
 * Z8Walk(container, sceneId) -> { destroy() }
 * Every word the component shows lives on Z8Walk.text (replace to translate).
 *
 * Scenes: wallet, first-sol, sign, first-trade, cash-out, chat-trap.
 * A wrong tap writes a calm hint. It is never a red alarm.
 * The harmful sign window and the chat Block step do not advance on Next.
 */
(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var TEXT = {
    back: "Back",
    next: "Next",
    band: "Demo, not a real wallet",
    wallet: "Demo Wallet",
    reject: "Reject",
    signBtn: "Sign",
    danger: "Danger",
    from: "From",
    site: "Demo Site",
    exchange: "Demo Exchange",
    youSend: "You send",
    youReceive: "You receive",
    fee: "Fee",
    nothingLeaves: "Nothing leaves the wallet",
    messageTitle: "Sign a message",
    messageBody: "Hello from Demo Site",
    swapTitle: "Sign a swap",
    harmTitle: "Sign a request",
    sendSome: "0.5 SOL",
    receiveSome: "About 1,000 DEMO",
    feeSome: "0.000005 SOL",
    sendAll: "All DEMO",
    receiveNone: "Nothing",
    rejectedTitle: "Request rejected",
    rejectedBody: "Nothing left the wallet.",
    sayMessage: "A message sign moves no coins. Tap the line that says so.",
    saySend: "A swap lists what leaves. Tap that line.",
    sayReceive: "It lists what comes in. Tap that line.",
    sayFee: "It lists the fee. Tap that line.",
    sayFind: "Find the line that shows the danger.",
    sayReject: "Danger: all DEMO leaves, and nothing comes in. Tap Reject.",
    sayDone: "Rejected. A harmful page can also make this window look harmless. If the link came from a chat, do not sign at all.",
    hintMarked: "Tap the marked line, or press Next.",
    hintFee: "The fee is small. Look at what leaves and what comes in.",
    hintSign: "Do not sign yet. Find the dangerous line.",
    hintStay: "Do not sign. Tap Reject.",
    hintRejectEarly: "First find the line that shows the danger.",
    hintNext: "Tap the dangerous line on the phone.",
    hintRejectNext: "Next does not reject it. Tap Reject.",
    hintTap: "Tap the marked place, or press Next.",
    notReady: "This scene is not ready",
    bad: "This walk-through could not be shown",
    clock: "This step can take time",
    wTitle: "Choose a wallet",
    wGood: "Demo Wallet",
    wBad: "Demo Walet",
    wLabs: "Demo Labs",
    wFast: "Fast Apps",
    wDevL: "Developer",
    wDownL: "Downloads",
    wDownGood: "10 million",
    wDownBad: "800",
    wWhenL: "Updated",
    wWhenGood: "2 years ago",
    wWhenBad: "Added today",
    wNameL: "Spelling",
    wCreate: "Create a new wallet",
    wNoImport: "Do not import words from a chat",
    wWords: "12 words, covered",
    wPaper: "Paper and a pen",
    wShot: "Screenshot",
    wLock: "Screen lock",
    wLockOn: "On",
    wPlain: "The words stay on paper. The lock stays on.",
    wSayPair: "Two apps share a name. Compare them before you install.",
    wSayDev: "Read the developer. It should be the maker whose site you opened from the list.",
    wSayDown: "A look-alike can have far fewer downloads. The number alone proves nothing.",
    wSayDate: "Check the date. A copy added today is a warning.",
    wSaySpell: "Check every letter. One wrong letter is the wrong app.",
    wSayCreate: "Create a new wallet. Do not import words someone sent you.",
    wSayWords: "Twelve words appear. They stay covered here. Never type them into a site.",
    wSayPaper: "Write them on paper. Keep that paper offline.",
    wSayShot: "Do not take a screenshot. A picture can leave the phone.",
    wSayLock: "Turn on a screen lock before any coin goes in.",
    wTestL: "Wallet",
    wTest: "Remove, then restore",
    wEmptyL: "Money inside",
    wEmpty: "None yet",
    wSameL: "Address before and after",
    wSame: "The same",
    wSayTest: "Test the paper while the wallet is EMPTY: remove it, then restore it from the paper, in the wallet app only.",
    wSaySame: "The same address as before means the paper is right. If it differs, start again with a new wallet.",
    wSayDone: "The paper works. The wallet can take a small test amount now.",
    sTitle: "Move a little SOL",
    sBalL: "On the exchange",
    sBal: "2.00 SOL",
    sWith: "Withdraw",
    sWithV: "To your wallet",
    sAddrL: "Address",
    sAddr: "Demo K7p2 Wx4R 9sTq Lm3V bN8e Yh5c Zq9d Ru2k demo",
    sFromL: "From Receive",
    sOldL: "From past transfers",
    sOld: "Demo Hj6w Tz8Q 3nCf Pa7X kE4m Vs9b Gy2r Wd5t demo",
    sMatchL: "Your wallet shows",
    sMatch: "Demo K7p2 Wx4R 9sTq Lm3V bN8e Yh5c Zq9d Ru2k demo",
    sNetL: "Network",
    sNet: "Solana",
    sOtherL: "Another network",
    sOther: "Not this one",
    sTestL: "Test amount",
    sTest: "0.02 SOL",
    sRestL: "The rest",
    sRest: "Leave it for now",
    sStatus: "Status",
    sSending: "Sending",
    sInL: "In the wallet",
    sIn: "0.02 SOL arrived",
    sRest2L: "Now send",
    sRest2: "The rest, the same way",
    sPlain: "Whole address, Solana, a small test, then the rest.",
    sSayHave: "This account holds SOL. SOL pays the network fee.",
    sSayWith: "To move SOL to your own wallet, open Withdraw.",
    sSaySrc: "Copy the address from the Receive screen. The one in past transfers is a look-alike: same beginning, same end.",
    sSayAddr: "Paste it on the exchange. This page has no real field to paste into.",
    sSayCmp: "Compare the WHOLE address, block by block. Thieves copy the beginning and the end.",
    sSayNet: "Choose Solana. A different network can lose the coins.",
    sSayTest: "Send a small test first, not the whole balance.",
    sSayWait: "Wait until the exchange marks it sent.",
    sSayIn: "Open the wallet. The test amount should be there.",
    sSayRest: "Only then send the rest, the same way.",
    sSayDone: "Same checks every time: the whole address, the network Solana, a small test.",
    tTitle: "A first swap",
    tAmtL: "Amount",
    tAmt: "About 1,000 DEMO",
    tPayL: "You pay",
    tPay: "0.5 SOL",
    tOldL: "Old quote",
    tOld: "Ran out",
    tNewL: "New quote",
    tNew: "Ask again",
    tSlipL: "Slippage",
    tSlip: "1 percent",
    tImpL: "Price impact",
    tImp: "Low",
    tStatus: "Status",
    tWait: "Waiting",
    tPlain: "Done. The DEMO is in the wallet. This is not a profit.",
    tSayAmt: "Choose a small amount. This page has no real field to type in.",
    tSayQuote: "The quote is the SOL you pay, and the fee beside it.",
    tSayStale: "That quote ran out. Ask for a new one. Do not sign the old one.",
    tSaySlip: "Slippage is how far the price may move before you stop.",
    tSayImpact: "Price impact is how much your own trade moves the price.",
    tSaySign: "The wallet lists what leaves and what arrives. Read both.",
    tSayWait: "Wait. It is not done until the network agrees.",
    tSayDone: "Done. The DEMO is in the wallet. This is not a gain.",
    cTitle: "Cash out",
    cOutL: "You send",
    cOut: "About 1,000 DEMO",
    cInL: "You receive",
    cIn: "About 0.5 SOL",
    cDepL: "Deposit address",
    cDep: "Demo E2m8 Rk5T 7vHq Nc3W pL9x Bf6s Ua4j Xe8g demo",
    cSeeL: "Exchange",
    cSee: "Deposit not shown yet",
    cSellL: "Sell",
    cSell: "SOL into money",
    cBankL: "Bank",
    cBank: "Money leaves the exchange",
    cPlain: "Each step can take time. Nothing here is instant.",
    cSaySwap: "Cash out starts as a swap: DEMO leaves, SOL comes in.",
    cSayWait: "A swap can take a minute. The clock means wait.",
    cSayAddr: "On the exchange open Deposit and copy the address. Compare all of it, and copy the memo if one is shown.",
    cSayNet: "Choose Solana again. A different network can lose the coins.",
    cSayTest: "Send a small test first. Send the rest when the test has arrived.",
    cSayDep: "Not shown yet. Wait, and send nothing more until it is there.",
    cSaySell: "On the exchange, turn SOL into money.",
    cSayBank: "Send the money to a bank account in your own name. Nobody needs a fee from you first: that is a trap.",
    cSayDone: "Each step can take time. The clock is there for that reason.",
    hTitle: "A private chat",
    hWho: "Support",
    hMsg: "Verify your wallet now",
    hFirst: "Wrote first",
    hVerify: "Verify the wallet",
    hLink: "demo-link.demo/verify",
    hBlock: "Block",
    hReport: "Report",
    hPlain: "Blocked. If a link already opened, do not sign anything.",
    hSayOpen: "A private chat. Someone named Support wrote first.",
    hSayFirst: "Real support does not start a private chat. That is one warning.",
    hSayVerify: "They ask you to verify the wallet. They want your signature or your seed phrase.",
    hSayLink: "The link is the third warning. Do not open it.",
    hSayBlock: "Block and report. Do not tap the link.",
    hSayDone: "Blocked. If a link already opened, do not sign anything.",
    hHintBlock: "Next does not block the chat. Tap Block or Report.",
    exFrom: "From Demo Exchange"
  };

  function words() {
    var bag = global.Z8Walk && global.Z8Walk.text;
    return bag && typeof bag === "object" ? bag : TEXT;
  }

  function tx(key) {
    var v = words()[key];
    return typeof v === "string" ? v : (typeof TEXT[key] === "string" ? TEXT[key] : key);
  }

  function el(name, attrs) {
    var node = document.createElement(name);
    if (attrs) {
      for (var k in attrs) {
        if (k === "text") node.textContent = attrs.text;
        else if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
      }
    }
    return node;
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS(NS, name);
    if (attrs) {
      for (var k in attrs) if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
    }
    return node;
  }

  function dangerMark() {
    var wrap = el("span");
    wrap.style.cssText = "display:flex;align-items:center;gap:6px;margin-top:6px;color:#f3f4f6;font-size:13px;line-height:1.2";
    var icon = svgEl("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true" });
    icon.appendChild(svgEl("polygon", {
      points: "8,1.5 14.5,8 8,14.5 1.5,8",
      fill: "none", stroke: "#f3f4f6", "stroke-width": "1.5"
    }));
    wrap.appendChild(icon);
    wrap.appendChild(el("span", { text: tx("danger") }));
    return wrap;
  }

  function paintControl(node, hot) {
    node.style.boxSizing = "border-box";
    node.style.minHeight = "44px";
    node.style.borderRadius = "12px";
    node.style.border = "1px solid rgba(168,85,247,.45)";
    node.style.background = "#1a1033";
    node.style.color = "#f3f4f6";
    node.style.font = "600 14px/1.2 system-ui,sans-serif";
    node.style.cursor = "pointer";
    node.style.boxShadow = hot ? "0 0 0 3px rgba(168,85,247,.55)" : "none";
    node.addEventListener("focus", function () {
      node.style.outline = "2px solid #38bdf8";
      node.style.outlineOffset = "2px";
    });
    node.addEventListener("blur", function () { node.style.outline = ""; });
  }

  function clockIcon() {
    var icon = svgEl("svg", { width: "18", height: "18", viewBox: "0 0 18 18", "aria-hidden": "true" });
    icon.appendChild(svgEl("circle", { cx: "9", cy: "9", r: "6.5", fill: "none", stroke: "#a3adc2", "stroke-width": "1.4" }));
    icon.appendChild(svgEl("path", { d: "M9 5.5 V9 L11.5 11", fill: "none", stroke: "#a3adc2", "stroke-width": "1.4", "stroke-linecap": "round" }));
    return icon;
  }

  function addClock(parent, label) {
    var row = el("div");
    row.style.cssText = "display:flex;align-items:center;gap:8px;margin:0 0 8px;min-height:24px;color:#a3adc2;font-size:13px;line-height:1.3";
    row.appendChild(clockIcon());
    row.appendChild(el("span", { text: label || tx("clock") }));
    parent.appendChild(row);
  }

  function addLine(parent, id, label, value, hot, showDanger, sink, onTap) {
    var btn = el("button", { type: "button" });
    btn.setAttribute("data-line", id);
    btn.style.cssText = "display:flex;flex-direction:column;align-items:stretch;width:100%;margin:0 0 8px;padding:10px 12px;text-align:left";
    paintControl(btn, hot);
    var top = el("span");
    top.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%";
    var lab = el("span", { text: label });
    lab.style.cssText = "color:#a3adc2;font-size:13px;font-weight:500;line-height:1.3";
    var val = el("span", { text: value });
    val.style.cssText = "color:#f3f4f6;font-size:14px;font-weight:650;line-height:1.3;text-align:right";
    if (value.length > 24) {                       // a whole address: under its name, not beside it
      top.style.flexDirection = "column";
      top.style.alignItems = "flex-start";
      val.style.textAlign = "left";
    }
    top.appendChild(lab);
    if (value) top.appendChild(val);
    btn.appendChild(top);
    if (!value) {
      lab.style.color = "#f3f4f6";
      lab.style.fontSize = "14px";
      lab.style.fontWeight = "650";
    }
    if (showDanger) btn.appendChild(dangerMark());
    var named = label + (value ? " " + value : "");
    btn.setAttribute("aria-label", showDanger ? named + ". " + tx("danger") : named);
    btn.addEventListener("click", function () { onTap(id); });
    parent.appendChild(btn);
    if (hot) sink.hot = btn;
  }

  function openPhone(title) {
    var phone = el("div");
    phone.style.cssText = "box-sizing:border-box;width:100%;background:#050714;border:1px solid rgba(168,85,247,.4);border-radius:28px;padding:10px 8px 12px";
    var screen = el("div");
    screen.style.cssText = "background:#111736;border-radius:18px;overflow:hidden";
    var band = el("div", { text: tx("band") });
    band.style.cssText = "margin:0;padding:8px 10px;background:rgba(168,85,247,.16);color:#a3adc2;font-size:13px;line-height:1.3;text-align:center";
    var body = el("div");
    body.style.cssText = "padding:12px 12px 10px;overflow-wrap:anywhere";
    var h = el("h3", { text: title });
    h.style.cssText = "margin:0 0 8px;font-size:16px;line-height:1.3;font-weight:650";
    body.appendChild(h);
    screen.appendChild(band);
    screen.appendChild(body);
    phone.appendChild(screen);
    return { phone: phone, body: body, title: title };
  }

  function closePhone(phone, body, sink) {
    var bar = el("div");
    bar.style.cssText = "width:36px;height:4px;margin:8px auto 2px;border-radius:4px;background:rgba(243,244,246,.28)";
    body.appendChild(bar);
    phone.setAttribute("aria-label", tx("wallet") + ". " + tx("band"));
    return phone;
  }

  var SIGN = ["message", "send", "receive", "fee", "find", "reject", "done"];

  function signKind(name) {
    if (name === "message") return "message";
    if (name === "send" || name === "receive" || name === "fee") return "swap";
    if (name === "find" || name === "reject") return "harm";
    return "done";
  }

  function signHot(name) {
    if (name === "message") return "note";
    if (name === "send" || name === "receive" || name === "fee") return name;
    if (name === "reject") return "reject";
    return "";
  }

  function signSay(name) {
    if (name === "message") return "sayMessage";
    if (name === "send") return "saySend";
    if (name === "receive") return "sayReceive";
    if (name === "fee") return "sayFee";
    if (name === "find") return "sayFind";
    if (name === "reject") return "sayReject";
    return "sayDone";
  }

  function drawSign(root, state) {
    var name = SIGN[state.step];
    var sink = { hot: null };
    var kind = signKind(name);
    var found = name === "reject" || name === "done";
    var hot = signHot(name);
    var title = kind === "message" ? tx("messageTitle")
      : kind === "swap" ? tx("swapTitle")
      : kind === "harm" ? tx("harmTitle")
      : tx("rejectedTitle");
    var frame = openPhone(title);
    if (kind !== "done") {
      var from = el("p", { text: tx("from") + " " + tx("site") });
      from.style.cssText = "margin:0 0 10px;color:#a3adc2;font-size:13px;line-height:1.3";
      frame.body.appendChild(from);
    }
    function tap(id) { onSign(state, id); }
    if (kind === "message") {
      var quote = el("p", { text: tx("messageBody") });
      quote.style.cssText = "margin:0 0 10px;color:#f3f4f6;font-size:14px;line-height:1.35";
      frame.body.appendChild(quote);
      addLine(frame.body, "note", tx("nothingLeaves"), "", hot === "note", false, sink, tap);
    } else if (kind === "swap") {
      addLine(frame.body, "send", tx("youSend"), tx("sendSome"), hot === "send", false, sink, tap);
      if (name !== "send") addLine(frame.body, "receive", tx("youReceive"), tx("receiveSome"), hot === "receive", false, sink, tap);
      if (name === "fee") addLine(frame.body, "fee", tx("fee"), tx("feeSome"), hot === "fee", false, sink, tap);
    } else if (kind === "harm") {
      addLine(frame.body, "send", tx("youSend"), tx("sendAll"), false, found, sink, tap);
      addLine(frame.body, "receive", tx("youReceive"), tx("receiveNone"), false, found, sink, tap);
      addLine(frame.body, "fee", tx("fee"), tx("feeSome"), false, false, sink, tap);
    } else {
      var stay = el("p", { text: tx("rejectedBody") });
      stay.style.cssText = "margin:4px 0 8px;color:#f3f4f6;font-size:14px;line-height:1.4";
      frame.body.appendChild(stay);
    }
    if (kind !== "done") {
      var actions = el("div");
      actions.style.cssText = "display:flex;gap:8px;margin-top:4px";
      var reject = el("button", { type: "button", text: tx("reject") });
      var sign = el("button", { type: "button", text: tx("signBtn") });
      reject.setAttribute("data-line", "reject");
      sign.setAttribute("data-line", "sign");
      reject.style.cssText = "flex:1;display:flex;align-items:center;justify-content:center;padding:0 10px";
      sign.style.cssText = reject.style.cssText;
      paintControl(reject, hot === "reject");
      paintControl(sign, false);
      reject.addEventListener("click", function () { tap("reject"); });
      sign.addEventListener("click", function () { tap("sign"); });
      actions.appendChild(reject);
      actions.appendChild(sign);
      frame.body.appendChild(actions);
      if (hot === "reject") sink.hot = reject;
    }
    closePhone(frame.phone, frame.body);
    root.appendChild(frame.phone);
    return { sink: sink, say: signSay(name), name: name, last: name === "done" };
  }

  function onSign(state, id) {
    var name = SIGN[state.step];
    if (name === "find") {
      if (id === "send" || id === "receive") {
        state.step = SIGN.indexOf("reject");
        state.hint = "";
        state.pending = "hot";
      } else if (id === "fee") state.hint = tx("hintFee");
      else if (id === "sign") state.hint = tx("hintSign");
      else if (id === "reject") state.hint = tx("hintRejectEarly");
      else state.hint = tx("hintMarked");
      state.draw();
      return;
    }
    if (name === "reject") {
      if (id === "reject") {
        state.step = SIGN.indexOf("done");
        state.hint = "";
        state.pending = "back";
      } else if (id === "sign") state.hint = tx("hintStay");
      state.draw();
      return;
    }
    if (name === "done") return;
    if (id === signHot(name)) {
      state.step += 1;
      state.hint = "";
      state.pending = "hot";
    } else state.hint = tx("hintMarked");
    state.draw();
  }

  function signGo(state, delta) {
    var name = SIGN[state.step];
    if (delta > 0 && name === "find") {
      state.hint = tx("hintNext");
      state.pending = "next";
      state.draw();
      return;
    }
    if (delta > 0 && name === "reject") {
      state.hint = tx("hintRejectNext");
      state.pending = "next";
      state.draw();
      return;
    }
    var next = state.step + delta;
    if (next < 0 || next >= SIGN.length) return;
    state.step = next;
    state.hint = "";
    state.pending = delta > 0 ? "next" : "back";
    state.draw();
  }

  function rowButton(body, spec, hot, dangerId, sink, onTap) {
    var show = dangerId === spec[0];
    addLine(body, spec[0], tx(spec[1]), spec[2] ? tx(spec[2]) : "", hot === spec[0], show, sink, onTap);
  }

  function drawApps(body, hot, sink, onTap) {
    var row = el("div");
    row.style.cssText = "display:flex;gap:8px;margin:0 0 8px";
    function card(id, nameKey, devKey) {
      var btn = el("button", { type: "button" });
      btn.setAttribute("data-line", id);
      btn.style.cssText = "flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:10px;text-align:left";
      paintControl(btn, hot === id);
      var n = el("span", { text: tx(nameKey) });
      n.style.cssText = "font-size:14px;font-weight:650;line-height:1.3;color:#f3f4f6";
      var d = el("span", { text: tx(devKey) });
      d.style.cssText = "font-size:13px;font-weight:500;line-height:1.3;color:#a3adc2";
      btn.appendChild(n);
      btn.appendChild(d);
      btn.setAttribute("aria-label", tx(nameKey) + " " + tx(devKey));
      btn.addEventListener("click", function () { onTap(id); });
      if (hot === id) sink.hot = btn;
      row.appendChild(btn);
    }
    card("good", "wGood", "wLabs");
    card("bad", "wBad", "wFast");
    body.appendChild(row);
  }

  function drawWords(body, hot, sink, onTap) {
    var btn = el("button", { type: "button" });
    btn.setAttribute("data-line", "words");
    btn.style.cssText = "display:flex;flex-direction:column;align-items:stretch;width:100%;margin:0 0 8px;padding:10px 12px";
    paintControl(btn, hot === "words");
    var cap = el("span", { text: tx("wWords") });
    cap.style.cssText = "display:block;margin:0 0 8px;color:#a3adc2;font-size:13px;font-weight:500";
    var grid = el("span");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%";
    for (var i = 0; i < 12; i++) {
      var box = el("span");
      box.style.cssText = "display:block;height:16px;border-radius:4px;background:#050714;border:1px solid rgba(168,85,247,.4)";
      grid.appendChild(box);
    }
    btn.appendChild(cap);
    btn.appendChild(grid);
    btn.setAttribute("aria-label", tx("wWords"));
    btn.addEventListener("click", function () { onTap("words"); });
    body.appendChild(btn);
    if (hot === "words") sink.hot = btn;
  }

  function drawPaper(body, hot, sink, onTap) {
    var btn = el("button", { type: "button" });
    btn.setAttribute("data-line", "paper");
    btn.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:10px 12px";
    paintControl(btn, hot === "paper");
    var icon = svgEl("svg", { width: "46", height: "36", viewBox: "0 0 46 36", "aria-hidden": "true" });
    icon.appendChild(svgEl("rect", { x: "2", y: "3", width: "24", height: "30", rx: "2", fill: "#f3f4f6", stroke: "#a3adc2" }));
    icon.appendChild(svgEl("path", { d: "M7 11 H21 M7 17 H21 M7 23 H16", stroke: "#64708a", "stroke-width": "1.4", fill: "none" }));
    icon.appendChild(svgEl("path", { d: "M28 28 L40 6", stroke: "#c4b5fd", "stroke-width": "2.2", "stroke-linecap": "round" }));
    icon.appendChild(svgEl("path", { d: "M40 6 L43 8 L40 9 Z", fill: "#a3adc2" }));
    btn.appendChild(icon);
    var lab = el("span", { text: tx("wPaper") });
    lab.style.cssText = "font-size:14px;font-weight:650;line-height:1.3";
    btn.appendChild(lab);
    btn.setAttribute("aria-label", tx("wPaper"));
    btn.addEventListener("click", function () { onTap("paper"); });
    body.appendChild(btn);
    if (hot === "paper") sink.hot = btn;
  }

  function drawShot(body, hot, sink, onTap) {
    var btn = el("button", { type: "button" });
    btn.setAttribute("data-line", "shot");
    btn.style.cssText = "display:flex;flex-direction:column;align-items:flex-start;width:100%;margin:0 0 8px;padding:10px 12px";
    paintControl(btn, hot === "shot");
    var icon = svgEl("svg", { width: "72", height: "48", viewBox: "0 0 72 48", "aria-hidden": "true" });
    icon.appendChild(svgEl("rect", { x: "1", y: "1", width: "70", height: "46", rx: "4", fill: "#050714", stroke: "#a3adc2" }));
    icon.appendChild(svgEl("path", { d: "M8 40 L64 8 M8 8 L64 40", stroke: "#f3f4f6", "stroke-width": "2", fill: "none" }));
    btn.appendChild(icon);
    btn.appendChild(el("span", { text: tx("wShot") }));
    btn.lastChild.style.cssText = "margin-top:6px;font-size:13px;color:#a3adc2";
    btn.appendChild(dangerMark());
    btn.setAttribute("aria-label", tx("wShot") + ". " + tx("danger"));
    btn.addEventListener("click", function () { onTap("shot"); });
    body.appendChild(btn);
    if (hot === "shot") sink.hot = btn;
  }

  function drawLock(body, hot, sink, onTap) {
    var btn = el("button", { type: "button" });
    btn.setAttribute("data-line", "lock");
    btn.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:0 0 8px;padding:10px 12px";
    paintControl(btn, hot === "lock");
    var lab = el("span", { text: tx("wLock") });
    lab.style.cssText = "font-size:14px;font-weight:650";
    var side = el("span");
    side.style.cssText = "display:flex;align-items:center;gap:8px";
    var on = el("span", { text: tx("wLockOn") });
    on.style.cssText = "font-size:13px;color:#a3adc2";
    var track = el("span");
    track.style.cssText = "display:inline-block;position:relative;width:44px;height:26px;border-radius:13px;background:#a855f7";
    var knob = el("span");
    knob.style.cssText = "position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:10px;background:#f3f4f6";
    track.appendChild(knob);
    side.appendChild(on);
    side.appendChild(track);
    btn.appendChild(lab);
    btn.appendChild(side);
    btn.setAttribute("aria-label", tx("wLock") + " " + tx("wLockOn"));
    btn.addEventListener("click", function () { onTap("lock"); });
    body.appendChild(btn);
    if (hot === "lock") sink.hot = btn;
  }

  function drawCreate(body, hot, sink, onTap) {
    addLine(body, "create", tx("wCreate"), "", hot === "create", false, sink, onTap);
    var note = el("p", { text: tx("wNoImport") });
    note.style.cssText = "margin:0 0 8px;color:#a3adc2;font-size:13px;line-height:1.35";
    body.appendChild(note);
  }

  function drawChat(body, step, sink, onTap) {
    var hot = step.hot;
    var danger = step.danger || hot;
    var who = el("p", { text: tx("hWho") });
    who.style.cssText = "margin:0 0 4px;color:#a3adc2;font-size:13px";
    body.appendChild(who);
    var msg = el("button", { type: "button", text: tx("hMsg") });
    msg.setAttribute("data-line", "msg");
    msg.style.cssText = "display:block;width:100%;margin:0 0 10px;padding:10px 12px;text-align:left";
    paintControl(msg, hot === "msg");
    msg.addEventListener("click", function () { onTap("msg"); });
    body.appendChild(msg);
    if (hot === "msg") sink.hot = msg;
    addLine(body, "first", tx("hFirst"), "", hot === "first", danger === "first", sink, onTap);
    addLine(body, "verify", tx("hVerify"), "", hot === "verify", danger === "verify", sink, onTap);
    addLine(body, "link", tx("hLink"), "", hot === "link", danger === "link" || hot === "block", sink, onTap);
    var actions = el("div");
    actions.style.cssText = "display:flex;gap:8px";
    function act(id, key) {
      var btn = el("button", { type: "button", text: tx(key) });
      btn.setAttribute("data-line", id);
      btn.style.cssText = "flex:1;display:flex;align-items:center;justify-content:center;padding:0 10px";
      paintControl(btn, hot === id);
      btn.addEventListener("click", function () { onTap(id); });
      actions.appendChild(btn);
      if (hot === id) sink.hot = btn;
    }
    act("block", "hBlock");
    act("report", "hReport");
    body.appendChild(actions);
  }

  var SCENES = {
    wallet: [
      { say: "wSayPair", title: "wTitle", hot: "good", screen: "apps" },
      { say: "wSayDev", title: "wTitle", hot: "dev", rows: [["dev", "wDevL", "wLabs"], ["devBad", "wDevL", "wFast"]] },
      { say: "wSayDown", title: "wTitle", hot: "down", rows: [["down", "wDownL", "wDownGood"], ["downBad", "wDownL", "wDownBad"]] },
      { say: "wSayDate", title: "wTitle", hot: "dateBad", rows: [["date", "wWhenL", "wWhenGood"], ["dateBad", "wWhenL", "wWhenBad"]], danger: "dateBad" },
      { say: "wSaySpell", title: "wTitle", hot: "badName", rows: [["goodName", "wNameL", "wGood"], ["badName", "wNameL", "wBad"]], danger: "badName" },
      { say: "wSayCreate", title: "wTitle", hot: "create", screen: "create" },
      { say: "wSayWords", title: "wTitle", hot: "words", screen: "words" },
      { say: "wSayPaper", title: "wTitle", hot: "paper", screen: "paper" },
      { say: "wSayShot", title: "wTitle", hot: "shot", screen: "shot" },
      { say: "wSayLock", title: "wTitle", hot: "lock", screen: "lock" },
      { say: "wSayTest", title: "wTitle", hot: "test", rows: [["test", "wTestL", "wTest"], ["empty", "wEmptyL", "wEmpty"]] },
      { say: "wSaySame", title: "wTitle", hot: "same", rows: [["same", "wSameL", "wSame"]] },
      { say: "wSayDone", title: "wTitle", done: true, plain: "wPlain" }
    ],
    "first-sol": [
      { say: "sSayHave", title: "sTitle", hot: "bal", rows: [["bal", "sBalL", "sBal"]], from: "exFrom" },
      { say: "sSayWith", title: "sTitle", hot: "with", rows: [["with", "sWith", "sWithV"]], from: "exFrom" },
      { say: "sSaySrc", title: "sTitle", hot: "src", rows: [["src", "sFromL", "sAddr"], ["old", "sOldL", "sOld"]], danger: "old" },
      { say: "sSayAddr", title: "sTitle", hot: "addr", rows: [["addr", "sAddrL", "sAddr"]], from: "exFrom" },
      { say: "sSayCmp", title: "sTitle", hot: "cmp", rows: [["addr", "sAddrL", "sAddr"], ["cmp", "sMatchL", "sMatch"]], from: "exFrom" },
      { say: "sSayNet", title: "sTitle", hot: "net", rows: [["net", "sNetL", "sNet"], ["other", "sOtherL", "sOther"]], from: "exFrom" },
      { say: "sSayTest", title: "sTitle", hot: "test", rows: [["test", "sTestL", "sTest"], ["rest", "sRestL", "sRest"]], from: "exFrom" },
      { say: "sSayWait", title: "sTitle", hot: "wait", clock: true, rows: [["wait", "sStatus", "sSending"]], from: "exFrom" },
      { say: "sSayIn", title: "sTitle", hot: "inn", rows: [["inn", "sInL", "sIn"]] },
      { say: "sSayRest", title: "sTitle", hot: "rest2", rows: [["rest2", "sRest2L", "sRest2"]], from: "exFrom" },
      { say: "sSayDone", title: "sTitle", done: true, plain: "sPlain" }
    ],
    "first-trade": [
      { say: "tSayAmt", title: "tTitle", hot: "amt", rows: [["amt", "tAmtL", "tAmt"]], from: "exFrom" },
      { say: "tSayQuote", title: "tTitle", hot: "pay", rows: [["pay", "tPayL", "tPay"], ["fee", "fee", "feeSome"]], from: "exFrom" },
      { say: "tSayStale", title: "tTitle", hot: "newq", rows: [["old", "tOldL", "tOld"], ["newq", "tNewL", "tNew"]], danger: "old", from: "exFrom" },
      { say: "tSaySlip", title: "tTitle", hot: "slip", rows: [["slip", "tSlipL", "tSlip"]], from: "exFrom" },
      { say: "tSayImpact", title: "tTitle", hot: "imp", rows: [["imp", "tImpL", "tImp"]], from: "exFrom" },
      { say: "tSaySign", title: "swapTitle", hot: "send", rows: [["send", "youSend", "sendSome"], ["recv", "youReceive", "receiveSome"], ["fee2", "fee", "feeSome"]] },
      { say: "tSayWait", title: "tTitle", hot: "wait", clock: true, rows: [["wait", "tStatus", "tWait"]] },
      { say: "tSayDone", title: "tTitle", done: true, plain: "tPlain" }
    ],
    "cash-out": [
      { say: "cSaySwap", title: "cTitle", hot: "out", clock: true, rows: [["out", "cOutL", "cOut"], ["inn", "cInL", "cIn"]] },
      { say: "cSayWait", title: "cTitle", hot: "wait", clock: true, rows: [["wait", "sStatus", "tWait"]] },
      { say: "cSayAddr", title: "cTitle", hot: "dep", clock: true, rows: [["dep", "cDepL", "cDep"]], from: "exFrom" },
      { say: "cSayNet", title: "cTitle", hot: "net", clock: true, rows: [["net", "sNetL", "sNet"], ["other", "sOtherL", "sOther"]], from: "exFrom" },
      { say: "cSayTest", title: "cTitle", hot: "ctest", clock: true, rows: [["ctest", "sTestL", "sTest"], ["crest", "sRestL", "sRest"]] },
      { say: "cSayDep", title: "cTitle", hot: "see", clock: true, rows: [["see", "cSeeL", "cSee"]], from: "exFrom" },
      { say: "cSaySell", title: "cTitle", hot: "sell", clock: true, rows: [["sell", "cSellL", "cSell"]], from: "exFrom" },
      { say: "cSayBank", title: "cTitle", hot: "bank", clock: true, rows: [["bank", "cBankL", "cBank"]], from: "exFrom" },
      { say: "cSayDone", title: "cTitle", done: true, clock: true, plain: "cPlain" }
    ],
    "chat-trap": [
      { say: "hSayOpen", title: "hTitle", hot: "msg", screen: "chat" },
      { say: "hSayFirst", title: "hTitle", hot: "first", danger: "first", screen: "chat" },
      { say: "hSayVerify", title: "hTitle", hot: "verify", danger: "verify", screen: "chat" },
      { say: "hSayLink", title: "hTitle", hot: "link", danger: "link", screen: "chat" },
      { say: "hSayBlock", title: "hTitle", hot: "block", also: ["report"], block: true, screen: "chat", danger: "link" },
      { say: "hSayDone", title: "hTitle", done: true, plain: "hPlain" }
    ]
  };

  function drawStep(body, step, sink, onTap) {
    if (step.from) {
      var from = el("p", { text: tx(step.from) });
      from.style.cssText = "margin:0 0 8px;color:#a3adc2;font-size:13px;line-height:1.3";
      body.appendChild(from);
    }
    if (step.clock) addClock(body, tx("clock"));
    if (step.plain) {
      var p = el("p", { text: tx(step.plain) });
      p.style.cssText = "margin:4px 0 8px;color:#f3f4f6;font-size:14px;line-height:1.4";
      body.appendChild(p);
      return;
    }
    if (step.screen === "apps") return drawApps(body, step.hot, sink, onTap);
    if (step.screen === "create") return drawCreate(body, step.hot, sink, onTap);
    if (step.screen === "words") return drawWords(body, step.hot, sink, onTap);
    if (step.screen === "paper") return drawPaper(body, step.hot, sink, onTap);
    if (step.screen === "shot") return drawShot(body, step.hot, sink, onTap);
    if (step.screen === "lock") return drawLock(body, step.hot, sink, onTap);
    if (step.screen === "chat") return drawChat(body, step, sink, onTap);
    var rows = step.rows || [];
    for (var i = 0; i < rows.length; i++) rowButton(body, rows[i], step.hot, step.danger || "", sink, onTap);
  }

  function genericGo(state, steps, delta) {
    var step = steps[state.step];
    if (delta > 0 && step && step.block) {
      state.hint = tx("hHintBlock");
      state.pending = "next";
      state.draw();
      return;
    }
    var next = state.step + delta;
    if (next < 0 || next >= steps.length) return;
    state.step = next;
    state.hint = "";
    state.pending = delta > 0 ? "next" : "back";
    state.draw();
  }

  function genericTap(state, steps, id) {
    var step = steps[state.step];
    if (!step || step.done) return;
    var ok = id === step.hot || (step.also && step.also.indexOf(id) >= 0);
    if (ok) {
      if (state.step >= steps.length - 1) return;
      state.step += 1;
      state.hint = "";
      state.pending = "hot";
    } else state.hint = tx("hintTap");
    state.draw();
  }

  function drawGeneric(root, state, steps) {
    var step = steps[state.step];
    var sink = { hot: null };
    var frame = openPhone(tx(step.title));
    drawStep(frame.body, step, sink, function (id) { genericTap(state, steps, id); });
    closePhone(frame.phone, frame.body);
    root.appendChild(frame.phone);
    return { sink: sink, say: step.say, name: step.say, last: !!step.done };
  }

  function Z8Walk(container, sceneId) {
    if (!container || !container.appendChild) return { destroy: function () {} };
    var alive = true;
    var root = el("div", { class: "z8w" });
    root.style.cssText = "box-sizing:border-box;width:100%;max-width:400px;margin:0 auto;color:#f3f4f6;font-family:system-ui,sans-serif";
    container.appendChild(root);

    function destroy() {
      alive = false;
      if (root.parentNode) root.parentNode.removeChild(root);
    }

    function fail(message) {
      while (root.firstChild) root.removeChild(root.firstChild);
      var p = el("p", { text: message || tx("bad") });
      p.style.cssText = "margin:8px 4px;color:#a3adc2;font-size:15px;line-height:1.4";
      root.appendChild(p);
      root.setAttribute("aria-label", message || tx("bad"));
    }

    var steps = sceneId === "sign" ? null : SCENES[sceneId];
    if (sceneId !== "sign" && !steps) {
      fail(tx("notReady"));
      return { destroy: destroy };
    }

    var state = { step: 0, hint: "", pending: "", draw: draw };
    function draw() {
      if (!alive) return;
      while (root.firstChild) root.removeChild(root.firstChild);
      var view;
      if (sceneId === "sign") view = drawSign(root, state);
      else view = drawGeneric(root, state, steps);
      var live = el("div");
      live.setAttribute("aria-live", "polite");
      var sentence = el("p", { class: "z8w-say", text: tx(view.say) });
      sentence.style.cssText = "margin:14px 0 0;min-height:44px;color:#f3f4f6;font-size:16px;line-height:1.4";
      var hintEl = el("p", { class: "z8w-hint", text: state.hint });
      hintEl.style.cssText = "margin:4px 0 0;min-height:20px;color:#a3adc2;font-size:14px;line-height:1.4";
      live.appendChild(sentence);
      live.appendChild(hintEl);
      root.appendChild(live);
      var nav = el("div");
      nav.style.cssText = "display:flex;gap:8px;margin-top:12px";
      var back = el("button", { type: "button", class: "z8w-back", text: tx("back") });
      var next = el("button", { type: "button", class: "z8w-next", text: tx("next") });
      back.style.cssText = "flex:1;display:flex;align-items:center;justify-content:center;padding:0 12px";
      next.style.cssText = back.style.cssText;
      paintControl(back, false);
      paintControl(next, false);
      var count = sceneId === "sign" ? SIGN.length : steps.length;
      back.disabled = state.step <= 0;
      next.disabled = !!view.last;
      back.style.opacity = back.disabled ? "0.4" : "1";
      next.style.opacity = next.disabled ? "0.4" : "1";
      back.addEventListener("click", function () {
        if (state.step <= 0) return;
        if (sceneId === "sign") signGo(state, -1);
        else genericGo(state, steps, -1);
      });
      next.addEventListener("click", function () {
        if (view.last) return;
        if (sceneId === "sign") signGo(state, 1);
        else genericGo(state, steps, 1);
      });
      nav.appendChild(back);
      nav.appendChild(next);
      root.appendChild(nav);
      root.setAttribute("data-step", view.name);
      root.setAttribute("aria-label", tx(view.say));
      if (state.pending === "next" && !next.disabled) next.focus();
      else if (state.pending === "back" && !back.disabled) back.focus();
      else if (state.pending === "hot" && view.sink.hot) view.sink.hot.focus();
      state.pending = "";
    }

    try { draw(); } catch (err) { fail(tx("bad")); }
    return { destroy: destroy };
  }

  Z8Walk.text = TEXT;
  global.Z8Walk = Z8Walk;
})(typeof window !== "undefined" ? window : this);
