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
    if (!s)
        return fallback;
    const lower = s.toLowerCase();
    if (lower === 'n/a' || lower === 'null' || lower === 'none' || lower === 'undefined') {
        return fallback;
    }
    return s.replace(/https?:\/\/\S+/gi, '').replace(/\s+/g, ' ').trim() || fallback;
}
function plural(count, singular, pluralWord = `${singular}s`) {
    return `${count} ${count === 1 ? singular : pluralWord}`;
}
function formatNames(items, maxShow, fallback) {
    const unique = Array.from(new Set(items.map((x) => cleanStr(x)).filter(Boolean)));
    if (unique.length === 0)
        return fallback;
    const sliced = unique.slice(0, maxShow);
    if (sliced.length === 1)
        return sliced[0];
    return `${sliced.slice(0, -1).join(', ')} and ${sliced[sliced.length - 1]}`;
}
function formatBulletPhraseList(items, maxShow) {
    const unique = Array.from(new Set(items
        .map((x) => cleanStr(x).replace(/[.!]+$/, ''))
        .filter(Boolean))).slice(0, maxShow);
    if (unique.length === 0)
        return '';
    if (unique.length === 1)
        return unique[0];
    return unique.join('; ');
}
function buildBonusParagraph(c, name) {
    const bonuses = (c.bonuses || []).filter((b) => cleanStr(b.title || b.amount));
    const providers = (c.game_providers || []).map((p) => p.provider_name).filter(Boolean);
    const gameTypes = (c.game_types || []).map((g) => g.game_type?.name).filter(Boolean);
    let bonusSentence;
    if (bonuses.length > 0) {
        const primary = bonuses[0];
        const headline = cleanStr(primary.amount || primary.title, 'the current welcome package');
        const wag = cleanStr(primary.wagering_requirement);
        const minDep = cleanStr(primary.min_deposit);
        const rawSecondary = bonuses[1] ? cleanStr(bonuses[1].amount || bonuses[1].title) : '';
        const secondary = rawSecondary &&
            rawSecondary.toLowerCase() !== headline.toLowerCase() &&
            rawSecondary.toLowerCase() !== 'welcome bonus'
            ? rawSecondary
            : '';
        const wagPhrase = wag
            ? /wagering|rollover|playthrough/i.test(wag)
                ? ` (${wag})`
                : ` carrying ${wag} wagering terms`
            : '';
        bonusSentence = `From a promotional standpoint, ${name} advertises ${headline}${wagPhrase}${minDep ? ` from a ${minDep} qualifying deposit` : ''}${secondary ? `, alongside ${secondary}` : ''}.`;
    }
    else {
        bonusSentence = `From a promotional standpoint, ${name} focuses on straightforward bankroll play and periodic rotating player incentives rather than oversized multi-tier bonus lock-ins.`;
    }
    const providerSentence = providers.length > 0
        ? `Its software lobby pulls from ${plural(providers.length, 'verified studio integration')}, including ${formatNames(providers, 4, 'recognized slot and table developers')}${gameTypes.length > 0 ? `, spanning ${formatNames(gameTypes, 4, 'video slots and classic table formats')}` : ''}.`
        : `Players looking across the game catalog should confirm exact studio availability in their country inside the lobby before depositing, paying close attention to game contribution weighting during active bonus rounds.`;
    const verticalExtras = [];
    if (c.live_casino)
        verticalExtras.push('live dealer tables with real-time streaming');
    if (c.sports_betting)
        verticalExtras.push('an integrated sportsbook wallet');
    if (c.mobile_friendly !== false)
        verticalExtras.push('responsive HTML5 browser play across iOS and Android');
    const verticalLine = verticalExtras.length > 0
        ? `The platform rounds out its entertainment mix with ${verticalExtras.join(', ')}. Before activating any match offer, always verify maximum single-spin bet limits and check whether rollover applies solely to the bonus or to deposit plus bonus combined.`
        : `Before activating any promotional balance, review maximum single-spin bet limits, game contribution percentages, and expiry rules so converted winnings remain fully eligible for withdrawal.`;
    return `${bonusSentence} ${providerSentence} ${verticalLine}`;
}
function buildBankingParagraph(c, name) {
    const paymentNames = (c.payment_methods || []).map((m) => m.method_name).filter(Boolean);
    const currencies = (c.currencies || []).map((cur) => cur.currency_code).filter(Boolean);
    const languages = (c.languages || []).map((l) => l.language_name).filter(Boolean);
    const countriesCount = (c.available_countries || []).length;
    const minDep = c.minimum_deposit !== null && c.minimum_deposit !== undefined ? `$${Number(c.minimum_deposit)}` : '$20';
    const payout = cleanStr(c.withdrawal_time, '24–48 hours');
    const support = Array.isArray(c.support_methods) && c.support_methods.length > 0
        ? c.support_methods.map((s) => cleanStr(s)).filter(Boolean).join(' and ')
        : 'live chat and email support';
    const cashierDetail = paymentNames.length > 0
        ? `${name} supports ${plural(paymentNames.length, 'cashier option')} including ${formatNames(paymentNames, 5, 'cards and digital wallets')}, opening access from a ${minDep} minimum deposit.`
        : `${name} handles account funding via standard regional banking rails starting around ${minDep}, with available deposit and payout methods displayed dynamically by location inside the cashier.`;
    const payoutDetail = c.crypto_supported
        ? `Cryptocurrency support provides a notably faster alternative to legacy card refunds or Swift wires, while stated withdrawal timeframes average ${payout} once routine identity screening clears.`
        : `Standard fiat withdrawal requests generally target ${payout} after routine KYC verification, making early document submission helpful for avoiding first-cashout bottlenecks.`;
    const localeParts = [];
    if (currencies.length > 0)
        localeParts.push(`${plural(currencies.length, 'supported currency', 'supported currencies')} (${formatNames(currencies, 4, 'USD/EUR')})`);
    if (languages.length > 0)
        localeParts.push(plural(languages.length, 'interface language'));
    if (countriesCount > 0)
        localeParts.push(plural(countriesCount, 'verified eligible jurisdiction'));
    const localeLine = localeParts.length > 0
        ? `Localization spans ${localeParts.join(', ')}, backed by player assistance via ${support}.`
        : `Customer assistance operates through ${support} to handle cashier checks, bonus clarifications, and verification questions.`;
    return `${cashierDetail} ${payoutDetail} ${localeLine}`;
}
function buildSafetyAndConclusionParagraph(c, name, editor) {
    const pros = (c.pros || []).map((p) => cleanStr(p.content)).filter(Boolean);
    const cons = (c.cons || []).map((cn) => cleanStr(cn.content)).filter(Boolean);
    const tools = Array.isArray(c.gaming_tools) ? c.gaming_tools.map((t) => cleanStr(t)).filter(Boolean) : [];
    const rating = c.rating ? Number(c.rating) : 4.5;
    const ratingStr = `${rating.toFixed(1).replace(/\.0$/, '')}/5`;
    const prosList = formatBulletPhraseList(pros, 3);
    const consList = formatBulletPhraseList(cons, 2);
    const prosLine = prosList
        ? `Standout strengths noted in our review: ${prosList}.`
        : `Key positives observed include straightforward account onboarding, structured cashier limits, and transparent core terms.`;
    const consLine = consList
        ? `Main trade-offs to weigh before depositing: ${consList}.`
        : `At the same time, players should confirm regional country restrictions and review bonus expiry rules before committing larger deposits.`;
    const safetyLine = tools.length > 0
        ? `Responsible gaming safeguards documented on the platform include ${formatNames(tools, 4, 'deposit limits and self-exclusion options')}.`
        : `Account protection relies on encrypted HTTPS/TLS sessions, standard KYC/AML verification, and responsible play limit controls available on request.`;
    const verdictTone = rating >= 4.5
        ? `Overall, ${editor.name} (${editor.position}) rates ${name} at ${ratingStr} as a dependable pick for players prioritizing verified licensing, predictable banking windows, and transparent bonus rules.`
        : `Overall, ${editor.name} (${editor.position}) scores ${name} at ${ratingStr}, recommending a modest initial test deposit and early ID verification before scaling regular play.`;
    return `${prosLine} ${consLine} ${safetyLine} ${verdictTone}`;
}
function buildEditorView200Plus(c, editor, variant) {
    const name = cleanStr(c.name, 'This casino');
    const company = cleanStr(c.company_name, 'its registered operating group');
    const license = cleanStr(c.license_authority, 'an active international gaming license');
    const yearNote = c.established_year ? `established in ${c.established_year}` : 'active in the international iGaming market';
    const minDep = c.minimum_deposit !== null && c.minimum_deposit !== undefined ? `$${Number(c.minimum_deposit)}` : '$20';
    const payout = cleanStr(c.withdrawal_time, '24–48 hours');
    const ratingStr = c.rating ? `${Number(c.rating)}/5` : '4.5/5';
    const catNames = (c.categories || [])
        .map((m) => cleanStr(m.category?.name))
        .filter(Boolean)
        .slice(0, 3);
    const catContext = catNames.length > 0 ? ` across ${catNames.join(', ')} listings` : '';
    let intro;
    switch (variant % 4) {
        case 0:
            intro = `In our independent editorial audit of ${name}, ${yearNote} and managed by ${company}, the brand earned a ${ratingStr} overall score${catContext}. Operating under ${license} oversight, ${name} targets players seeking accessible entry thresholds from ${minDep} paired with structured ${payout} payout processing and clearly presented account policies.`;
            break;
        case 1:
            intro = `${name} enters our reviewed directory with a ${ratingStr} editorial verdict backed by hands-on checks of licensing, cashier transparency, and promotional rules. Run by ${company} under ${license} regulation (${yearNote}), the casino opens deposits from ${minDep} and advertises withdrawal turnaround windows around ${payout}${catContext}.`;
            break;
        case 2:
            intro = `Evaluated by our review desk for safety, payout speed, and everyday usability, ${name} achieves a ${ratingStr} rating${catContext}. Backed by ${company} and operating with ${license} credentials (${yearNote}), the platform pairs a ${minDep} starting deposit with ${payout} withdrawal expectations once account verification is completed.`;
            break;
        default:
            intro = `Our detailed inspection of ${name} (${yearNote}, operated by ${company}) awards the platform a ${ratingStr} review score under ${license} supervision. Designed for straightforward onboarding from ${minDep} and ${payout} cashout targets${catContext}, the site balances promotional depth with practical cashier controls.`;
            break;
    }
    const p2 = buildBonusParagraph(c, name);
    const p3 = buildBankingParagraph(c, name);
    const p4 = buildSafetyAndConclusionParagraph(c, name, editor);
    return [intro, p2, p3, p4].join('\n\n');
}
async function main() {
    const casinos = await prisma_1.prisma.casino.findMany({
        orderBy: [{ ranking_order: 'asc' }, { created_at: 'desc' }],
        include: {
            bonuses: { orderBy: { sort_order: 'asc' } },
            payment_methods: true,
            currencies: true,
            languages: true,
            game_providers: true,
            game_types: { include: { game_type: true } },
            pros: true,
            cons: true,
            available_countries: { include: { country: true } },
            categories: { include: { category: true } },
        },
    });
    console.log(`Loaded ${casinos.length} total casinos (all statuses).`);
    let updatedEditorView = 0;
    let updatedEditorMeta = 0;
    let preserved = 0;
    let minWordsAfter = Infinity;
    for (let i = 0; i < casinos.length; i++) {
        const c = casinos[i];
        const fallbackEditor = EDITORS[i % EDITORS.length];
        const existingName = cleanStr(c.editor_name);
        const existingPos = cleanStr(c.editor_position);
        const editor = {
            name: existingName || fallbackEditor.name,
            position: existingPos || fallbackEditor.position,
            years: c.editor_experience_years || fallbackEditor.years,
        };
        const updateData = {};
        if (!existingName || !existingPos || !c.editor_experience_years) {
            updateData.editor_name = editor.name;
            updateData.editor_position = editor.position;
            updateData.editor_experience_years = editor.years;
            updatedEditorMeta++;
        }
        const currentEv = (c.editor_view || '').trim();
        const hasRawUrl = /https?:\/\//i.test(currentEv);
        const currentWords = wordCount(currentEv);
        const refreshUnder400 = process.argv.includes('--refresh-under-400');
        const threshold = refreshUnder400 ? 400 : 200;
        let finalWords = currentWords;
        if (!currentEv || hasRawUrl || currentWords < threshold) {
            const generated = buildEditorView200Plus(c, editor, i);
            finalWords = wordCount(generated);
            if (finalWords < 200) {
                throw new Error(`Generated editor_view for ${c.slug} has only ${finalWords} words (< 200)!`);
            }
            updateData.editor_view = generated;
            updatedEditorView++;
        }
        else {
            preserved++;
        }
        if (finalWords < minWordsAfter)
            minWordsAfter = finalWords;
        if (Object.keys(updateData).length > 0) {
            await prisma_1.prisma.casino.update({
                where: { id: c.id },
                data: updateData,
            });
        }
    }
    console.log(JSON.stringify({
        totalCasinos: casinos.length,
        updatedEditorView,
        preserved200Plus: preserved,
        updatedEditorMeta,
        minWordsAcrossAllCasinos: minWordsAfter,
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
//# sourceMappingURL=enrichEditorViews.js.map