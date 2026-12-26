"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("../prisma");
const categoryProfilesCasinosAndBonuses_1 = require("./categoryProfilesCasinosAndBonuses");
const categoryProfilesGamesAndBetting_1 = require("./categoryProfilesGamesAndBetting");
const ALL_PROFILES = {
    ...categoryProfilesCasinosAndBonuses_1.CASINO_AND_BONUS_PROFILES,
    ...categoryProfilesGamesAndBetting_1.GAMES_AND_BETTING_PROFILES,
};
function wordCount(text) {
    if (!text)
        return 0;
    return text.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
}
function clean(val) {
    const s = (val || '').trim();
    if (!s)
        return '';
    const low = s.toLowerCase();
    if (low === 'n/a' || low === 'null' || low === 'undefined' || low === 'none')
        return '';
    return s.replace(/https?:\/\/\S+/gi, '').replace(/\s+/g, ' ').trim();
}
function detectVertical(slug) {
    if (slug.includes('-by-'))
        return 'directory';
    if (slug.includes('bonus') || slug.includes('no-deposit') || slug.includes('free-spins') || slug.includes('cashback')) {
        return 'bonus';
    }
    if (slug.includes('bet') ||
        slug.includes('sports') ||
        slug.includes('odds') ||
        slug.includes('live-scores') ||
        slug.includes('world-cup') ||
        slug.includes('competitions') ||
        slug.includes('prediction')) {
        return 'betting';
    }
    if (slug.includes('game') ||
        slug.includes('slot') ||
        slug.includes('poker') ||
        slug.includes('bingo') ||
        slug.includes('blackjack') ||
        slug.includes('roulette') ||
        slug.includes('craps') ||
        slug.includes('baccarat') ||
        slug.includes('lottery') ||
        slug === 'video') {
        return 'game';
    }
    return 'casino';
}
function buildFallbackProfile(slug, name, vertical) {
    return {
        titles: [
            `How ${name} Works for Players in 2026 & 2027`,
            `Key Rules, Payout Math & Verification Standards for ${name}`,
            `How Our Analysts Evaluate ${name} Options`,
            `Smart Player Checklist Before Using ${name}`,
        ],
        intro: `${name} brings together verified operators and structured comparison criteria tailored specifically around ${name.toLowerCase()} play. Instead of relying on broad homepage headlines, reviewing licensing transparency, payout consistency, and real promotional math side by side gives players clear control over risk and expected value.\n\nWhether you prioritize instant digital banking, transparent game RTPs, or manageable rollover limits, inspecting the finer details before registering protects your bankroll.`,
        mechanics: `Understanding the underlying terms inside ${name.toLowerCase()} prevents surprise delays when withdrawing profits. Always verify qualifying minimum deposit limits, maximum single-bet caps during active bonus play, and how specific titles contribute toward playthrough obligations.\n\nComparing true return percentages, currency support, and processing timeframes across multiple audited brands makes spotting fair offers effortless.`,
        audit: `Our editorial team reviews ${name.toLowerCase()} platforms across verifiable licensing records, cashier breadth, customer service accuracy, mobile compatibility, and clear Terms & Conditions without hidden withdrawal traps.`,
        strategy: `Set a dedicated entertainment budget before starting any session, complete identity verification proactively right after registration, and confirm your preferred withdrawal method supports payouts back to the same account.`,
    };
}
function buildLiveCategoryContext(categoryName, slug, mappedCasinos, vertical, idx) {
    const active = mappedCasinos.filter((c) => c.status === 'active');
    if (active.length === 0) {
        const preListingGuidance = {
            directory: [
                `Inside our ${categoryName} directory hub, listings are structured so players can jump straight from high-level regional or banking filters into detailed individual operator audits. Before choosing any brand from a directory comparison, cross-check three essentials: verifiable regulatory standing in your country, fee-free deposit and payout rails in your local currency, and clear bonus terms without hidden max-win traps.`,
                `Because payment processors, licensing rules, and software studio permissions evolve quarterly across regions, our research desk continually updates ${categoryName.toLowerCase()} metadata—tracking local currency support (USD, EUR, GBP, CAD, AUD, NZD), KYC turnaround expectations, and direct responsible gambling controls across every reviewed operator.`
            ],
            bonus: [
                `When evaluating ${categoryName.toLowerCase()} campaigns across international operators, our analysts never rank offers solely by headline match size or advertised spin count. Instead, we benchmark each deal on effective playthrough exposure (Bonus-only vs Deposit+Bonus combined), maximum single-bet ceilings, eligible slot lists, and realistic expiry windows so players can spot genuine +EV value cleanly.`,
                `Even when promotional calendars rotate between seasonal peaks, you can evaluate any ${categoryName.toLowerCase()} offer objectively in seconds: verify your payment method qualifies (many deals exclude Skrill or Neteller), confirm whether bonus cash is non-sticky, and test the exact wagering requirement inside our Bonus Wagering & EV Calculator.`
            ],
            game: [
                `Evaluating ${categoryName.toLowerCase()} options requires looking past lobby artwork to inspect software studio integrity, certified lab testing (eCOGRA, GLI, iTech Labs), minimum/maximum stake flexibility, and transparent in-game RTP disclosure. Independent testing ensures every digital deal, spin, or roll follows audited mathematical probability.`,
                `Before playing ${categoryName.toLowerCase()} titles for real money, sample mechanics in free demo mode where available, inspect whether bonus play restricts certain high-RTP or progressive variants, and select licensed operators offering fast withdrawal turnaround and transparent round-history logs.`
            ],
            betting: [
                `Assessing ${categoryName.toLowerCase()} options comes down to measurable pricing edge, settlement transparency, and banking dependability. Tighter bookmaker margins (2%–4% on major leagues versus 7%+ on inflated recreational books), clear overtime/void grading rules, and reliable e-wallet or crypto settlements matter far more over time than flashy one-day odds boosts.`,
                `Before locking serious action inside ${categoryName.toLowerCase()} markets, verify sportsbook licensing credentials, confirm whether Cash Out or Bet Builder markets restrict promotional qualification, and track your picks in flat 1%–2% bankroll units rather than chasing parlay spikes.`
            ],
            casino: [
                `Operators considered for our ${categoryName} hub undergo strict baseline vetting before earning active placement: live verifiable gaming licenses, clear Terms & Conditions free of arbitrary confiscation clauses, responsive 24/7 support desks, and documented payout speeds across cards, e-wallets, and crypto.`,
                `Players browsing ${categoryName.toLowerCase()} brands should pair operator audits with early KYC verification—uploading government ID and proof of address immediately after signup prevents compliance queues when withdrawing larger wins.`
            ],
        };
        return preListingGuidance[vertical].join('\n\n');
    }
    const topNames = active
        .slice(0, 4)
        .map((c) => clean(c.name))
        .filter(Boolean);
    const licenses = Array.from(new Set(active.map((c) => clean(c.license_authority)).filter(Boolean))).slice(0, 4);
    const minDeps = active
        .map((c) => (c.minimum_deposit !== null && c.minimum_deposit !== undefined ? Number(c.minimum_deposit) : null))
        .filter((n) => n !== null && !Number.isNaN(n) && n > 0);
    const minDepDisplay = minDeps.length ? `$${Math.min(...minDeps)}` : '$10';
    const cryptoCount = active.filter((c) => c.crypto_supported).length;
    const payouts = Array.from(new Set(active.map((c) => clean(c.withdrawal_time)).filter(Boolean))).slice(0, 3);
    const avgRating = (active.reduce((sum, c) => sum + (c.rating ? Number(c.rating) : 4.5), 0) / active.length).toFixed(1);
    const openings = [
        `Currently, our ${categoryName} index tracks ${active.length} active audited casino${active.length === 1 ? '' : 's'}—including ${topNames.join(', ')}—holding an average editorial score of ${avgRating}/5.`,
        `Across our database today, ${active.length} verified operator${active.length === 1 ? '' : 's'} qualify for ${categoryName} placement (led by ${topNames.join(', ')}), carrying an average expert score of ${avgRating}/5.`,
        `Our live ${categoryName} roster currently spans ${active.length} reviewed platform${active.length === 1 ? '' : 's'} such as ${topNames.join(', ')}, maintaining an average audit score of ${avgRating}/5.`,
        `At present, ${active.length} active online casino${active.length === 1 ? '' : 's'} appear in our ${categoryName} comparison—featuring ${topNames.join(', ')}—with a combined editorial average of ${avgRating}/5.`,
    ];
    const licensePart = licenses.length
        ? `Licensing oversight represented in this group spans ${licenses.join(', ')}, while entry deposits begin as low as ${minDepDisplay}.`
        : `Entry deposits across listed sites begin around ${minDepDisplay} under documented international gaming oversight.`;
    const bankingPart = `${cryptoCount > 0
        ? `${cryptoCount} of the ${active.length} listed operator${active.length === 1 ? '' : 's'} support cryptocurrency deposits alongside traditional fiat cards and e-wallets`
        : 'Listed cashiers rely primarily on verified bank cards, regional transfers, and digital e-wallets'}${payouts.length ? `, with stated withdrawal timelines covering ${payouts.join(', ')}` : ''}.`;
    return `${openings[idx % openings.length]} ${licensePart} ${bankingPart}`;
}
function buildDeepStrategyAddendum(categoryName, vertical, idx) {
    const bankrollRules = {
        casino: [
            `Step-by-Step Selection Workflow: Compare at least three operators in ${categoryName} before registering—checking minimum cashout floors, weekly withdrawal caps, and whether live chat responds clearly on KYC document rules. Keep single-session deposits strictly inside disposable entertainment budgets.`,
            `Long-Term Account Protection: Enable two-factor authentication (2FA), avoid sharing devices or payment accounts with household members, and download screenshots of active promotional terms before making qualifying deposits.`
        ],
        bonus: [
            `Pre-Claim Mathematical Check: Before clicking Claim on any ${categoryName} offer, run the exact deposit amount, match rate, rollover base (Bonus vs Deposit+Bonus), and slot RTP through our Bonus Wagering & EV Calculator. Never assume a bigger percentage automatically yields higher cashout odds.`,
            `Clean Playthrough Execution: Stay strictly below stated max-bet limits ($5/spin is common), avoid excluded progressive jackpots or feature buys during active wagering, and complete KYC checks prior to requesting your first converted cashout.`
        ],
        game: [
            `Session Pacing & Edge Control: Inside ${categoryName} lobbies, separate entertainment sessions from bonus-clearing sessions. Check exact game RTP inside the paytable help menu before risking real cash, and size individual stakes at 1% or less of your session budget so normal variance swings never force emotional chasing.`,
            `Fair Play Verification: Stick exclusively to audited software studios tested by GLI, eCOGRA, or iTech Labs, log round IDs if any mobile disconnection occurs mid-feature, and withdraw partial profits periodically.`
        ],
        betting: [
            `Price Shopping & Line Discipline: Even small odds differences (-108 vs -115) compound dramatically across 100+ wagers in ${categoryName}. Compare multiple verified books before kickoff, read extra-time and void settlement rules carefully, and avoid bloating parlays purely to chase lottery payouts.`,
            `Record Keeping & Staking Control: Track every wager using consistent 1%–2% flat units rather than variable emotional stakes, take cooling-off breaks after variance swings, and treat sports betting strictly as paid entertainment.`
        ],
        directory: [
            `How to Narrow Options Fast: Use our ${categoryName} filters alongside individual review pages to shortlist operators matching your exact country, currency, and fastest preferred payout method—eliminating guesswork before registering.`,
            `Verification & Responsible Limits: Confirm regional availability in the cashier prior to funding, upload verification documents right after signup, and utilize deposit limits, session timers, and self-exclusion tools whenever needed.`
        ],
    };
    const extraSafety = [
        `Responsible Play Reminder: Gambling outcomes always carry mathematical house edge and short-term variance; never wager borrowed funds or money reserved for living expenses, configure deposit limits or session timers inside your account menu, and reach out to confidential support organizations whenever play stops feeling fun.`,
        `Ongoing Editorial Updates: Terms, cashier fees, minimum deposits, bonus rollover multipliers, and regional licensing change regularly—bookmark this ${categoryName} hub, compare verified operator cards side by side, and re-check individual casino reviews before making any fresh deposit.`,
        `Transparency Standard: Casino Reviews Book evaluates operators independently using objective payout, licensing, and bonus-math criteria; commercial affiliate partnerships never alter our factual audit scores, minimum-deposit disclosures, or player safety warnings across any listed category.`,
        `Player Verification Tip: Keeping matching legal details across your casino profile, bank card or digital wallet, and government photo ID guarantees smooth compliance checks, eliminates preventable withdrawal holds, and keeps long-term account access uninterrupted.`,
    ];
    return `${bankrollRules[vertical].join('\n\n')}\n\n${extraSafety[idx % extraSafety.length]}`;
}
function buildSectionExpansion(name, vertical, idx) {
    const s1ByVertical = {
        casino: [
            `When choosing between competing ${name} platforms, experienced players examine how operator rules behave under real withdrawal pressure rather than relying on homepage promotions. Key differentiators include corporate ownership reputation, clarity of KYC document requests, transparent maximum cashout ceilings, and consistent customer support availability across live chat and email.`,
            `Rather than evaluating ${name.toLowerCase()} brands on welcome banner size alone, our guide breaks down underlying licensing accountability, minimum deposit entry thresholds, cashier settlement speed, responsible play controls, and mobile usability so you can pick operators built for dependable, uninterrupted long-term play without surprise fine print.`
        ],
        bonus: [
            `In ${name.toLowerCase()} comparisons, headline percentages tell less than half the story. Real expected value depends on how wagering multipliers interact with qualifying deposit size, eligible game weighting, non-sticky versus sticky wallet ordering, and maximum cashout rules enforced at withdrawal.`,
            `Players comparing ${name.toLowerCase()} offers side by side should prioritize transparent rollover formulas over raw promotional size—small structural differences in wagering rules, max-bet caps, and game contribution weights regularly swing expected player return by more than 50% across typical sessions.`
        ],
        game: [
            `Across ${name.toLowerCase()} lobbies, understanding mathematical return (RTP), hit frequency, and table rule variations transforms casual play into informed bankroll management. Even subtle rule adjustments—such as 3:2 versus 6:5 blackjack payouts or single-zero versus double-zero roulette wheels—dramatically affect long-term session cost.`,
            `Selecting top-tier ${name.toLowerCase()} releases starts with verifying audited software studios, testing mechanics in free demo modes where permitted, inspecting published volatility profiles, and picking stake levels proportionate to your total entertainment budget before wagering real money.`
        ],
        betting: [
            `Navigating ${name.toLowerCase()} markets profitably depends on price discipline, reliable live data feeds, clear void/settlement policies, and fast cashier access. Even a half-point or minor decimal price improvement compounds significantly across a full season of wagers.`,
            `Comparing ${name.toLowerCase()} platforms across odds margins, mobile betslip stability, payment flexibility, high-limit market depth, and transparent settlement rules gives bettors a cleaner, lower-margin foundation before placing opening pre-match or in-play stakes.`
        ],
        directory: [
            `Using our ${name} directory lets players filter verified operators by the exact practical constraints that govern real-money play—including local currency availability, regional banking acceptance, licensed territory compliance, and studio software permissions.`,
            `Because regional payment networks, regulatory policies, tax rules, and bonus allowances vary widely across borders, starting from a structured ${name.toLowerCase()} index saves hours of trial-and-error signups and prevents avoidable cashier rejections or payout delays.`
        ],
    };
    const s2ByVertical = {
        casino: [
            `From a practical compliance perspective, keep three safeguards in mind before depositing at any ${name.toLowerCase()} site: confirm bidirectional banking so your deposit method also supports cashouts, review standard weekly or monthly withdrawal ceilings, and save copies of promotional terms on the exact day you opt in. Proactive verification protects your bankroll against unexpected payout holds and keeps support escalation clear.`
        ],
        bonus: [
            `Also pay close attention to technical disqualification clauses: breaching maximum single-bet limits ($5/spin is common), placing bets on excluded progressive slots or zero-contribution table games while a bonus is active, or claiming multiple promos simultaneously can void converted winnings. Checking bonus meter progress inside your cashier before switching games avoids accidental forfeitures.`
        ],
        game: [
            `Always check the in-game info or paytable menu before placing real stakes to verify the active RTP configuration, minimum/maximum chip limits, and whether playing with active bonus funds restricts feature buys or lowers rollover contribution percentages. Confirming exact payout tables beforehand ensures game volatility aligns smoothly with your session budget.`
        ],
        betting: [
            `Always inspect sport-specific grading rules prior to confirming a slip—especially 90-minute versus overtime settlement on soccer markets, tennis retirement void thresholds, and whether using Cash Out disqualifies bets from promotional rollover. Reading market rules carefully eliminates surprises when close finishes or postponed fixtures occur.`
        ],
        directory: [
            `Never use VPN connections to bypass regional blocks shown in directory tables—mismatching IP locations and government ID addresses during KYC verification routinely triggers frozen balances under standard operator compliance terms. Always verify domestic currency support and eligible banking channels before registering an account.`
        ],
    };
    const v1 = s1ByVertical[vertical];
    const v2 = s2ByVertical[vertical];
    return {
        s1: v1[idx % v1.length],
        s2: `${v2[0]} When comparing ${name.toLowerCase()} options side by side, small structural details—such as rounding rules, maximum withdrawal ceilings, payment-method exclusions, and jurisdiction-specific terms—often separate dependable long-term platforms from short-lived marketing clones.`,
    };
}
function buildSectionsForCategory(category, idx) {
    const slug = category.slug;
    const name = clean(category.name) || slug.replace(/-/g, ' ');
    const vertical = detectVertical(slug);
    const profile = ALL_PROFILES[slug] || buildFallbackProfile(slug, name, vertical);
    const expansion = buildSectionExpansion(name, vertical, idx);
    const liveContext = buildLiveCategoryContext(name, slug, category.casinos.map((m) => m.casino).filter(Boolean), vertical, idx);
    const strategyAddendum = buildDeepStrategyAddendum(name, vertical, idx);
    const sec1Content = `${profile.intro}\n\n${expansion.s1}`;
    const sec2Content = `${profile.mechanics}\n\n${expansion.s2}`;
    const sec3Content = `${profile.audit}\n\n${liveContext}\n\nOur editorial rating rubric prioritizes verifiable regulatory disclosures, clear bonus terms without retroactive withdrawal clauses, audited game RTP transparency, and reliable payout turnaround times across supported payment channels. Consistent verification standards allow players to compare platforms fairly before registering or funding an account.`;
    const sec4Content = `${profile.strategy}\n\n${strategyAddendum}`;
    const sections = [
        { title: profile.titles[0], content: sec1Content, sort_order: 1 },
        { title: profile.titles[1], content: sec2Content, sort_order: 2 },
        { title: profile.titles[2], content: sec3Content, sort_order: 3 },
        { title: profile.titles[3], content: sec4Content, sort_order: 4 },
    ];
    const totalWords = sections.reduce((sum, s) => sum + wordCount(`${s.title} ${s.content}`), 0);
    if (totalWords < 500) {
        throw new Error(`Category ${slug} only generated ${totalWords} words (< 500)!`);
    }
    return sections;
}
async function main() {
    const categories = await prisma_1.prisma.casinoCategory.findMany({
        orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
        include: {
            casinos: {
                include: { casino: true },
            },
            content_sections: true,
        },
    });
    console.log(`Found ${categories.length} categories.`);
    let updated = 0;
    let fallbackCount = 0;
    let minWords = Infinity;
    let maxWords = 0;
    const fallbackSlugs = [];
    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        if (!ALL_PROFILES[cat.slug]) {
            fallbackCount++;
            fallbackSlugs.push(cat.slug);
        }
        const sections = buildSectionsForCategory(cat, i);
        const totalWords = sections.reduce((sum, s) => sum + wordCount(`${s.title} ${s.content}`), 0);
        if (totalWords < minWords)
            minWords = totalWords;
        if (totalWords > maxWords)
            maxWords = totalWords;
        await prisma_1.prisma.$transaction(async (tx) => {
            await tx.casinoCategoryContentSection.deleteMany({
                where: { category_id: cat.id },
            });
            await tx.casinoCategoryContentSection.createMany({
                data: sections.map((sec) => ({
                    category_id: cat.id,
                    title: sec.title,
                    content: sec.content,
                    sort_order: sec.sort_order,
                })),
            });
        });
        updated++;
    }
    console.log(JSON.stringify({
        categoriesUpdated: updated,
        customProfileMatches: updated - fallbackCount,
        fallbackCount,
        fallbackSlugs,
        minWordsPerCategory: minWords,
        maxWordsPerCategory: maxWords,
    }, null, 2));
}
main()
    .catch((err) => {
    console.error(err);
    process.exit(1);
})
    .finally(async () => {
    await prisma_1.prisma.$disconnect();
});
//# sourceMappingURL=enrichCategoryGuides.js.map