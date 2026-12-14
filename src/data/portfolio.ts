export type SecurityDomain = "offensive" | "defensive" | "engineering" | "career";

export interface FlowchartNode {
  step: string;
  label: string;
  detail: string;
}

export interface PortfolioItem {
  id: string;
  seasonNumber: number;
  episodeCode: string;
  title: string;
  subtitle: string;
  domain: SecurityDomain;
  rating: string;
  matchScore: string;
  badgeText: string;
  timeframe: string;
  roleLabel?: string;
  verificationBadges?: string[];
  leaderboardRank?: string;
  synopsis: string;
  flowchart: FlowchartNode[];
  techCast: string[];
  impactOrRemediation: string[];
  links?: Array<{ label: string; url: string }>;
}

export interface SeasonCollection {
  seasonNumber: number;
  title: string;
  tagline: string;
  accent: "crimson" | "cyan" | "gold";
  items: PortfolioItem[];
}

export interface TopFiveEntry {
  rank: 1 | 2 | 3 | 4 | 5;
  itemId: string;
  highlightTag: string;
}

export interface ProfileOption {
  role: "HR / Recruiter" | "Security Lead / SOC Manager" | "Friend / Guest";
  codename: string;
  subtitle: string;
  focusSummary: string;
  accent: "gold" | "cyan" | "crimson";
  prioritizedSeasons: number[];
}

export const HERO_DATA = {
  name: "Ranjith A",
  gender: "Male",
  photoUrl: "/images/ranjith-profile.jpg",
  phone: "+91 9442936325",
  email: "ranjith.csecyber@gmail.com",
  location: "Mogappair, Chennai 600037",
  institution: "BS Abdur Rahman Crescent Institute of Science & Technology",
  headline:
    "B.Tech CSE (Cyber Security) • SOC, Cyber Threat Intelligence (CTI), GRC & Security Auditing",
  subheadline:
    "Engineering autonomous Zero-Trust DLP gateways, AI-orchestrated MDR/SOAR pipelines, and offensive-to-defensive adversary emulations.",
  badges: [
    { label: "★ 9.5/10 Portfolio Impact", tone: "gold" as const },
    { label: "98% Match", tone: "gold" as const },
    { label: "2026 Graduate (8.03 CGPA)", tone: "cyan" as const },
    { label: "4 Internships", tone: "cyan" as const },
    { label: "Immediate Joiner", tone: "crimson" as const },
  ],
  featuredItemId: "datafort-gateway-v3",
  resumePath: "/Ranjith_A_Cybersecurity_Resume.pdf",
  githubProfile: "https://github.com/RanjithCyber",
};

export const PROFILE_GATE_OPTIONS: ProfileOption[] = [
  {
    role: "HR / Recruiter",
    codename: "TALENT SCOUT",
    subtitle: "Highlights Resume, Internships & Global Certifications",
    focusSummary:
      "Fast-tracks industry internships, CEH v13 AI / CySA+ / Security+ credentials, academic CGPA, and flagship engineering impact.",
    accent: "gold",
    prioritizedSeasons: [4, 5, 1, 6, 2, 3],
  },
  {
    role: "Security Lead / SOC Manager",
    codename: "BLUE & RED OPS",
    subtitle: "Highlights Zero-Trust DLP, MDR/SOAR, Threat Intel & CTFs",
    focusSummary:
      "Prioritizes production DLP & SOAR architecture, CVE-2025-55182/66478 exploit chains, MITRE ATT&CK triage, and forensic case studies.",
    accent: "cyan",
    prioritizedSeasons: [1, 2, 3, 4, 5, 6],
  },
  {
    role: "Friend / Guest",
    codename: "ALL-ACCESS PASS",
    subtitle: "Full Cinematic Showcase Across All 6 Seasons",
    focusSummary:
      "Unlocks the complete chronological streaming library from Top 5 Flagship Builds through all 6 seasons of engineering, CTFs, and credentials.",
    accent: "crimson",
    prioritizedSeasons: [1, 2, 3, 4, 5, 6],
  },
];

export const TOP_FIVE_FLAGSHIP: TopFiveEntry[] = [
  {
    rank: 1,
    itemId: "datafort-gateway-v3",
    highlightTag: "ZERO-TRUST DLP",
  },
  {
    rank: 2,
    itemId: "aegisstream-mdr-soar",
    highlightTag: "AI MDR + SOAR",
  },
  {
    rank: 3,
    itemId: "react2shell-ec-council-ctf",
    highlightTag: "CVE RCE + PRIVESC",
  },
  {
    rank: 4,
    itemId: "securai-lab-cybershield",
    highlightTag: "AI APPSEC SUITE",
  },
  {
    rank: 5,
    itemId: "unique-mens-salon-portal",
    highlightTag: "PRODUCTION RBAC",
  },
];

export const SEASONS: SeasonCollection[] = [
  {
    seasonNumber: 1,
    title: "Season 1: Security Engineering & Production Systems",
    tagline:
      "Zero-Trust DLP gateways, autonomous AI SOC containment, AppSec suites, ML IDS, and commercial RBAC platforms.",
    accent: "cyan",
    items: [
      {
        id: "datafort-gateway-v3",
        seasonNumber: 1,
        episodeCode: "S1 · E1",
        title: "DataFort Gateway v3.0",
        subtitle:
          "Autonomous Zero-Trust Banking DLP & Forensic Steganography API Gateway",
        domain: "defensive",
        rating: "9.8",
        matchScore: "99% Match",
        badgeText: "FLAGSHIP #1",
        timeframe: "Production Build",
        synopsis:
          "Engineered an autonomous Zero-Trust banking Data Loss Prevention (DLP) reverse-proxy API gateway built with FastAPI. Inspects outbound payloads in real time using RBI PAN regex heuristics and Aadhaar Verhoeff checksum validation, enforces strict RBAC and instant JWT/session token revocation, writes tamper-evident HMAC-SHA256 audit logs, and embeds Zero-Width Unicode forensic watermarks into sensitive responses to trace insider data exfiltration back to the exact actor.",
        flowchart: [
          {
            step: "01",
            label: "Zero-Trust Ingress & Token Gate",
            detail:
              "Validates RBAC scope, checks live token revocation store, and rejects stale/elevated sessions prior to upstream forwarding.",
          },
          {
            step: "02",
            label: "RBI PAN & Aadhaar Verhoeff DLP Engine",
            detail:
              "Scans JSON/text egress streams with Verhoeff mod-10 checksum verification to eliminate false positives while redacting PII.",
          },
          {
            step: "03",
            label: "Zero-Width Unicode Steganography",
            detail:
              "Injects invisible actor-bound bitstreams into authorized sensitive payloads for leak-source attribution.",
          },
          {
            step: "04",
            label: "HMAC-Chained Forensic Audit Log",
            detail:
              "Signs every allow/block/redact verdict with HMAC integrity keys for non-repudiable compliance evidence.",
          },
        ],
        techCast: [
          "Python",
          "FastAPI",
          "Verhoeff Checksum",
          "Zero-Width Steganography",
          "HMAC-SHA256",
          "RBAC",
          "Token Revocation",
        ],
        impactOrRemediation: [
          "Eliminated false-positive Aadhaar masking via mathematical Verhoeff checksum validation.",
          "Enabled sub-millisecond insider leak attribution via invisible Unicode steganographic watermarking.",
          "Hardened financial API boundaries with tamper-evident HMAC audit trails and instant token revocation.",
        ],
        links: [
          {
            label: "View Source on GitHub",
            url: "https://github.com/RanjithCyber/datafort-gateway",
          },
        ],
      },
      {
        id: "aegisstream-mdr-soar",
        seasonNumber: 1,
        episodeCode: "S1 · E2",
        title: "AegisStream (MDR + SOAR)",
        subtitle: "Autonomous Threat Defense at Line Speed",
        domain: "defensive",
        rating: "9.7",
        matchScore: "99% Match",
        badgeText: "FLAGSHIP #2",
        timeframe: "Autonomous SOC",
        synopsis:
          "Architected a real-time Managed Detection & Response (MDR) and SOAR pipeline powered by Redpanda/Kafka streaming inside Docker. Streams endpoint and network telemetry into an AI triage worker backed by Google Gemini 2.5 Flash, automatically classifying threats against MITRE ATT&CK tactics and executing active Windows Defender Firewall containment rules via netsh when high-confidence C2 or brute-force indicators emerge.",
        flowchart: [
          {
            step: "01",
            label: "Redpanda / Kafka Event Ingestion",
            detail:
              "Dockerized Kafka-compatible broker buffers high-throughput host/network telemetry topics with low-latency partitions.",
          },
          {
            step: "02",
            label: "Gemini 2.5 Flash AI SOC Triage",
            detail:
              "Correlates anomaly bursts, extracts IOCs, and maps adversary behavior to MITRE ATT&CK technique IDs.",
          },
          {
            step: "03",
            label: "Automated SOAR Policy Decision",
            detail:
              "Evaluates severity score & confidence threshold before triggering automated host isolation.",
          },
          {
            step: "04",
            label: "Active Windows Firewall Containment",
            detail:
              "Executes parameterized netsh advfirewall block actions and emits structured analyst incident briefings.",
          },
        ],
        techCast: [
          "Redpanda / Kafka",
          "Docker",
          "Google Gemini 2.5 Flash",
          "MITRE ATT&CK",
          "Windows netsh",
          "Python",
          "SOAR",
        ],
        impactOrRemediation: [
          "Reduced Mean Time to Contain (MTTC) simulated malicious IPs from minutes to seconds via automated SOAR playbooks.",
          "Standardized SOC alert enrichment with structured MITRE ATT&CK tactic/technique mapping.",
        ],
      },
      {
        id: "securai-lab",
        seasonNumber: 1,
        episodeCode: "S1 · E3",
        title: "SecurAI-Lab",
        subtitle:
          "13-Day Offensive/Defensive Bridge Platform with AST Scanner & AI Remediation",
        domain: "engineering",
        rating: "9.4",
        matchScore: "97% Match",
        badgeText: "13-DAY BUILD",
        timeframe: "13-Day Sprint",
        synopsis:
          "Built a full-stack offensive-to-defensive AppSec bridge platform over an intensive 13-day engineering sprint. Combines a Python AST static rule scanner to detect insecure sinks (SQLi, command injection, hardcoded secrets) with LLM-guided remediation patches and an RBAC security posture dashboard.",
        flowchart: [
          {
            step: "01",
            label: "AST Static Code Parsing",
            detail:
              "Walks Python syntax trees to locate dangerous sinks, tainted inputs, and secret patterns without regex guesswork.",
          },
          {
            step: "02",
            label: "Severity & CWE Classification",
            detail:
              "Ranks findings by exploitability and maps vulnerable patterns to actionable CWE categories.",
          },
          {
            step: "03",
            label: "AI Remediation Synthesis",
            detail:
              "Generates context-aware secure code diffs via LLM APIs while preserving original business logic.",
          },
          {
            step: "04",
            label: "RBAC Posture Dashboard",
            detail:
              "Tracks remediation velocity and vulnerability burndown across teams using Flask, SQLite, and Chart.js.",
          },
        ],
        techCast: [
          "Python AST",
          "Flask",
          "SQLite",
          "Chart.js",
          "LLM APIs",
          "RBAC",
        ],
        impactOrRemediation: [
          "Bridged SAST detection directly with developer-ready remediation patches in one unified workflow.",
          "Delivered end-to-end AST scanning, triage, and RBAC reporting within a 13-day rapid delivery cycle.",
        ],
      },
      {
        id: "securai-lab-cybershield",
        seasonNumber: 1,
        episodeCode: "S1 · E4",
        title: "CyberShield Suite (Scanner, Vault & Phishing Chatbot)",
        subtitle:
          "Port/TLS/Header Auditing, Encrypted Password Entropy Vault & Conversational Phishing Triage",
        domain: "engineering",
        rating: "9.4",
        matchScore: "97% Match",
        badgeText: "FLAGSHIP #4",
        timeframe: "Security Suite",
        synopsis:
          "Integrated multi-module defensive suite combining an automated web & network auditor (open port enumeration, TLS cipher/certificate checks, HTTP security header grading), a zero-knowledge-style encrypted Password Entropy Vault, and an AI-powered Phishing Detection Tool + interactive SOC Chatbot for suspicious URL and email header triage.",
        flowchart: [
          {
            step: "01",
            label: "Target Recon & Header Grader",
            detail:
              "Audits CSP, HSTS, X-Frame-Options, TLS versions, and exposed TCP service ports.",
          },
          {
            step: "02",
            label: "Entropy & Vault Encryption",
            detail:
              "Scores credential entropy against brute-force thresholds and stores secrets in encrypted SQLite records.",
          },
          {
            step: "03",
            label: "Phishing Feature Extraction",
            detail:
              "Analyzes lookalike domains, homoglyphs, redirect chains, and urgency lures.",
          },
          {
            step: "04",
            label: "Conversational Triage Chatbot",
            detail:
              "Explains risk indicators in plain language to help end users and junior analysts avoid social engineering.",
          },
        ],
        techCast: [
          "Python",
          "Flask",
          "SQLite",
          "Chart.js",
          "LLM APIs",
          "TLS/Header Audit",
          "Cryptography",
        ],
        impactOrRemediation: [
          "Consolidated posture auditing, credential hygiene, and phishing education into one accessible web platform.",
          "Highlighted missing HSTS/CSP headers and weak TLS configurations with concrete remediation snippets.",
        ],
      },
      {
        id: "ai-network-ids",
        seasonNumber: 1,
        episodeCode: "S1 · E5",
        title: "AI-Based Network Intrusion Detection System (IDS)",
        subtitle: "NSL-KDD ML Anomaly Detection • Flask API & Next.js Dashboard",
        domain: "defensive",
        rating: "9.1",
        matchScore: "95% Match",
        badgeText: "ML IDS",
        timeframe: "Research & Build",
        synopsis:
          "Built a machine learning Intrusion Detection System (IDS) trained on the NSL-KDD dataset to classify real-time network traffic. Captures DoS and probe attacks via a Flask API backend integrated with a cloud-deployed Next.js visualization dashboard.",
        flowchart: [
          {
            step: "01",
            label: "NSL-KDD Flow Feature Normalization",
            detail:
              "Scales packet duration, protocol flags, byte counts, and connection error rates.",
          },
          {
            step: "02",
            label: "ML Anomaly Classification (Flask API)",
            detail:
              "Evaluates incoming traffic vectors against trained supervised intrusion models.",
          },
          {
            step: "03",
            label: "Next.js Telemetry Dashboard",
            detail:
              "Displays DoS/Probe attack category probabilities and anomalous traffic spikes in real time.",
          },
        ],
        techCast: ["Python", "NSL-KDD", "Scikit-Learn", "Flask API", "Next.js"],
        impactOrRemediation: [
          "Automated real-time classification of DoS and probe anomalies beyond static signature rules.",
        ],
      },
      {
        id: "mlsd-capstone-icseais",
        seasonNumber: 1,
        episodeCode: "S1 · E6",
        title: "Multi-Layer Security Dashboard (MLSD) — Capstone & ICSEAIS 2026",
        subtitle:
          "Real-Time Auth Risk Scoring, Brute-Force Honeypot Rerouting & 92% Detection Accuracy",
        domain: "defensive",
        rating: "9.4",
        matchScore: "97% Match",
        badgeText: "ICSEAIS 2026 PAPER",
        timeframe: "Final Year Capstone",
        synopsis:
          "Final Year Capstone Project (supervised by Mr. R Ram Deepak) and published paper presented at the International Conference on Sustainable Engineering and AI Solutions (ICSEAIS 2026). Engineered an authentication defense framework that computes real-time risk scores, reroutes brute-force attackers to an isolated honeypot, and delivers centralized dynamic threat analytics and attacker telemetry logging with 92% detection accuracy.",
        flowchart: [
          {
            step: "01",
            label: "Real-Time Auth Risk Scoring",
            detail:
              "Scores credential velocity, anomalous session fingerprints, and failed login bursts.",
          },
          {
            step: "02",
            label: "Isolated Honeypot Rerouting",
            detail:
              "Transparently shunts brute-force actors into a deceptive honeypot environment without tipping them off.",
          },
          {
            step: "03",
            label: "Centralized Admin Telemetry (92% Accuracy)",
            detail:
              "Streams attacker payloads and dynamic threat analytics to the admin dashboard.",
          },
        ],
        techCast: [
          "Authentication Defense",
          "Honeypot Rerouting",
          "Risk Scoring",
          "Attacker Telemetry",
          "ICSEAIS 2026",
        ],
        impactOrRemediation: [
          "Achieved 92% detection accuracy and presented findings at ICSEAIS 2026.",
        ],
      },
      {
        id: "crypto-trading-bot",
        seasonNumber: 1,
        episodeCode: "S1 · E7",
        title: "Autonomous Quantitative Crypto Trading Bot",
        subtitle: "CoinDCX REST API, EMA 10/200 Crossovers & 2.0:1 R:R Risk Engine",
        domain: "engineering",
        rating: "9.0",
        matchScore: "93% Match",
        badgeText: "ALGO FINTECH",
        timeframe: "Live Automation",
        synopsis:
          "Built an automated quantitative trading system integrating with the CoinDCX REST API using HMAC-authenticated requests. Executes disciplined EMA 10/200 crossover strategies locked to a strict 2.0:1 Reward-to-Risk ratio, streams live trade execution alerts to Telegram, and renders equity/indicator charts via Chart.js.",
        flowchart: [
          {
            step: "01",
            label: "Signed CoinDCX Market Polling",
            detail:
              "Fetches OHLCV candles and account balances over HMAC-SHA256 authenticated REST endpoints.",
          },
          {
            step: "02",
            label: "EMA 10 / 200 Crossover Engine",
            detail:
              "Evaluates trend momentum crossovers while filtering sideways chop.",
          },
          {
            step: "03",
            label: "2.0:1 R:R Position Guard",
            detail:
              "Computes stop-loss and take-profit levels programmatically before order placement.",
          },
          {
            step: "04",
            label: "Telegram & Chart.js Telemetry",
            detail:
              "Pushes real-time fill/exit notifications to Telegram and plots PnL telemetry.",
          },
        ],
        techCast: [
          "Python",
          "CoinDCX REST API",
          "HMAC Auth",
          "EMA 10/200",
          "Telegram Bot API",
          "Chart.js",
        ],
        impactOrRemediation: [
          "Enforced deterministic risk caps (2.0:1 R:R) and HMAC-signed API security with zero manual emotional overrides.",
        ],
      },
      {
        id: "unique-mens-salon-portal",
        seasonNumber: 1,
        episodeCode: "S1 · E8",
        title: "Unique Men's Salon — Commercial RBAC Booking Platform",
        subtitle:
          "4-Chair Live Scheduling, 4-Digit PIN RBAC, PWA & CSV/PDF/WhatsApp Reporting",
        domain: "engineering",
        rating: "9.5",
        matchScore: "96% Match",
        badgeText: "FLAGSHIP #5",
        timeframe: "Commercial Prod",
        synopsis:
          "Delivered a production 4-chair customer booking and staff operations platform featuring strict 4-digit PIN Role-Based Access Control separating the Owner Desk from Barber 1–4 Desks. Automates monthly slot release windows, supports installable Progressive Web App (PWA) mobile usage, and generates instant CSV/PDF salary & attendance exports plus WhatsApp confirmation workflows.",
        flowchart: [
          {
            step: "01",
            label: "Customer 4-Chair Slot Engine",
            detail:
              "Prevents double-bookings across 4 concurrent barber chairs with automated monthly slot release windows.",
          },
          {
            step: "02",
            label: "4-Digit PIN RBAC Boundary",
            detail:
              "Isolates Owner Desk (revenue, salary, attendance, global overrides) from individual Barber 1–4 Desks.",
          },
          {
            step: "03",
            label: "PWA Offline-Ready Shell",
            detail:
              "Enables one-tap home-screen installation and fast mobile check-ins at the shop floor.",
          },
          {
            step: "04",
            label: "CSV / PDF / WhatsApp Exports",
            detail:
              "Compiles automated daily attendance, chair utilization, and salary ledger exports.",
          },
        ],
        techCast: [
          "Web App / PWA",
          "4-Digit PIN RBAC",
          "Slot Window Automation",
          "CSV / PDF Export",
          "WhatsApp Integration",
        ],
        impactOrRemediation: [
          "Eliminated manual paper scheduling conflicts across 4 chairs and digitized payroll/attendance tracking.",
          "Enforced strict privilege separation between owner financials and individual barber schedules.",
        ],
      },
      {
        id: "autonomous-marketing-budget-agent",
        seasonNumber: 1,
        episodeCode: "S1 · E9",
        title: "Autonomous Marketing Budget Allocation Agent",
        subtitle:
          "HackerRank Orchestrate AI Challenge | 500/500 Benchmark Verified + Live AI Judge Defense",
        roleLabel: "AI Systems Architect & Developer",
        domain: "engineering",
        rating: "9.7",
        matchScore: "99% Match",
        badgeText: "HACKERRANK AI",
        timeframe: "Are the Campaigns Working?",
        leaderboardRank: "Rank: Pending Publish",
        verificationBadges: [
          "500/500 Benchmark Verified",
          "Live AI Technical Defense",
        ],
        synopsis:
          "Built a fault-tolerant, hybrid deterministic-and-LLM agent using Python, SQLite, and gemini-2.5-flash to optimize multi-channel marketing spend across 500 real-world campaign scenarios—enforcing strict temporal (as_of) data cutoffs, secondary safety guardrails, and auditable decision rationales.",
        flowchart: [
          {
            step: "01",
            label: "Temporal SQLite Context (as_of Cutoff)",
            detail:
              "Enforces strict SQLite temporal (as_of) filtering across historical campaign dossiers to prevent future data leakage.",
          },
          {
            step: "02",
            label: "Gemini 2.5 Flash Multi-Candidate Ranking",
            detail:
              "Evaluates structured historical performance dossiers in gemini-2.5-flash to synthesize channel budget splits and grounded rationales.",
          },
          {
            step: "03",
            label: "Deterministic Python Guardrail Engine",
            detail:
              "Validates output schemas, budget totals ($0.05 rounding tolerance), and secondary safety limits including 8% cancellation threshold enforcement (case_446 root-cause fix).",
          },
          {
            step: "04",
            label: "Resumable CSV Batching & Live Defense",
            detail:
              "Executes 500 sequential evaluations with CSV checkpoints, API 429 rate-limit pacing, retry loops, and live AI technical interview defense.",
          },
        ],
        techCast: [
          "Python",
          "Gemini 2.5 Flash",
          "SQLite",
          "Agentic Orchestration",
          "Guardrail Validation",
          "Resumable Batching",
        ],
        impactOrRemediation: [
          "Hybrid Deterministic + LLM Architecture: Enforced strict SQLite temporal (as_of) filtering and schema/budget validation ($0.05 rounding tolerance) in Python, while passing structured historical performance dossiers to gemini-2.5-flash for multi-candidate ranking, budget splits, and grounded rationales.",
          "Fault-Tolerant Batch Execution: Engineered resumable CSV checkpointing, request pacing to prevent API 429 rate limits, and automated guardrail-breach retry loops across 500 sequential cases.",
          "Root-Cause Debugging & Live Defense: Diagnosed and resolved an edge-case guardrail breach (case_446, exceeding an 8% cancellation threshold), achieved 500/500 validated evaluations, and defended system trade-offs and production risk controls in a live AI technical interview.",
        ],
      },
    ],
  },
  {
    seasonNumber: 2,
    title: "Season 2: Offensive Security & CTF Write-Ups",
    tagline:
      "Full exploit chains from Next.js RSC deserialization RCE and SUID PrivEsc to binary reversing and Burp Suite web exploitation.",
    accent: "crimson",
    items: [
      {
        id: "react2shell-ec-council-ctf",
        seasonNumber: 2,
        episodeCode: "S2 · E1",
        title: "EC-Council Hackerseverse — React2Shell CTF",
        subtitle:
          "Next.js 16.0.6 CVE-2025-55182 & CVE-2025-66478 RSC RCE + sudo npm Root PrivEsc",
        domain: "offensive",
        rating: "9.9",
        matchScore: "99% Match",
        badgeText: "FLAGSHIP #3 · 1 CPE",
        timeframe: "Sep 27, 2026",
        synopsis:
          "Completed full Web Application Security Assessment for EC-Council Hackerseverse React2Shell CTF (awarded 1 CPE Credit on Sep 27, 2026). Fingerprinted Next.js 16.0.6 via Wappalyzer, exploited React Server Components (RSC) Flight payload deserialization vulnerabilities (CVE-2025-55182 & CVE-2025-66478) using prototype-chain traversal to achieve RCE as uid=1001(nodejs_user), and escalated to root via misconfigured sudoers entry (NOPASSWD: /usr/bin/npm).",
        flowchart: [
          {
            step: "01",
            label: "Recon & Stack Fingerprinting",
            detail:
              "Wappalyzer & HTTP response analysis identified Next.js 16.0.6 serving React Server Components (RSC) Flight endpoints.",
          },
          {
            step: "02",
            label: "CVE-2025-55182 / 66478 RSC Deserialization",
            detail:
              "Crafted prototype-chain traversal payload inside Flight action stream to hijack server-side execution.",
          },
          {
            step: "03",
            label: "Initial Foothold (nodejs_user)",
            detail:
              "Confirmed remote command execution returning uid=1001(nodejs_user) and enumerated local privilege boundaries.",
          },
          {
            step: "04",
            label: "sudo /usr/bin/npm Root PrivEsc",
            detail:
              "Identified NOPASSWD /usr/bin/npm in sudo -l and executed preinstall lifecycle hook payload to spawn a root shell.",
          },
        ],
        techCast: [
          "Next.js 16.0.6",
          "CVE-2025-55182",
          "CVE-2025-66478",
          "RSC Flight Deserialization",
          "Prototype Traversal",
          "sudo npm PrivEsc",
          "Wappalyzer",
        ],
        impactOrRemediation: [
          "Patch Next.js & React Server Components immediately to patched upstream releases addressing CVE-2025-55182 / CVE-2025-66478.",
          "Remove NOPASSWD sudo permissions for package managers (/usr/bin/npm) and enforce least-privilege container runtime users.",
          "Earned 1 EC-Council CPE Credit (Sep 27, 2026).",
        ],
      },
      {
        id: "hackershell-ctf",
        seasonNumber: 2,
        episodeCode: "S2 · E2",
        title: "Hackershell CTF (10/10 Challenges Solved)",
        subtitle:
          "Broken Access Control, JWT alg:none, robots.txt Enumeration & X-Debug-Hint IDOR",
        domain: "offensive",
        rating: "9.5",
        matchScore: "97% Match",
        badgeText: "10/10 SOLVED",
        timeframe: "100% Clear",
        synopsis:
          "Swept all 10/10 web and API security challenges in Hackershell CTF. Chained reconnaissance clues in robots.txt with JWT signature bypass (alg: none), Broken Access Control (BAC) vertical escalation, and response header forensics revealing hidden X-Debug-Hint IDOR parameters.",
        flowchart: [
          {
            step: "01",
            label: "robots.txt & Header Recon",
            detail:
              "Discovered disallowed admin paths and leaked X-Debug-Hint HTTP response headers pointing to internal object IDs.",
          },
          {
            step: "02",
            label: "JWT alg:none Forgery",
            detail:
              "Stripped cryptographic signature and modified token header alg to 'none' to assume privileged claims.",
          },
          {
            step: "03",
            label: "IDOR & Broken Access Control",
            detail:
              "Enumerated horizontal/vertical object references to extract protected flags across all 10 challenge stages.",
          },
        ],
        techCast: [
          "JWT alg:none",
          "IDOR",
          "Broken Access Control",
          "HTTP Header Forensics",
          "robots.txt",
        ],
        impactOrRemediation: [
          "Enforce strict JWT algorithm allowlists server-side (reject alg: none) and strip debug headers in production.",
          "Bind every object lookup to server-side ownership & role authorization checks.",
        ],
      },
      {
        id: "pwn-college-program-misuse",
        seasonNumber: 2,
        episodeCode: "S2 · E3",
        title: "pwn.college — Program Misuse (51/51 Solved)",
        subtitle: "Rank #28 • SUID/SGID Privilege Escalation Across 51 Linux Binaries",
        domain: "offensive",
        rating: "9.6",
        matchScore: "98% Match",
        badgeText: "RANK #28 · 51/51",
        timeframe: "51/51 Challenges",
        synopsis:
          "Achieved Rank #28 globally in pwn.college's Program Misuse module by solving all 51/51 SUID/SGID privilege escalation challenges. Exploited GTFOBins-style execution primitives, file-read/write capabilities, and arbitrary code hooks across find, vim, bash, python, wget, ssh, and 45+ additional UNIX utilities.",
        flowchart: [
          {
            step: "01",
            label: "SUID / SGID Binary Audit",
            detail:
              "Enumerated elevated file permissions and analyzed binary argument-handling semantics.",
          },
          {
            step: "02",
            label: "Privilege Boundary Escape",
            detail:
              "Abused interactive shells (-exec in find, :! in vim, -p in bash), Python imports, and ssh ProxyCommand.",
          },
          {
            step: "03",
            label: "Flag Retrieval & Hardening",
            detail:
              "Verified arbitrary file read / EUID=0 escalation across all 51 binaries without dropping privileges.",
          },
        ],
        techCast: [
          "Linux SUID/SGID",
          "find",
          "vim",
          "bash -p",
          "python",
          "wget",
          "ssh",
          "GTFOBins",
        ],
        impactOrRemediation: [
          "Audit SUID/SGID bits routinely and replace broad setuid binaries with tightly scoped POSIX file capabilities.",
        ],
      },
      {
        id: "pwn-college-talking-web",
        seasonNumber: 2,
        episodeCode: "S2 · E4",
        title: "pwn.college — Talking Web (36/36 Solved)",
        subtitle:
          "Rank #62 • Raw HTTP, Headers, Redirects, Cookies, SSRF & Web Automation",
        domain: "offensive",
        rating: "9.4",
        matchScore: "96% Match",
        badgeText: "RANK #62 · 36/36",
        timeframe: "36/36 Challenges",
        synopsis:
          "Solved all 36/36 Talking Web challenges achieving Rank #62. Constructed raw HTTP/1.1 requests over sockets, curl, and Python scripts to manipulate Host/Referer headers, multi-hop redirects, stateful cookie jars, Server-Side Request Forgery (SSRF) callbacks, and automated form/API workflows.",
        flowchart: [
          {
            step: "01",
            label: "Raw Socket & HTTP Craft",
            detail:
              "Built protocol-compliant HTTP requests manually via netcat/Python sockets to bypass client-side abstractions.",
          },
          {
            step: "02",
            label: "Header, Cookie & Redirect Chaining",
            detail:
              "Maintained stateful session cookies and forged custom Host/User-Agent/Content-Type headers.",
          },
          {
            step: "03",
            label: "SSRF & Scripted Automation",
            detail:
              "Automated multi-step challenge state machines and internal-loopback SSRF retrieval in Python.",
          },
        ],
        techCast: ["Raw HTTP/1.1", "curl", "Python Requests", "SSRF", "Cookies/Headers"],
        impactOrRemediation: [
          "Validate URL schemes and block internal loopback/link-local IP ranges before server-side fetch calls.",
        ],
      },
      {
        id: "pwn-college-data-and-dojo",
        seasonNumber: 2,
        episodeCode: "S2 · E5",
        title: "pwn.college — 384 Dojo Milestones & Dealing with Data",
        subtitle:
          "19/19 Byte-Level XOR + 384 Practical Dojo Challenges (Linux Luminarium 128, Computing 101 130, Playing With Programs 116) & Campus CTF 3rd Prize",
        domain: "offensive",
        rating: "9.3",
        matchScore: "95% Match",
        badgeText: "384 MILESTONES · 3RD PRIZE",
        timeframe: "384+ Dojo Labs",
        synopsis:
          "Completed 19/19 byte-level data manipulation challenges (endianness swapping, multi-layer Base64/hex decoding, bitwise XOR decryption) alongside 384 hands-on defensive & offensive hacking milestones across pwn.college Dojos (Start Here: 10, Linux Luminarium: 128, Computing 101: 130, Playing With Programs: 116) and won 3rd Prize in the campus-wide Capture The Flag tournament.",
        flowchart: [
          {
            step: "01",
            label: "384 Practical Dojo Milestones",
            detail:
              "Start Here (10), Linux Luminarium (128), Computing 101 (130), and Playing With Programs (116).",
          },
          {
            step: "02",
            label: "Byte Framing & XOR Cryptanalysis",
            detail:
              "Decoded packed little/big-endian binary structs and reversed single/multi-byte XOR obfuscation.",
          },
          {
            step: "03",
            label: "Campus CTF 3rd Prize",
            detail:
              "Placed 3rd in the campus-wide Capture The Flag competition under timed pressure.",
          },
        ],
        techCast: ["Linux CLI", "384 Dojo Labs", "XOR Decryption", "Campus CTF 3rd Prize"],
        impactOrRemediation: [
          "Built fluent low-level binary & shell muscle memory essential for malware triage and exploit development.",
        ],
      },
      {
        id: "razzify-ctf-collection",
        seasonNumber: 2,
        episodeCode: "S2 · E6",
        title: "Razzify.in CTF Collection (6 Challenges)",
        subtitle:
          "Digital Scavenger, Phantom Memory Heist, Haunted Pumpkin, Marshal Code, Brute Force & IDOR",
        domain: "offensive",
        rating: "9.4",
        matchScore: "96% Match",
        badgeText: "6/6 SOLVED",
        timeframe: "Forensics + Web + RE",
        synopsis:
          "Solved 6 multi-discipline challenges on Razzify.in: The Digital Scavenger (OSINT/artifact hunting), Phantom Memory Heist (/proc memory dump extraction & XOR key recovery), Haunted Pumpkin Server (nested Base64 peeling), Marshal Code (.pyc Python bytecode disassembly & reverse engineering), Brute Force Login Dictionary Attack (Burp Suite Intruder), and Broken IDOR.",
        flowchart: [
          {
            step: "01",
            label: "Memory & Bytecode Forensics",
            detail:
              "Dumped /proc/<pid>/mem regions to extract XOR keys (Phantom Memory Heist) and disassembled .pyc marshal objects (Marshal Code).",
          },
          {
            step: "02",
            label: "Multi-Layer Encoding Peel",
            detail:
              "Automated iterative Base64 decoding on Haunted Pumpkin Server & artifact correlation in The Digital Scavenger.",
          },
          {
            step: "03",
            label: "Burp Intruder & IDOR Exploitation",
            detail:
              "Executed dictionary attack via Burp Intruder on unprotected login endpoint and exploited Broken IDOR access control.",
          },
        ],
        techCast: [
          "/proc Memory Dump",
          "XOR Recovery",
          ".pyc Marshal RE",
          "Burp Intruder",
          "Base64",
          "IDOR",
        ],
        impactOrRemediation: [
          "Apply rate limiting and account lockout against credential stuffing/Intruder attacks.",
          "Never store plaintext/reversible secrets in process memory or rely on .pyc compilation for secrecy.",
        ],
      },
      {
        id: "owasp-juice-shop-parrot",
        seasonNumber: 2,
        episodeCode: "S2 · E7",
        title: "OWASP Juice Shop & Authorized Parrot OS Recon",
        subtitle:
          "Docker Lab XSS, SQLi, Auth Bypass, Burp Suite Interception & DNS/WHOIS/SSL Assessment",
        domain: "offensive",
        rating: "9.1",
        matchScore: "95% Match",
        badgeText: "APPSEC LAB",
        timeframe: "Hands-On Lab",
        synopsis:
          "Conducted authorized full-scope web vulnerability assessments against a containerized OWASP Juice Shop instance from Parrot Security OS. Exploited DOM/reflected XSS, SQL injection authentication bypasses, intercepted and tampered API payloads in Burp Suite, and performed structured passive/active DNS, WHOIS, and SSL/TLS cipher assessments.",
        flowchart: [
          {
            step: "01",
            label: "Parrot OS Passive/Active Recon",
            detail:
              "Enumerated DNS records, WHOIS ownership, subdomains, and TLS certificate chains.",
          },
          {
            step: "02",
            label: "Burp Suite Proxy Interception",
            detail:
              "Captured client-server JSON traffic to identify unvalidated parameters and hidden admin routes.",
          },
          {
            step: "03",
            label: "SQLi & XSS Verification",
            detail:
              "Demonstrated SQLi login bypass and XSS payload execution with documented CVSS risk ratings.",
          },
        ],
        techCast: [
          "OWASP Juice Shop",
          "Parrot OS",
          "Docker",
          "Burp Suite",
          "SQLi",
          "XSS",
          "DNS/WHOIS/SSL",
        ],
        impactOrRemediation: [
          "Parameterized SQL queries and context-aware output encoding + strict CSP eliminate SQLi and XSS vectors.",
        ],
      },
    ],
  },
  {
    seasonNumber: 3,
    title: "Season 3: Threat Intelligence & Forensics Case Studies",
    tagline:
      "Distributed deletion forensics, live DNS phishing attribution, and runtime API traffic inspection.",
    accent: "cyan",
    items: [
      {
        id: "ghost-data-gdpr-forensics",
        seasonNumber: 3,
        episodeCode: "S3 · E1",
        title: "Ghost Data & GDPR/DPDP Account Deletion Forensics",
        subtitle:
          "Eliminating Zombie Records Across Microservices, SQL Replicas & Redis Caches via 2-Phase Orchestration",
        domain: "defensive",
        rating: "9.5",
        matchScore: "97% Match",
        badgeText: "GRC + FORENSICS",
        timeframe: "Case Study",
        synopsis:
          "Investigated 'Ghost Data' persistence where deleted user PII resurfaces across distributed microservices due to read-replica lag, stale Redis caches, and asynchronous retry queues. Designed a 2-Phase Deletion Orchestration architecture combining tombstone locks, cache-invalidation barriers, and cryptographic erasure verification to satisfy GDPR Right-to-Erasure and India DPDP compliance.",
        flowchart: [
          {
            step: "01",
            label: "Zombie Record Discovery",
            detail:
              "Traced PII resurrection back to eventual-consistency SQL replicas and unpurged Redis key namespaces.",
          },
          {
            step: "02",
            label: "Phase 1: Distributed Tombstone & Lock",
            detail:
              "Marks identity tombstone globally, revokes active sessions, and halts in-flight async event consumers.",
          },
          {
            step: "03",
            label: "Phase 2: Fan-Out Purge & Verification",
            detail:
              "Executes synchronized SQL delete, Redis key purge, and audit-log hash proof of zero remaining PII.",
          },
        ],
        techCast: [
          "GDPR / DPDP Act",
          "2-Phase Orchestration",
          "SQL Replicas",
          "Redis Cache Purge",
          "Microservices",
        ],
        impactOrRemediation: [
          "Prevented regulatory non-compliance caused by cached zombie PII re-hydrating deleted user accounts.",
        ],
      },
      {
        id: "phishing-header-kali-dns",
        seasonNumber: 3,
        episodeCode: "S3 · E2",
        title: "Phishing Email Header & Live Kali DNS Triage",
        subtitle:
          "dig MX/A/TXT Investigation Exposing bolt-jooob.odoo.com Spoofing & Shared SaaS SPF Relay Flaws",
        domain: "defensive",
        rating: "9.6",
        matchScore: "98% Match",
        badgeText: "CTI + DFIR",
        timeframe: "Live Investigation",
        synopsis:
          "Performed end-to-end Cyber Threat Intelligence (CTI) and email header forensics on a live job-scam phishing campaign. Used Kali Linux DNS utilities (dig MX/A/TXT) alongside Received-chain, SPF, DKIM, and DMARC header inspection to unmask bolt-jooob.odoo.com brand spoofing and highlight how shared multi-tenant SaaS SPF includes allow attackers to pass basic SPF alignment checks.",
        flowchart: [
          {
            step: "01",
            label: "MIME & Received Header Trace",
            detail:
              "Extracted originating Return-Path, Authentication-Results, and Reply-To divergence from raw .eml headers.",
          },
          {
            step: "02",
            label: "Kali Linux dig MX / A / TXT Audit",
            detail:
              "Queried authoritative DNS TXT/SPF and MX records for bolt-jooob.odoo.com infrastructure.",
          },
          {
            step: "03",
            label: "Shared SaaS SPF Relay Analysis",
            detail:
              "Proved how permissive multi-tenant SaaS SPF ranges let fraudulent tenants bypass naive SPF-only filters.",
          },
        ],
        techCast: [
          "Kali Linux",
          "dig MX/A/TXT",
          "SPF / DKIM / DMARC",
          "Email Forensics",
          "CTI",
        ],
        impactOrRemediation: [
          "Recommended strict DMARC (p=reject) with custom DKIM selector alignment rather than relying on shared-SaaS SPF.",
        ],
      },
      {
        id: "runtime-appsec-traffic-analysis",
        seasonNumber: 3,
        episodeCode: "S3 · E3",
        title: "Modern AppSec Runtime Traffic Analysis",
        subtitle:
          "Bridging Static Recon and Live Runtime API Behavior in Parrot OS",
        domain: "defensive",
        rating: "9.2",
        matchScore: "95% Match",
        badgeText: "RUNTIME APPSEC",
        timeframe: "Case Study",
        synopsis:
          "Documented methodology bridging static surface enumeration (JS bundle endpoints, OpenAPI specs) with live runtime HTTP/TLS traffic interception inside Parrot OS. Reveals undocumented shadow APIs, verbose stack-trace leaks, and missing anti-CSRF/origin checks that static scanners routinely miss.",
        flowchart: [
          {
            step: "01",
            label: "Static Bundle & Route Extraction",
            detail:
              "Cataloged client-side API paths, auth headers, and token storage patterns.",
          },
          {
            step: "02",
            label: "Runtime Proxy Capture (Parrot OS)",
            detail:
              "Observed live state transitions, session cookies, and preflight CORS responses under active user flows.",
          },
          {
            step: "03",
            label: "Differential Security Verification",
            detail:
              "Identified shadow endpoints and enforced strict Origin/Fetch-Metadata & rate-limit controls.",
          },
        ],
        techCast: [
          "Parrot OS",
          "Runtime Traffic Inspection",
          "Shadow API Discovery",
          "CORS / CSRF",
        ],
        impactOrRemediation: [
          "Closed visibility gaps between static SAST checks and real production HTTP runtime behavior.",
        ],
      },
    ],
  },
  {
    seasonNumber: 4,
    title: "Season 4: Industry Internships & Virtual Simulations",
    tagline:
      "Hands-on SOC operations, IAM/GRC consulting, data science pipelines, and enterprise security training.",
    accent: "gold",
    items: [
      {
        id: "internship-thiranex",
        seasonNumber: 4,
        episodeCode: "S4 · E1",
        title: "Thiranex — Cyber Security Analyst Intern",
        subtitle: "Security Operations, Vulnerability Triage & Threat Monitoring",
        domain: "career",
        rating: "9.6",
        matchScore: "98% Match",
        badgeText: "INTERNSHIP",
        timeframe: "Apr – May 2026",
        synopsis:
          "Served as Cyber Security Analyst Intern at Thiranex (Apr–May 2026), contributing to security posture assessments, log triage, vulnerability prioritization, and defensive remediation reporting across web and network assets.",
        flowchart: [
          {
            step: "01",
            label: "Telemetry & Log Triage",
            detail:
              "Reviewed suspicious authentication, network scan, and endpoint alert patterns.",
          },
          {
            step: "02",
            label: "Vulnerability Assessment",
            detail:
              "Evaluated exposed services, web misconfigurations, and CVSS severity rankings.",
          },
          {
            step: "03",
            label: "Remediation Reporting",
            detail:
              "Delivered actionable hardening playbooks to engineering stakeholders.",
          },
        ],
        techCast: [
          "SOC Triage",
          "Vulnerability Assessment",
          "Security Auditing",
          "Incident Reporting",
        ],
        impactOrRemediation: [
          "Strengthened live analyst triage speed and structured remediation documentation.",
        ],
      },
      {
        id: "internship-tcs-forage",
        seasonNumber: 4,
        episodeCode: "S4 · E2",
        title: "Tata Consultancy Services (TCS) — Cybersecurity Analyst Job Simulation",
        subtitle: "Forage Enterprise IAM, Security Assessment & Executive Strategy",
        domain: "career",
        rating: "9.5",
        matchScore: "97% Match",
        badgeText: "TCS FORAGE",
        timeframe: "May 2026",
        synopsis:
          "Completed the TCS Cybersecurity Analyst Job Simulation on Forage (May 2026), focusing on Identity and Access Management (IAM) strategy, aligning IAM controls with business objectives, evaluating vendor solutions, and presenting clear security architecture recommendations to enterprise leadership.",
        flowchart: [
          {
            step: "01",
            label: "IAM Readiness & Gap Review",
            detail:
              "Evaluated enterprise access governance, RBAC alignment, and authentication risk gaps.",
          },
          {
            step: "02",
            label: "Platform & Control Alignment",
            detail:
              "Mapped technical IAM controls to business continuity and compliance mandates.",
          },
          {
            step: "03",
            label: "Executive Strategy Brief",
            detail:
              "Authored stakeholder presentation translating technical IAM findings into business risk metrics.",
          },
        ],
        techCast: ["IAM", "GRC", "Security Consulting", "Enterprise Risk", "TCS Forage"],
        impactOrRemediation: [
          "Translated complex IAM governance principles into executive-ready implementation roadmaps.",
        ],
      },
      {
        id: "internship-vcodez",
        seasonNumber: 4,
        episodeCode: "S4 · E3",
        title: "VCodez — Data Scientist Intern",
        subtitle: "Applied Machine Learning, Feature Engineering & Data Pipelines",
        domain: "career",
        rating: "9.3",
        matchScore: "95% Match",
        badgeText: "4-MONTH INTERN",
        timeframe: "Jan – Apr 2026",
        synopsis:
          "Completed a 4-month Data Scientist Internship at VCodez (Jan–Apr 2026), building end-to-end Python data preprocessing pipelines, exploratory data analysis workflows, and supervised machine learning models—skills directly applied in AI-based IDS and anomaly triage.",
        flowchart: [
          {
            step: "01",
            label: "Data Cleaning & Feature Prep",
            detail:
              "Handled missing values, outlier normalization, and feature encoding in Python.",
          },
          {
            step: "02",
            label: "Model Training & Validation",
            detail:
              "Benchmarked classifiers/regressors using cross-validation and confusion matrix metrics.",
          },
          {
            step: "03",
            label: "Analytical Insights Delivery",
            detail:
              "Visualized model performance and predictive features for project teams.",
          },
        ],
        techCast: ["Python", "Data Science", "Machine Learning", "EDA", "Model Evaluation"],
        impactOrRemediation: [
          "Built strong quantitative modeling foundations supporting AI-assisted security telemetry.",
        ],
      },
      {
        id: "internship-postulate",
        seasonNumber: 4,
        episodeCode: "S4 · E4",
        title: "Postulate Info Tech — Cyber Security Intern",
        subtitle: "Hands-On Network Security, Enumeration & Defensive Hygiene",
        domain: "career",
        rating: "9.2",
        matchScore: "95% Match",
        badgeText: "INTERNSHIP",
        timeframe: "Jun 2025",
        synopsis:
          "Completed Cyber Security Internship at Postulate Info Tech (Jun 2025), executing guided network scanning, web vulnerability testing, password security audits, and defensive configuration reviews.",
        flowchart: [
          {
            step: "01",
            label: "Network & Port Discovery",
            detail:
              "Mapped active hosts, open services, and banner versions in lab environments.",
          },
          {
            step: "02",
            label: "Web & Auth Security Labs",
            detail:
              "Tested common OWASP Top 10 weaknesses and weak credential policies.",
          },
          {
            step: "03",
            label: "Hardening Documentation",
            detail:
              "Summarized findings and defensive configuration checklists.",
          },
        ],
        techCast: ["Network Recon", "OWASP Top 10", "Vulnerability Scanning", "Linux"],
        impactOrRemediation: [
          "Reinforced foundational offensive-defensive testing methodologies in structured lab scenarios.",
        ],
      },
      {
        id: "internship-dcw-limited",
        seasonNumber: 4,
        episodeCode: "S4 · E5",
        title: "DCW Limited — Cyber Security Trainee",
        subtitle: "Industrial Enterprise IT & Endpoint Security Operations",
        domain: "career",
        rating: "9.0",
        matchScore: "93% Match",
        badgeText: "TRAINEE",
        timeframe: "May 2024",
        synopsis:
          "Trained at DCW Limited (May 2024) inside an active industrial enterprise IT environment, observing perimeter firewall administration, endpoint protection policies, network segmentation, and corporate IT security operations.",
        flowchart: [
          {
            step: "01",
            label: "Enterprise Network Exposure",
            detail:
              "Observed production corporate LAN/WAN architecture and firewall policy enforcement.",
          },
          {
            step: "02",
            label: "Endpoint & Access Hygiene",
            detail:
              "Studied enterprise antivirus telemetry, patching cadence, and least-privilege controls.",
          },
        ],
        techCast: [
          "Enterprise IT Security",
          "Firewall Policies",
          "Endpoint Security",
          "Network Segmentation",
        ],
        impactOrRemediation: [
          "Gained early real-world exposure to industrial enterprise security operations and IT governance.",
        ],
      },
    ],
  },
  {
    seasonNumber: 5,
    title: "Season 5: Core Cybersecurity Certifications",
    tagline:
      "Industry-recognized ethical hacking, SOC defense, risk management, and security certification credentials.",
    accent: "gold",
    items: [
      {
        id: "cert-ceh-v13-ai",
        seasonNumber: 5,
        episodeCode: "S5 · E1",
        title: "EC-Council Certified Ethical Hacker (CEH v13 AI)",
        subtitle: "Credential ID 488297 • AI-Powered Ethical Hacking & Penetration Testing",
        domain: "offensive",
        rating: "9.9",
        matchScore: "99% Match",
        badgeText: "ID: 488297",
        timeframe: "Apr 2026",
        synopsis:
          "Earned the EC-Council Certified Ethical Hacker (CEH v13 AI) certification in April 2026 (Credential ID: 488297). Validates mastery of the 5 phases of ethical hacking—Reconnaissance, Scanning, Gaining Access, Maintaining Access, and Covering Tracks—augmented by AI-driven threat modeling and offensive/defensive automation.",
        flowchart: [
          {
            step: "01",
            label: "Recon & Enumeration",
            detail: "OSINT, DNS/network mapping, and service fingerprinting.",
          },
          {
            step: "02",
            label: "Exploitation & PrivEsc",
            detail: "Web/system vulnerability exploitation and lateral movement.",
          },
          {
            step: "03",
            label: "AI-Assisted Security Ops",
            detail: "Leveraging AI workflows for accelerated threat analysis and remediation.",
          },
        ],
        techCast: ["EC-Council", "CEH v13 AI", "Credential #488297", "Penetration Testing"],
        impactOrRemediation: [
          "Verified industry-standard offensive security methodology and AI-augmented ethical hacking skills.",
        ],
      },
      {
        id: "cert-comptia-cysa",
        seasonNumber: 5,
        episodeCode: "S5 · E2",
        title: "CompTIA CySA+ (CS0-003)",
        subtitle: "Continuing Education Certification via Cybrary",
        domain: "defensive",
        rating: "9.6",
        matchScore: "98% Match",
        badgeText: "SOC ANALYST",
        timeframe: "CS0-003 CE",
        synopsis:
          "Completed CompTIA Cybersecurity Analyst (CySA+ CS0-003) Continuing Education certification via Cybrary, covering security operations, threat intelligence, SIEM log analysis, vulnerability management, and incident response containment.",
        flowchart: [
          {
            step: "01",
            label: "Security Operations & Monitoring",
            detail: "Threat hunting, SIEM correlation, and indicator analysis.",
          },
          {
            step: "02",
            label: "Vulnerability Management",
            detail: "CVSS prioritization, asset criticality, and patch verification.",
          },
          {
            step: "03",
            label: "Incident Response & Reporting",
            detail: "Containment, eradication, recovery, and root-cause lessons learned.",
          },
        ],
        techCast: ["CompTIA CySA+", "CS0-003", "Cybrary", "Threat Hunting", "IR"],
        impactOrRemediation: [
          "Aligned defensive engineering directly with intermediate SOC analyst & threat hunting competencies.",
        ],
      },
      {
        id: "cert-comptia-security-plus",
        seasonNumber: 5,
        episodeCode: "S5 · E3",
        title: "CompTIA Security+ (SY0-501)",
        subtitle: "Certified via Alison (88% Score)",
        domain: "defensive",
        rating: "9.3",
        matchScore: "96% Match",
        badgeText: "88% SCORE",
        timeframe: "SY0-501",
        synopsis:
          "Achieved CompTIA Security+ (SY0-501) certification via Alison with an 88% assessment score, covering cryptography/PKI, network security architecture, identity management, risk management, and threats/vulnerabilities.",
        flowchart: [
          {
            step: "01",
            label: "Threats, Attacks & Cryptography",
            detail: "PKI, hashing, symmetric/asymmetric ciphers, and threat actors.",
          },
          {
            step: "02",
            label: "Architecture & Governance",
            detail: "Zero-Trust network design, IAM, and compliance frameworks.",
          },
        ],
        techCast: ["CompTIA Security+", "SY0-501", "Alison (88%)", "PKI", "Risk Management"],
        impactOrRemediation: [
          "Validated strong foundational security architecture, cryptography, and governance knowledge (88%).",
        ],
      },
      {
        id: "cert-isc2-cc",
        seasonNumber: 5,
        episodeCode: "S5 · E4",
        title: "ISC2 Certified in Cybersecurity (CC)",
        subtitle: "Online Self-Paced Training Completion",
        domain: "defensive",
        rating: "9.2",
        matchScore: "95% Match",
        badgeText: "ISC2 CC",
        timeframe: "Training Complete",
        synopsis:
          "Completed the official ISC2 Certified in Cybersecurity (CC) Online Self-Paced Training covering Security Principles, Business Continuity (BC) / Disaster Recovery (DR) & Incident Response, Access Controls, Network Security, and Security Operations.",
        flowchart: [
          {
            step: "01",
            label: "Security Principles & GRC",
            detail: "CIA triad, risk management, and ISC2 ethics.",
          },
          {
            step: "02",
            label: "BC / DR & Access Control",
            detail: "Physical, logical, and operational resilience planning.",
          },
        ],
        techCast: ["ISC2 CC", "Security Principles", "BC/DR", "Access Controls"],
        impactOrRemediation: [
          "Reinforced GRC, business continuity, and enterprise security governance standards.",
        ],
      },
      {
        id: "cert-b2l-workshop",
        seasonNumber: 5,
        episodeCode: "S5 · E5",
        title: "International Cyber Security Management Workshop",
        subtitle: "B2L Solutions • Governance, Risk & Security Management",
        domain: "career",
        rating: "8.9",
        matchScore: "92% Match",
        badgeText: "B2L SOLUTIONS",
        timeframe: "Workshop",
        synopsis:
          "Participated in the International Cyber Security Management Workshop conducted by B2L Solutions, exploring organizational security governance, incident escalation, and emerging threat landscapes.",
        flowchart: [
          {
            step: "01",
            label: "Security Management & Risk",
            detail: "Aligning defensive posture with organizational risk tolerance.",
          },
        ],
        techCast: ["B2L Solutions", "Cyber Security Management", "GRC"],
        impactOrRemediation: [
          "Broadened perspective on security leadership and cross-border cyber risk management.",
        ],
      },
    ],
  },
  {
    seasonNumber: 6,
    title: "Season 6: Programming, Cloud, Data & Professional Credentials",
    tagline:
      "Verified coding benchmarks, Linux & PostgreSQL mastery, IIT Kharagpur NPTEL, entrepreneurship, and communication credentials.",
    accent: "gold",
    items: [
      {
        id: "cred-hackerrank-python",
        seasonNumber: 6,
        episodeCode: "S6 · E1",
        title: "HackerRank Python (Basic)",
        subtitle: "Verified Problem-Solving & Python Foundations",
        domain: "engineering",
        rating: "9.1",
        matchScore: "94% Match",
        badgeText: "MAY 2026",
        timeframe: "May 2026",
        synopsis:
          "Earned the HackerRank Python (Basic) Skill Certification in May 2026, validating algorithmic problem-solving, scalar/collection data structures, string parsing, and modular Python programming under timed test conditions.",
        flowchart: [
          {
            step: "01",
            label: "Timed Algorithmic Assessment",
            detail: "Solved live Python coding challenges covering data structures and OOP fundamentals.",
          },
        ],
        techCast: ["Python", "HackerRank", "Algorithms", "Data Structures"],
        impactOrRemediation: [
          "Demonstrates rapid scripting fluency for SOC automation and exploit prototyping.",
        ],
      },
      {
        id: "cred-iit-bombay-suite",
        seasonNumber: 6,
        episodeCode: "S6 · E2",
        title: "IIT Bombay Spoken Tutorial Suite",
        subtitle: "Python 3.4.3 (80%) • Linux (82.5%) • RDBMS PostgreSQL (82.5%)",
        domain: "engineering",
        rating: "9.3",
        matchScore: "95% Match",
        badgeText: "3 CREDENTIALS",
        timeframe: "80% – 82.5%",
        synopsis:
          "Earned three proctored technical certifications through IIT Bombay's Spoken Tutorial Project: Python 3.4.3 (80% score), Linux System Administration & Shell (82.5% score), and RDBMS PostgreSQL (82.5% score).",
        flowchart: [
          {
            step: "01",
            label: "Python 3.4.3 (80%)",
            detail: "Core scripting, file handling, and modular programming.",
          },
          {
            step: "02",
            label: "Linux (82.5%)",
            detail: "Shell utilities, process control, permissions, and POSIX administration.",
          },
          {
            step: "03",
            label: "RDBMS PostgreSQL (82.5%)",
            detail: "Relational schema design, SQL queries, joins, and transactional integrity.",
          },
        ],
        techCast: ["IIT Bombay", "Python 3.4.3 (80%)", "Linux (82.5%)", "PostgreSQL (82.5%)"],
        impactOrRemediation: [
          "Validated strong core UNIX/Linux and relational database fluency underpinning backend security work.",
        ],
      },
      {
        id: "cred-codechef-python",
        seasonNumber: 6,
        episodeCode: "S6 · E3",
        title: "CodeChef Advanced Python",
        subtitle: "Competitive Programming & Advanced Python Constructs",
        domain: "engineering",
        rating: "9.0",
        matchScore: "93% Match",
        badgeText: "CODECHEF",
        timeframe: "Verified",
        synopsis:
          "Completed CodeChef's Advanced Python certification covering time/space complexity optimization, comprehensions, iterators, recursion, and competitive coding patterns.",
        flowchart: [
          {
            step: "01",
            label: "Complexity & Advanced Idioms",
            detail: "Optimized algorithmic loops, hashing, and memory-efficient data transforms.",
          },
        ],
        techCast: ["CodeChef", "Advanced Python", "Algorithm Optimization"],
        impactOrRemediation: [
          "Applies clean algorithmic efficiency to high-throughput log parsing and telemetry scripts.",
        ],
      },
      {
        id: "cred-nptel-ebusiness",
        seasonNumber: 6,
        episodeCode: "S6 · E4",
        title: "NPTEL Suite (E-Business Elite 63%, Python & English)",
        subtitle:
          "IIT Kharagpur E-Business (Elite 63%) • The Joy of Computing Python • English for Exams",
        domain: "career",
        rating: "9.0",
        matchScore: "92% Match",
        badgeText: "NPTEL ELITE 63%",
        timeframe: "IIT Kharagpur / NPTEL",
        synopsis:
          "Awarded the NPTEL Elite Certificate (63% consolidated score) in E-Business from IIT Kharagpur alongside NPTEL certifications in The Joy of Computing Using Python and English for Competitive Exams.",
        flowchart: [
          {
            step: "01",
            label: "Digital Commerce & Trust",
            detail: "Studied e-payment integrity, digital platform economics, and enterprise risk.",
          },
          {
            step: "02",
            label: "Joy of Computing Python & English",
            detail: "Algorithmic Python problem solving and formal technical communication.",
          },
        ],
        techCast: ["NPTEL", "IIT Kharagpur", "E-Business (63%)", "Joy of Computing Python", "English for Exams"],
        impactOrRemediation: [
          "Connects cybersecurity controls directly to commercial e-business trust and transaction resilience.",
        ],
      },
      {
        id: "cred-infosys-springboard",
        seasonNumber: 6,
        episodeCode: "S6 · E5",
        title: "Infosys Springboard Suite",
        subtitle: "C Programming • Java Programming • Communicating With Impact",
        domain: "engineering",
        rating: "8.9",
        matchScore: "92% Match",
        badgeText: "INFOSYS SUITE",
        timeframe: "3 Courses",
        synopsis:
          "Completed the Infosys Springboard credential suite spanning C Programming (low-level memory & pointers), Java Programming (object-oriented enterprise engineering), and Communicating With Impact (executive & team communication).",
        flowchart: [
          {
            step: "01",
            label: "C & Java Foundations",
            detail: "Memory-level C semantics and strongly typed OOP design in Java.",
          },
          {
            step: "02",
            label: "Communicating With Impact",
            detail: "Structured technical persuasion for security briefings and cross-functional teams.",
          },
        ],
        techCast: ["Infosys Springboard", "C", "Java", "Executive Communication"],
        impactOrRemediation: [
          "Combined systems-level C/Java comprehension with crisp stakeholder communication.",
        ],
      },
      {
        id: "cred-wadhwani-ignite",
        seasonNumber: 6,
        episodeCode: "S6 · E6",
        title: "Wadhwani Foundation Ignite India Entrepreneurship",
        subtitle: "Venture Design, Product Validation & Commercial Execution",
        domain: "career",
        rating: "8.9",
        matchScore: "91% Match",
        badgeText: "OCT 2025",
        timeframe: "Oct 2025",
        synopsis:
          "Completed the Wadhwani Foundation Ignite India Entrepreneurship program (Oct 2025), applying customer discovery, MVP architecture, and unit-economics validation—demonstrated in shipping commercial software like Unique Men's Salon.",
        flowchart: [
          {
            step: "01",
            label: "Customer Discovery & MVP",
            detail: "Translated real business pain points into deployable software products.",
          },
        ],
        techCast: ["Wadhwani Foundation", "Entrepreneurship", "Product Strategy"],
        impactOrRemediation: [
          "Enabled end-to-end delivery of commercial client software beyond academic prototypes.",
        ],
      },
      {
        id: "cred-cambridge-linkedin",
        seasonNumber: 6,
        episodeCode: "S6 · E7",
        title: "Cambridge Linguaskill & LinkedIn Learning Suite",
        subtitle:
          "English Proficiency • Networking Foundations • Critical Thinking • Social Media Marketing",
        domain: "career",
        rating: "8.8",
        matchScore: "91% Match",
        badgeText: "PROFESSIONAL",
        timeframe: "Verified Suite",
        synopsis:
          "Certified in Cambridge Linguaskill English proficiency alongside LinkedIn Learning credentials in Networking Foundations (TCP/IP, OSI, routing fundamentals), Critical Thinking for Better Judgment & Decision-Making, and Social Media Marketing.",
        flowchart: [
          {
            step: "01",
            label: "Networking & Analytical Rigor",
            detail: "Packet/OSI foundations paired with structured critical thinking.",
          },
          {
            step: "02",
            label: "Global Communication",
            detail: "Cambridge Linguaskill proficiency for clear international incident & audit reporting.",
          },
        ],
        techCast: [
          "Cambridge Linguaskill",
          "Networking Foundations",
          "Critical Thinking",
          "LinkedIn Learning",
        ],
        impactOrRemediation: [
          "Strengthened clear technical documentation and structured SOC decision-making.",
        ],
      },
    ],
  },
];

export const ALL_PORTFOLIO_ITEMS: PortfolioItem[] = SEASONS.flatMap(
  (season) => season.items
);

export function getPortfolioItemById(id: string): PortfolioItem | undefined {
  return ALL_PORTFOLIO_ITEMS.find((item) => item.id === id);
}
