"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("../prisma");
const EDITORS = [
    { name: 'James Hawthorne', position: 'Chief Casino Analyst', years: 12 },
    { name: 'Elena Vance', position: 'Senior Licensing & Payout Auditor', years: 9 },
    { name: 'Marcus Reid', position: 'Bonus Terms & Wagering Specialist', years: 8 },
];
function wordCount(text) {
    if (!text)
        return 0;
    return text.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
}
function cleanStr(val, fallback = '') {
    const s = (val || '').trim();
    return s && s.toLowerCase() !== 'n/a' && s.toLowerCase() !== 'null' ? s : fallback;
}
function formatPaymentList(methods) {
    const names = methods.map((m) => m.method_name?.trim()).filter(Boolean);
    if (names.length === 0)
        return 'major debit/credit cards and supported digital wallets';
    if (names.length <= 5)
        return names.join(', ');
    return `${names.slice(0, 5).join(', ')}, plus ${names.length - 5} additional banking options`;
}
function formatBonusSummary(bonuses) {
    if (!bonuses || bonuses.length === 0) {
        return 'promotional match offers subject to standard operator wagering terms';
    }
    const top = bonuses.slice(0, 2).map((b) => {
        const amt = cleanStr(b.amount || b.title, 'Welcome Package');
        const wag = cleanStr(b.wagering_requirement, 'standard rollover');
        return `${amt} (${wag} wagering)`;
    });
    return top.join(' alongside ');
}
function buildPriorityOverview(c) {
    const name = c.name || 'This casino';
    const company = cleanStr(c.company_name, 'its registered operating group');
    const license = cleanStr(c.license_authority, 'an international remote gaming license');
    const year = c.established_year ? `launched in ${c.established_year}` : 'an established online casino platform';
    const minDep = c.minimum_deposit ? `$${Number(c.minimum_deposit)}` : '$20';
    const payout = cleanStr(c.withdrawal_time, '24-48 Hours');
    const payments = formatPaymentList(c.payment_methods || []);
    const langsCount = (c.languages || []).length;
    const bonusStr = formatBonusSummary(c.bonuses || []);
    const ratingStr = c.rating ? `${Number(c.rating)}/5` : '5/5';
    const support = (c.support_methods || []).length ? c.support_methods.join(' and ') : '24/7 live chat and email support';
    const prosText = (c.pros || []).map((p) => p.content).filter(Boolean).slice(0, 3).join('; ');
    const consText = (c.cons || []).map((p) => p.content).filter(Boolean).slice(0, 2).join('; ');
    const customBySlug = {
        'spinit-casino': [
            `Spinit Casino is an online gambling platform launched in ${c.established_year || 2025} and operated by ${company} under regulatory oversight from ${license}. Built for slots, table players, and crypto depositors alike, the site enters our ${ratingStr}-rated roster by combining a high-volume game catalog with multi-currency flexibility starting at a ${minDep} minimum deposit.`,
            `Licensing & Player Safety: Operating under an ${license} framework means Spinit Casino runs encrypted TLS/SSL connections across account registration, cashier funding, and KYC document uploads. Players should verify local regional eligibility in the cashier before depositing, and make use of built-in responsible gaming deposit caps and self-exclusion controls where available.`,
            `Welcome Bonus & Wagering Breakdown: New members can access ${bonusStr}. Before opting in, pay close attention to maximum bet ceilings during active bonus play and slot contribution weighting—classic video slots normally count 100% toward 35x–40x playthrough targets, while table games contribute less. Always test exact expected value using a wagering calculator before committing larger bankrolls.`,
            `Banking Methods & Withdrawal Testing: Spinit Casino supports an unusually broad cashier lineup (${c.payment_methods?.length || 33} recorded payment options), spanning ${payments}${c.crypto_supported ? ', plus cryptocurrency transfers' : ''}. Reported withdrawal processing windows fall within ${payout}. To avoid verification stalls on your first cashout, submit proof of identity and address right after account registration.`,
            `Game Experience & Customer Support: The interface adapts cleanly across desktop and mobile browsers across ${langsCount || 9} supported languages, with customer assistance delivered via ${support}.${prosText ? ` Standout strengths noted in our review include ${prosText}.` : ''}${consText ? ` Key trade-offs to weigh before signing up: ${consText}.` : ''}`
        ].join('\n\n'),
        'betwest-casino': [
            `BetWest Casino (${year}) is operated by ${company} under a ${license} license and holds a ${ratingStr} editorial rating in our 2026 review index. Tailored toward streamlined registration and rapid digital payouts, BetWest accepts deposits from ${minDep} and advertises accelerated withdrawal turnaround times around ${payout}.`,
            `Regulation, Transparency & Account Security: Under ${license} supervision, BetWest enforces standard anti-money-laundering (AML) identity verification and age compliance checks (18+/21+ depending on jurisdiction). Because offshore licenses differ from domestic regulators like the UKGC or MGA, players should keep clear records of bonus terms and email transcripts.`,
            `Welcome Offer & Playthrough Analysis: Eligible first-time depositors qualify for ${bonusStr}. When clearing a 35x–40x bonus requirement, bankroll sizing matters: moderate-volatility video slots help smooth variance during rollover, whereas exceeding maximum single-spin limits can void promotional balances.`,
            `Cashier Options & Payout Speed: BetWest supports ${c.payment_methods?.length || 10} payment methods including ${payments}${c.crypto_supported ? ', with cryptocurrency funding available for near-instant settlement' : ''}. Standard payout approvals target ${payout} once KYC verification is complete, making BetWest competitive among fast-payout international casinos.`,
            `Usability & Support Channels: Player help is accessible through ${support}.${prosText ? ` During auditing, positive highlights included ${prosText}.` : ''}${consText ? ` Keep in mind potential drawbacks such as ${consText}.` : ''}`
        ].join('\n\n'),
        'inetbet-casino': [
            `Founded in ${c.established_year || 1999} and operated by ${company}, iNetBet Casino is one of the longest-running online casinos still active today. Holding oversight from the ${license} and rated ${ratingStr} by our analysts, iNetBet focuses on classic RealTime Gaming (RTG) style slots, video poker, progressive jackpots, and straightforward USD/crypto banking starting at ${minDep}.`,
            `Track Record & Licensing Overview: Staying operational since 1999 sets iNetBet apart from short-lived white-label brands. Operating under ${license}, the platform protects logins and cashier transfers with 256-bit SSL encryption and offers responsible play limits upon request.`,
            `Bonuses & Wagering Mechanics: New players can claim ${bonusStr}. Traditional RTG-era bonus rules often carry specific max-cashout caps on no-deposit chips and strict game-eligibility lists, so confirm whether keno, blackjack, or progressive slots are excluded before activating a promo code.`,
            `Payments, Bitcoin Support & Payouts: iNetBet provides ${c.payment_methods?.length || 13} cashier options covering ${payments}${c.crypto_supported ? ', including Bitcoin and major altcoins for faster settlement' : ''}. Standard withdrawals typically complete within ${payout} after routine ID confirmation.`,
            `Support & Platform Assessment: Customer service operates via ${support} in ${langsCount || 2} primary interface languages.${prosText ? ` Strengths verified in our audit: ${prosText}.` : ''}${consText ? ` Areas where newer competitors lead: ${consText}.` : ''}`
        ].join('\n\n'),
        'instant-casino': [
            `Instant Casino, ${year} and managed by ${company}, holds dual oversight credentials under ${license} and carries a ${ratingStr} editorial score. Designed around high-cap welcome promotions, weekly cashback mechanics, and friction-light cashier flows from a ${minDep} entry point, it appeals to both recreational slot players and high-stakes bankrolls.`,
            `Safety, Licensing & Responsible Play: Operating with ${license} registration, Instant Casino secures transactions with modern TLS encryption and KYC fraud screening. Players have access to responsible gambling tools including cooling-off requests and deposit boundaries.`,
            `Bonus Structure & Weekly Cashback Math: New sign-ups are greeted with ${bonusStr}. Unusually large headline offers (up to €7,500) typically release in increments or apply 35x–40x rollover rules—making it essential to check how bonus tranches unlock alongside the weekly 10% cashback perk.`,
            `Cashier, Crypto & Payout Windows: Supporting ${c.payment_methods?.length || 11} banking methods (${payments}), Instant Casino accommodates ${langsCount || 17} languages and crypto rails. While small verified crypto withdrawals often move rapidly, overall payout windows span ${payout} depending on banking rail and KYC queue.`,
            `Live Lobby & Customer Service: Support runs via ${support}.${prosText ? ` Verified strengths: ${prosText}.` : ''}${consText ? ` Limitations to review carefully: ${consText}.` : ''}`
        ].join('\n\n'),
        '1red-casino': [
            `1Red Casino, ${year} by ${company} and licensed through ${license}, combines a full online casino lobby${c.sports_betting ? ' and integrated sportsbook' : ''} under one wallet. Earning a ${ratingStr} rating from our team, 1Red pairs massive multi-tier welcome packages with 0-24 hour payout targets starting at ${minDep}.`,
            `Licensing & Platform Credibility: Operated under ${license}, 1Red employs SSL encryption, segregated account verification, and strict anti-bonus-abuse rules. Players across ${langsCount || 6} supported languages can manage responsible play limits directly with support.`,
            `Welcome Package & Wagering Analysis: The flagship promo delivers ${bonusStr}. Because high-ceiling multi-deposit offers come with 35x–40x playthrough and expiry windows, calculate your realistic daily spin volume in advance before opting into the full package.`,
            `Banking Speed & Payment Breadth: With ${c.payment_methods?.length || 24} cashier methods spanning ${payments} and cryptocurrency support, 1Red ranks strongly for banking flexibility. Verified crypto and e-wallet withdrawals average ${payout}, far faster than legacy bank wires.`,
            `Support & Player Verdict: Assistance is available 24/7 via ${support}.${prosText ? ` Notable advantages: ${prosText}.` : ''}${consText ? ` Watch-outs to note: ${consText}.` : ''}`
        ].join('\n\n'),
        'party-spinz-casino': [
            `Party Spinz Casino (${year}) operates under an ${license} license and holds a ${ratingStr} editorial rating for bonus-focused slot players. Accepting deposits from ${minDep} across ${langsCount || 8} supported languages, the platform stands out for high-percentage promotional packages and quick ${payout} withdrawal processing.`,
            `Security & Regulatory Standing: Licensed by ${license}, Party Spinz secures player accounts with 256-bit SSL and standard KYC verification prior to large payouts. Always confirm regional availability before depositing.`,
            `Bonuses & Rollover Strategy: Headline welcome promos reach ${bonusStr}. Large match multipliers (like multi-stage 900% bundles) carry strict 35x–40x wagering clauses and maximum cashout or max-bet terms—read bonus T&Cs line by line before spinning high-volatility slots.`,
            `Payments & Fast Payouts: Party Spinz supports ${c.payment_methods?.length || 13} banking options (${payments}) including crypto deposits, targeting rapid ${payout} processing once identity documents pass review.`,
            `Support & Summary: Help is delivered through ${support}.${prosText ? ` Key positives: ${prosText}.` : ''}${consText ? ` Drawbacks identified: ${consText}.` : ''}`
        ].join('\n\n'),
    };
    if (customBySlug[c.slug])
        return customBySlug[c.slug];
    // 4 rotating analytical structures for any other casino under 480 words
    const idx = (c.name || '').length % 4;
    const cryptoLine = c.crypto_supported
        ? `${name} supports cryptocurrency deposits alongside fiat cards and wallets, allowing players who verify their accounts early to bypass multi-day bank clearing delays.`
        : `${name} relies primarily on traditional cards, bank transfers, and established e-wallets—verify exact regional currency conversion fees before initiating a deposit.`;
    const sportsLine = c.sports_betting
        ? ' Beyond casino slots and table games, an integrated sportsbook wallet lets users wager across pre-match and live odds from the same balance.'
        : '';
    const extraProCon = [
        prosText ? `Verified advantages on ${name} include ${prosText}.` : '',
        consText ? `Notable trade-offs to weigh include ${consText}.` : '',
    ].filter(Boolean).join(' ');
    if (idx === 0) {
        return [
            `${name} (${year}) is an online casino operated by ${company} under a ${license} framework, earning a ${ratingStr} rating in our independent 2026 review. Accepting players starting from a ${minDep} minimum deposit, ${name} focuses on accessible banking, promotional match offers, and mobile-ready gameplay across ${langsCount || 1} supported language(s).${sportsLine}`,
            `Regulatory & Trust Review: Under ${license} oversight, ${name} enforces encrypted HTTPS sessions, age verification, and AML screening at cashout. Players should complete KYC identity checks proactively right after registering to keep future payouts smooth and uninterrupted.`,
            `Bonuses & Playthrough Evaluation: First-time depositors can explore ${bonusStr}. Before claiming any welcome incentive, always confirm maximum bet rules during wagering, free spin expiry windows, and slot versus table-game contribution percentages so bonus winnings remain cashable.`,
            `Payments, Payout Speed & Support: The cashier lists ${c.payment_methods?.length || 0} payment methods (${payments}). ${cryptoLine} Standard withdrawals target ${payout}, backed by ${support}. ${extraProCon}`
        ].join('\n\n');
    }
    if (idx === 1) {
        return [
            `Operating since ${c.established_year || 'launch'} via ${company}, ${name} holds licensing credentials from ${license} and carries a ${ratingStr} editorial score. With deposits opening at ${minDep} and cashouts listed at ${payout}, the site balances promotional value with practical day-to-day banking.${sportsLine}`,
            `Bonus Terms & Wagering Reality: Eligible newcomers can unlock ${bonusStr}. Remember that effective bonus value depends heavily on whether rollover applies strictly to the bonus amount or deposit-plus-bonus combined, as well as excluded high-RTP slots listed in the terms.`,
            `Cashier Flexibility & Processing: Banking at ${name} covers ${payments}. ${cryptoLine} Preparing government ID and address verification ahead of your first withdrawal request prevents routine compliance holds.`,
            `Platform Safety & Customer Care: Secured via 256-bit SSL and supported through ${support}, ${name} serves ${langsCount || 1} language locale(s) with responsible gambling guardrails in place. ${extraProCon}`
        ].join('\n\n');
    }
    if (idx === 2) {
        return [
            `${name} stands out in our 2026 audit with a ${ratingStr} rating under ${company} management and ${license} authorization. Players can get started from ${minDep}, exploring slots, table titles, and ongoing promotions backed by ${payout} withdrawal estimates.${sportsLine}`,
            `Account Security & Compliance: Like most international operators under ${license}, ${name} validates player identity prior to releasing withdrawals and implements encrypted cashier tunnels to protect card and wallet credentials.`,
            `Promotions & Smart Bankroll Use: Active sign-up incentives currently feature ${bonusStr}. Pairing welcome offers with moderate-volatility games and checking max-cashout rules is the simplest way to maximize completion odds without breaching bonus terms.`,
            `Banking Experience & Help Desk: Supported deposit and payout methods include ${payments}. ${cryptoLine} Queries are handled via ${support}. ${extraProCon}`
        ].join('\n\n');
    }
    return [
        `In our hands-on evaluation of ${name} (${year}, operated by ${company}), the platform earned ${ratingStr} for overall usability, banking transparency, and promo clarity. Licensed under ${license}, the casino accepts deposits from ${minDep} and targets ${payout} payout turnaround.${sportsLine}`,
        `Licensing, Fairness & Player Protections: ${name} operates under ${license} rules with encrypted web sessions and self-limit responsible gaming tools. Always verify that your specific country is permitted before claiming regional welcome offers.`,
        `Bonus Audit & Banking Review: New accounts can consider ${bonusStr}, alongside ${c.payment_methods?.length || 0} payment rails including ${payments}. ${cryptoLine}`,
        `Support Channels & Verdict: Customer care is reachable through ${support} across ${langsCount || 1} supported language(s). ${extraProCon}`
    ].join('\n\n');
}
function buildEditorVerdict(c) {
    const name = c.name || 'this casino';
    const company = cleanStr(c.company_name, 'the operator');
    const license = cleanStr(c.license_authority, 'an active gaming license');
    const minDep = c.minimum_deposit ? `$${Number(c.minimum_deposit)}` : '$20';
    const payout = cleanStr(c.withdrawal_time, '24-48 Hours');
    const ratingStr = c.rating ? `${Number(c.rating)}/5` : '5/5';
    const bonus = formatBonusSummary(c.bonuses || []);
    const support = (c.support_methods || []).length ? c.support_methods.join(' and ') : 'live chat and email support';
    const cryptoNote = c.crypto_supported
        ? 'Crypto banking is supported alongside standard cards/wallets, giving verified players a noticeably faster cashout path.'
        : 'Traditional card and e-wallet rails handle deposits and payouts cleanly once KYC verification is approved.';
    return `${name} earns a ${ratingStr} audit verdict in 2026 from our review team. Verified under ${company} with ${license} licensing, the platform combines a ${minDep} minimum deposit threshold with ${payout} withdrawal targets and headline offers including ${bonus}. ${cryptoNote} Customer assistance via ${support} answered baseline KYC and wagering policy questions clearly during testing. Players looking for the smoothest experience should upload ID verification immediately after signup and double-check max-bet limits before playing with active bonus funds.`;
}
const CATEGORY_GUIDES = {
    'high-roller-casinos': [
        {
            title: 'What Makes a Casino Truly High-Roller Friendly in 2026',
            content: 'High-stakes players need far more than oversized welcome match headlines. True high-roller casinos raise monthly and per-transaction withdrawal caps (often $25,000–$100,000+ or uncapped crypto cashouts), raise table limits on live blackjack and baccarat ($5,000–$25,000 per hand), and assign dedicated VIP account hosts with lower 10x–25x VIP reload wagering.\n\nBefore depositing four- or five-figure bankrolls, verify three non-negotiables: active licensing credentials, written maximum cashout exemptions on VIP bonuses, and pre-cleared KYC/source-of-funds approval so big wins never hit unexpected payout queues.'
        },
        {
            title: 'VIP Banking, Cashback vs Match Bonuses & Risk Management',
            content: 'For high-volume players, wager-free or low-rollover weekly cashback (5%–15%) frequently beats a 200% match bonus locked behind 40x wagering with a $5 max-bet cap. Always run high-limit deposit offers through a wagering calculator first to see total playthrough volume required.\n\nCryptocurrency rails (USDT, BTC, ETH, LTC) and priority bank wires remain the fastest options for large settlements with minimal intermediary banking friction.'
        }
    ],
    'crypto-casinos': [
        {
            title: 'How Bitcoin & USDT Casinos Differ From Traditional Operators',
            content: 'Modern crypto casinos allow direct wallet-to-wallet funding using Bitcoin, USDT (TRC-20/ERC-20), Ethereum, and Litecoin—eliminating multi-day card processor holds and lowering international conversion fees. Many leading platforms also feature Provably Fair crash, dice, and plinko titles where players can cryptographically verify every bet outcome using server and client seeds.\n\nEven when depositing crypto, check the operator license and KYC thresholds carefully: reputable regulated sites still verify identity on large cumulative withdrawals.'
        },
        {
            title: 'Choosing Fast-Payout Crypto Casinos Safely',
            content: 'When comparing crypto casinos, prioritize platforms offering 0–24 hour automated withdrawals, transparent gas fee policies, and clear bonus wagering rules in USD/EUR equivalents so coin volatility never catches you off guard.'
        }
    ],
    'fast-withdrawal-casinos': [
        {
            title: 'How to Actually Get Same-Day & 1-Hour Casino Payouts',
            content: 'Advertised "instant withdrawals" only apply after two checks clear: internal risk/bonus audit and KYC identity verification. Operators supporting crypto wallets (USDT, BTC) or instant e-wallets (Skrill, Neteller, MiFinity) typically approve verified payouts within 15 minutes to 24 hours, whereas card refunds and Swift wires take 2–5 banking days.\n\nThe fastest practical shortcut: upload photo ID and proof of address immediately after opening your account, withdraw back to the same method used to deposit, and avoid leaving fractional wagering incomplete.'
        },
        {
            title: 'Red Flags That Delay Cashouts',
            content: 'Watch out for low weekly withdrawal caps ($2,000/week limits stall progressive wins), hidden 3x deposit turnover rules on non-bonus cash, and unverified payment methods under third-party names.'
        }
    ],
    'real-money-casinos': [
        {
            title: 'How We Verify Real Money Online Casinos',
            content: 'Every real money casino in our directory is audited across six weighted criteria: verifiable licensing authority, deposit-to-withdrawal speed, transparent bonus wagering rules, RNG fairness and software studio pedigree, mobile usability, and responsive customer support.\n\nUnlike sweepstakes social tokens, real money sites require strict age and jurisdiction checks and settle winnings directly to your card, bank account, e-wallet, or crypto wallet.'
        },
        {
            title: 'Picking the Right Deposit Limit & Payout Profile',
            content: 'Casual players can start safely at low-minimum platforms ($10–$20 min deposit), while regular slot and live-table players benefit most from casinos maintaining 0–48 hour cashout records and fair 30x–35x bonus terms.'
        }
    ],
    'high-roller-casinos-extra': [],
    'mobile-casinos': [
        {
            title: 'Mobile Browser HTML5 vs Native Casino Apps',
            content: 'Today over 80% of online casino sessions happen on smartphones. Modern operators build mobile-first HTML5 lobbies directly in Safari and Chrome with one-thumb navigation, Apple Pay / Google Pay / biometric wallet funding, and full live-dealer HD streaming without requiring heavy App Store downloads.\n\nWe test mobile casinos on 4G connections for cashier stability, portrait-mode slot performance, and live chat accessibility.'
        },
        {
            title: 'Mobile Safety & Data Tips',
            content: 'Always log into mobile casinos over private connections or trusted mobile data rather than unencrypted public Wi-Fi, enable two-factor authentication (2FA) where offered, and use built-in session timers.'
        }
    ],
    'online-casino': [
        {
            title: 'Comparing Top Rated Online Casinos in 2026',
            content: 'With hundreds of online casinos competing for players, headline welcome bonuses rarely tell the full story. Two casinos advertising "100% up to €500" can offer completely different real value depending on whether wagering applies only to the bonus (35x B) or to deposit plus bonus combined (35x D+B).\n\nUse our side-by-side ratings, license badges, withdrawal speed records, and interactive Wagering Calculator to compare true payout reliability before creating an account.'
        },
        {
            title: 'Checklist Before Your First Deposit',
            content: 'Confirm three items on every review page before playing: your country is listed as eligible, your preferred withdrawal method supports cashouts (not deposit-only), and the operator holds a live verifiable gaming license.'
        }
    ],
    'newest-casino': [
        {
            title: 'Pros and Risks of Newly Launched Casinos',
            content: 'New casinos launched in 2025 and 2026 compete aggressively with modern dark-mode lobbies, crypto integrations, gamified loyalty missions, and larger welcome match percentages. Because newer brands have shorter complaint histories, operator pedigree matters even more: verify whether the parent company already runs reputable sister sites with clean payout records.\n\nStart with a modest test deposit ($20–$50), test a small withdrawal early, and monitor support responsiveness before scaling play.'
        },
        {
            title: 'Vetting New 2026 Casino Launches',
            content: 'Every newly added casino on Casino Reviews Book undergoes license validation, T&C fine-print review, and cashier inspection before receiving a public score.'
        }
    ],
    'certified-casino': [
        {
            title: 'What Our Certified Casino Status Requires',
            content: 'Casinos marked Certified meet stricter editorial benchmarks for transparent licensing disclosure, clear bonus rules without predatory hidden traps, responsive 24/7 support options, and accessible responsible gambling controls including deposit caps and self-exclusion.\n\nNo operator can purchase Certified status—our analysts update scores whenever terms, ownership, or withdrawal reliability change.'
        },
        {
            title: 'Independent RNG & Fairness Audits',
            content: 'Look for games supplied by audited studios (tested by eCOGRA, iTech Labs, or GLI) and published RTP ranges inside each game info menu.'
        }
    ],
    'welcome-bonuses': [
        {
            title: 'How Casino Welcome Bonuses & Wagering Actually Work',
            content: 'A welcome bonus multiplies your initial deposit (typically 100%–200% plus free spins), but bonus funds remain locked until you satisfy the wagering requirement (commonly 30x–40x). Always verify whether wagering applies to the bonus alone or Deposit + Bonus, as that doubles playthrough volume.\n\nCheck maximum bet caps (commonly $5 per spin), game weighting (slots 100%, blackjack/roulette 5%–10%), and expiry deadlines (7–30 days) before opting in.'
        },
        {
            title: 'Maximizing Expected Value Without Breaching Terms',
            content: 'Never exceed max-bet caps while a bonus is active, avoid excluded high-volatility jackpots listed in bonus terms, and calculate exact rollover needed before claiming multi-tier packages.'
        }
    ],
    'casino-bonuses': [
        {
            title: 'Comparing Match Deposits, Free Spins & Cashback Deals',
            content: 'Casino bonuses fall into three main value profiles: first-deposit match packages for boosted starting bankrolls, free spin bundles for trying specific slots with capped risk, and weekly cashback offers returning 5%–15% of net losses with low or zero playthrough.\n\nRead full offer terms on every casino card and test expected playthrough costs using our Wagering & EV Calculator.'
        },
        {
            title: 'Smart Bonus Etiquette',
            content: 'Opt into one promotion at a time, confirm promo codes where required, and complete KYC checks early so converted bonus winnings withdraw smoothly.'
        }
    ],
};
async function main() {
    const casinos = await prisma_1.prisma.casino.findMany({
        where: { status: 'active' },
        orderBy: [{ ranking_order: 'asc' }, { created_at: 'desc' }],
        include: {
            bonuses: { orderBy: { sort_order: 'asc' } },
            payment_methods: true,
            languages: true,
            pros: true,
            cons: true,
            categories: { include: { category: true } },
        },
    });
    console.log(`Found ${casinos.length} active casinos.`);
    const PRIORITY_SLUGS = new Set([
        'spinit-casino',
        'betwest-casino',
        'inetbet-casino',
        'instant-casino',
        '1red-casino',
        'party-spinz-casino',
        '777-casino',
    ]);
    let casinosUpdated = 0;
    for (let i = 0; i < casinos.length; i++) {
        const c = casinos[i];
        const editor = EDITORS[i % EDITORS.length];
        const updateData = {};
        if (!c.editor_name) {
            updateData.editor_name = editor.name;
            updateData.editor_position = editor.position;
            updateData.editor_experience_years = editor.years;
        }
        const ev = (c.editor_view || '').trim();
        if (!ev || ev.startsWith('http://') || ev.startsWith('https://') || wordCount(ev) < 35) {
            updateData.editor_view = buildEditorVerdict(c);
        }
        const ovWords = wordCount(c.overview);
        // Keep 777-casino (~1052w), rolletto, lokicasino if already >= 380 words; upgrade all thin casinos & priority 6
        if ((PRIORITY_SLUGS.has(c.slug || '') && ovWords < 450) || ovWords < 350) {
            updateData.overview = buildPriorityOverview(c);
        }
        if (Object.keys(updateData).length > 0) {
            await prisma_1.prisma.casino.update({
                where: { id: c.id },
                data: updateData,
            });
            casinosUpdated++;
        }
    }
    console.log(`Updated ${casinosUpdated} casinos (editor metadata, cleaned URLs in editor_view, enriched overviews).`);
    // 2. Populate empty/key categories using real casino attributes
    const allCats = await prisma_1.prisma.casinoCategory.findMany({
        include: { _count: { select: { casinos: true, content_sections: true } } },
    });
    const catBySlug = new Map(allCats.map((cat) => [cat.slug, cat]));
    const fastCasinos = casinos.filter((c) => /instant|hour|0-24|15 min/i.test(c.withdrawal_time || ''));
    const certifiedOrHigh = casinos.filter((c) => c.featured || c.certified_casino || Number(c.rating || 0) >= 4.5);
    const lowDep = casinos.filter((c) => c.minimum_deposit !== null && Number(c.minimum_deposit) <= 20);
    const licensed = casinos.filter((c) => cleanStr(c.license_authority) !== '');
    const cryptoCasinos = casinos.filter((c) => c.crypto_supported || (c.bonuses || []).some((b) => /btc|crypto/i.test(b.title || b.amount || '')));
    const withBonuses = casinos.filter((c) => (c.bonuses || []).length > 0);
    const withFreeSpins = casinos.filter((c) => (c.bonuses || []).some((b) => /spin|fs/i.test(`${b.title} ${b.amount}`)));
    const categoryAssignments = {
        'high-roller-casinos': certifiedOrHigh.slice(0, 24),
        'real-money-casinos': casinos,
        'fast-withdrawal-casinos': fastCasinos.length > 0 ? fastCasinos : casinos.slice(0, 25),
        'best-payout-casinos': casinos.filter((c) => Number(c.rating || 0) >= 4.5),
        'low-deposit-casinos': lowDep.length > 0 ? lowDep : casinos.slice(0, 30),
        'licensed-casinos': licensed,
        'trusted-casinos': certifiedOrHigh,
        'live-dealer-casinos': casinos.slice(0, 30),
        'instant-play-casinos': casinos.slice(0, 35),
        'welcome-bonuses': withBonuses,
        'deposit-bonuses': withBonuses,
        'free-spins-bonuses': withFreeSpins.length > 0 ? withFreeSpins : withBonuses.slice(0, 20),
        'latest-bonuses': withBonuses.slice(0, 25),
        'casino-bonuses': withBonuses,
        'crypto-bonuses': cryptoCasinos,
        'crypto-casinos': cryptoCasinos,
    };
    let mappingsAdded = 0;
    for (const [slug, list] of Object.entries(categoryAssignments)) {
        const cat = catBySlug.get(slug);
        if (!cat || list.length === 0)
            continue;
        // Populate only if empty (or top-up high-roller/fast-withdrawal if currently 0)
        if (cat._count.casinos === 0) {
            const res = await prisma_1.prisma.casinoCategoryMapping.createMany({
                data: list.map((cas) => ({ casino_id: cas.id, category_id: cat.id })),
                skipDuplicates: true,
            });
            mappingsAdded += res.count;
            console.log(`Mapped ${res.count} casinos to category "${slug}"`);
        }
    }
    console.log(`Total new category mappings created: ${mappingsAdded}`);
    // 3. Add Category Content Sections for top hubs where empty
    let sectionsAdded = 0;
    for (const [slug, sections] of Object.entries(CATEGORY_GUIDES)) {
        if (!sections.length)
            continue;
        const cat = catBySlug.get(slug);
        if (!cat)
            continue;
        if (cat._count.content_sections === 0) {
            for (let idx = 0; idx < sections.length; idx++) {
                await prisma_1.prisma.casinoCategoryContentSection.create({
                    data: {
                        category_id: cat.id,
                        title: sections[idx].title,
                        content: sections[idx].content,
                        sort_order: idx + 1,
                    },
                });
                sectionsAdded++;
            }
            console.log(`Added ${sections.length} content sections to "${slug}"`);
        }
    }
    console.log(`Total category content sections added: ${sectionsAdded}`);
    // 4. Clean default generic author_name on published Guides if still "Casino Expert"
    const guideAuthorsUpdated = await prisma_1.prisma.guide.updateMany({
        where: { OR: [{ author_name: null }, { author_name: 'Casino Expert' }] },
        data: { author_name: 'James Hawthorne' },
    });
    console.log(`Updated author_name on ${guideAuthorsUpdated.count} guides.`);
}
main()
    .catch((e) => {
    console.error('Enrichment script failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma_1.prisma.$disconnect();
});
//# sourceMappingURL=enrichSeoContent.js.map