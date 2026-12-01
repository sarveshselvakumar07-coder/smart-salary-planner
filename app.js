let currentState = {
  name: "Student",
  salary: 40000,
  years: 5,
  monthlyInvest: 8000
};

// 1. LOGIN & NAVIGATION
function loginUser() {
  const name = document.getElementById("userName").value.trim() || "Investor";
  const email = document.getElementById("userEmail").value.trim();
  if (!email) {
    alert("Please enter an email or click One-Click Demo Login.");
    return;
  }
  localStorage.setItem("ssp_user", name);
  enterApp(name);
}

function demoLogin() {
  localStorage.setItem("ssp_user", "Demo User");
  enterApp("Demo User");
}

function enterApp(name) {
  currentState.name = name;
  document.getElementById("displayUser").textContent = name;
  document.getElementById("loginScreen").classList.remove("active");
  document.getElementById("navbar").classList.remove("hidden");
  showScreen("plannerScreen", document.querySelector(".nav-btn"));
  calculatePlan();
}

function logoutUser() {
  localStorage.removeItem("ssp_user");
  location.reload();
}

function showScreen(screenId, btnEl) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
  if (btnEl) {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");
  }
}

function updateYearsLabel() {
  const yrs = document.getElementById("yearsSlider").value;
  document.getElementById("yearsLabel").textContent = yrs + (yrs == 1 ? " Year" : " Years");
}

// 2. COMPOUNDING FORMULA (Monthly contribution future value)
function futureValueMonthly(monthlyAmount, annualRatePercent, years) {
  const r = (annualRatePercent / 100) / 12;
  const n = years * 12;
  return Math.round(monthlyAmount * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
}

// 3. SALARY-BASED PLANNER
function calculatePlan() {
  const salary = Number(document.getElementById("salaryInput").value) || 0;
  const years = Number(document.getElementById("yearsSlider").value) || 5;
  const investPool = Math.round(salary * 0.20); // 20% recommended beginner savings

  let fdShare, sipShare, mfShare, tierName, explanation;

  if (salary < 30000) {
    fdShare = 0.60; sipShare = 0.40; mfShare = 0.00;
    tierName = "Safety-First Tier (Salary under ₹30,000)";
    explanation = "Because your salary is in the starter range, we keep 60% of your savings in a safe Bank FD for emergencies and 40% in a small monthly SIP to start growing wealth.";
  } else if (salary <= 75000) {
    fdShare = 0.35; sipShare = 0.45; mfShare = 0.20;
    tierName = "Balanced Growth Tier (₹30,000 – ₹75,000)";
    explanation = "You have room for both safety and growth! We put 35% in FD for peace of mind, 45% in an automated Equity SIP, and 20% in a flexible Mutual Fund.";
  } else {
    fdShare = 0.20; sipShare = 0.50; mfShare = 0.30;
    tierName = "Wealth Builder Tier (Above ₹75,000)";
    explanation = "With a higher salary, you can let compounding work harder: 50% in Equity SIP, 30% in diversified Mutual Funds, and 20% in FD as a liquid safety buffer.";
  }

  const fdAmt = Math.round(investPool * fdShare);
  const sipAmt = Math.round(investPool * sipShare);
  const mfAmt = investPool - fdAmt - sipAmt;

  const totalFV =
    futureValueMonthly(fdAmt, 6.5, years) +
    futureValueMonthly(sipAmt, 12.0, years) +
    futureValueMonthly(mfAmt, 10.0, years);

  currentState = { ...currentState, salary, years, monthlyInvest: investPool };

  document.getElementById("tierBadge").textContent = tierName;
  document.getElementById("tierExplanation").textContent = explanation;
  document.getElementById("fdMonthly").textContent = "₹" + fdAmt.toLocaleString("en-IN") + " / mo";
  document.getElementById("sipMonthly").textContent = "₹" + sipAmt.toLocaleString("en-IN") + " / mo";
  document.getElementById("mfMonthly").textContent = "₹" + mfAmt.toLocaleString("en-IN") + " / mo";
  document.getElementById("totalInvestedMonthly").textContent = "₹" + investPool.toLocaleString("en-IN");
  document.getElementById("summaryYears").textContent = years;
  document.getElementById("totalFutureValue").textContent = "₹" + totalFV.toLocaleString("en-IN");

  updateComparison(investPool, years);
}

// 4. COMPARISON BARS
function updateComparison(monthly, years) {
  document.getElementById("compareAmount").textContent = "₹" + monthly.toLocaleString("en-IN") + "/mo";
  document.getElementById("compareYears").textContent = years + " Years";

  const fdTotal = futureValueMonthly(monthly, 6.5, years);
  const mfTotal = futureValueMonthly(monthly, 10.0, years);
  const sipTotal = futureValueMonthly(monthly, 12.0, years);
  const maxVal = Math.max(sipTotal, 1);

  document.getElementById("compareBars").innerHTML = `
    <div class="bar-row"><strong>Bank FD (~6.5% est.):</strong>
      <div class="bar-fill" style="width:${(fdTotal/maxVal)*100}%; background:#2563eb;">₹${fdTotal.toLocaleString("en-IN")}</div>
    </div>
    <div class="bar-row"><strong>Balanced Mutual Fund (~10% est.):</strong>
      <div class="bar-fill" style="width:${(mfTotal/maxVal)*100}%; background:#d97706;">₹${mfTotal.toLocaleString("en-IN")}</div>
    </div>
    <div class="bar-row"><strong>Equity SIP (~12% est.):</strong>
      <div class="bar-fill" style="width:100%; background:#059669;">₹${sipTotal.toLocaleString("en-IN")}</div>
    </div>
  `;
}

// 5. BEGINNER AI CHATBOT (Works offline on Pendrive + Context-Aware!)
function askQuick(question) {
  document.getElementById("chatInput").value = question;
  sendChat();
}

function sendChat() {
  const input = document.getElementById("chatInput");
  const q = input.value.trim();
  if (!q) return;

  const box = document.getElementById("chatBox");
  box.innerHTML += `<div class="user-msg">${q}</div>`;
  input.value = "";

  const reply = getMentorReply(q.toLowerCase());
  setTimeout(() => {
    box.innerHTML += `<div class="bot-msg">${reply}</div>`;
    box.scrollTop = box.scrollHeight;
  }, 250);
}

function getMentorReply(q) {
  const sal = currentState.salary.toLocaleString("en-IN");
  const inv = currentState.monthlyInvest.toLocaleString("en-IN");

  if (q.includes("sip")) {
    return `Think of <strong>SIP (Systematic Investment Plan)</strong> like an automatic monthly subscription—except instead of spending money, your bank invests a fixed amount into a Mutual Fund every month on payday. For your ₹${sal} salary, we suggest ₹${inv}/month total savings!`;
  }
  if (q.includes("safe") || q.includes("fd") || q.includes("risk")) {
    return `<strong>Fixed Deposit (FD)</strong> is much safer because a bank promises a fixed interest rate (~6.25%–7.25% p.a.). <strong>Mutual Funds</strong> invest in the market, so their value goes up and down—they can give higher returns over 5+ years, but have zero guarantee.`;
  }
  if (q.includes("salary") || q.includes("how much")) {
    return `A great beginner rule is saving <strong>20% of your salary</strong>. Based on your entered salary of <strong>₹${sal}</strong>, that comes to <strong>₹${inv} per month</strong> split between safe FD and growth SIP/MF.`;
  }
  if (q.includes("miss") || q.includes("stop") || q.includes("pause")) {
    return `No need to panic! Unlike a loan EMI, SIPs are flexible—you can pause or stop a SIP anytime without penalty (though your bank may charge a small bounce fee if your account balance is empty on the auto-debit date).`;
  }
  if (q.includes("mutual fund") || q.includes("mf")) {
    return `A <strong>Mutual Fund</strong> is like a big fruit basket: many people pool their money together, and a professional fund manager buys shares of many companies so you don't put all your eggs in one basket.`;
  }
  return `Based on your salary of <strong>₹${sal}</strong>, starting with <strong>₹${inv}/month</strong> split between safe FD and long-term SIP gives you both safety and growth. Try asking about <em>"SIP"</em>, <em>"FD vs MF risk"</em>, or <em>"missing a SIP"</em>!`;
}