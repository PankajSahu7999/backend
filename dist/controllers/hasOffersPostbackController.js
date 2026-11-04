"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleTrackingRedirect = exports.getConversionAnalytics = exports.getCasinoConversions = exports.generateTrackingClick = exports.handlePostback = void 0;
const prisma_1 = require("../prisma");
/**
 * Handle incoming HasOffers postback requests
 * This endpoint receives conversion notifications from HasOffers networks
 */
const handlePostback = async (req, res) => {
    try {
        const params = { ...req.query, ...(req.body || {}) };
        const { transaction_id, offer_id, affiliate_id, aff_sub, aff_sub2, aff_sub3, aff_sub4, aff_sub5, payout, sale_amount, amount, // alternative parameter name for sale_amount
        revenue, // alternative parameter name for payout
        ip, user_agent, country, referring_url, status = 'approved', conversion_type = 'sale' } = params;
        // Support Moolzy & standard sub parameters (affclickid, click_id, clickid)
        const effectiveClickId = params.affclickid || params.click_id || params.clickid || aff_sub;
        // Validate required fields
        if (!transaction_id && !effectiveClickId) {
            return res.status(400).json({ error: 'Missing required field: transaction_id or affclickid/aff_sub' });
        }
        const effectiveTransactionId = transaction_id || effectiveClickId;
        // Parse numeric values
        const payoutValue = payout || revenue ? parseFloat((payout || revenue)) : null;
        const saleAmountValue = sale_amount || amount ? parseFloat((sale_amount || amount)) : null;
        // Find the click by effectiveClickId (affclickid or aff_sub)
        let click = null;
        if (effectiveClickId) {
            click = await prisma_1.prisma.hasOffersClick.findUnique({
                where: { click_id: effectiveClickId },
                include: { casino: true }
            });
        }
        // If no click found, try to find by transaction_id
        if (!click && transaction_id) {
            click = await prisma_1.prisma.hasOffersClick.findFirst({
                where: { transaction_id: transaction_id },
                include: { casino: true }
            });
        }
        // If still no click, we need to determine the casino from the offer_id
        let casino = null;
        let config = null;
        if (click) {
            casino = click.casino;
            config = await prisma_1.prisma.hasOffersPostbackConfig.findFirst({
                where: {
                    casino_id: casino.id,
                    offer_id: offer_id,
                    status: 'active'
                }
            });
        }
        else {
            // Try to find config by offer_id
            config = await prisma_1.prisma.hasOffersPostbackConfig.findFirst({
                where: {
                    offer_id: offer_id,
                    status: 'active'
                },
                include: { casino: true }
            });
            if (config) {
                casino = config.casino;
            }
        }
        if (!casino) {
            console.error(`Postback failed: No casino found for offer_id ${offer_id} and transaction_id ${effectiveTransactionId}`);
            return res.status(404).json({ error: 'Casino not found for this conversion' });
        }
        // Check if conversion already exists
        const existingConversion = await prisma_1.prisma.hasOffersConversion.findUnique({
            where: { transaction_id: effectiveTransactionId }
        });
        if (existingConversion) {
            // Update existing conversion
            const updatedConversion = await prisma_1.prisma.hasOffersConversion.update({
                where: { transaction_id: effectiveTransactionId },
                data: {
                    status: status,
                    payout: payoutValue,
                    sale_amount: saleAmountValue,
                    updated_at: new Date()
                }
            });
            return res.status(200).json({ success: true, conversion: updatedConversion, updated: true });
        }
        // Create new conversion
        const conversion = await prisma_1.prisma.hasOffersConversion.create({
            data: {
                config_id: config?.id,
                casino_id: casino.id,
                transaction_id: effectiveTransactionId,
                offer_id: offer_id || config?.offer_id || 'unknown',
                affiliate_id: affiliate_id || undefined,
                aff_sub: effectiveClickId || undefined,
                aff_sub2: aff_sub2 || undefined,
                aff_sub3: aff_sub3 || undefined,
                aff_sub4: aff_sub4 || undefined,
                aff_sub5: aff_sub5 || undefined,
                conversion_type: conversion_type,
                payout: payoutValue,
                sale_amount: saleAmountValue,
                status: status,
                ip_address: ip || undefined,
                user_agent: user_agent || undefined,
                country: country || undefined,
                referring_url: referring_url || undefined,
                conversion_time: new Date()
            }
        });
        // Update click with conversion timestamp
        if (click) {
            await prisma_1.prisma.hasOffersClick.update({
                where: { id: click.id },
                data: {
                    transaction_id: effectiveTransactionId,
                    conversion_received_at: new Date()
                }
            });
        }
        res.status(200).json({ success: true, conversion, created: true });
    }
    catch (error) {
        console.error('Error handling postback:', error);
        res.status(500).json({ error: 'Failed to process postback' });
    }
};
exports.handlePostback = handlePostback;
/**
 * Generate a tracking click with HasOffers parameters
 * This should be called when a user clicks on a casino affiliate link
 */
const generateTrackingClick = async (req, res) => {
    try {
        const { casino_id, user_id, ip_address, user_agent, country, source } = req.body;
        if (!casino_id) {
            return res.status(400).json({ error: 'Missing required field: casino_id' });
        }
        // Generate unique click ID or use client-provided one
        const click_id = req.body.click_id || `clk_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        const click = await prisma_1.prisma.hasOffersClick.create({
            data: {
                casino_id,
                user_id: user_id || undefined,
                click_id,
                ip_address: ip_address || undefined,
                user_agent: user_agent || undefined,
                country: country || undefined,
                source: source || undefined,
                clicked_at: new Date()
            },
            include: {
                casino: true
            }
        });
        // Get active HasOffers config for this casino
        const config = await prisma_1.prisma.hasOffersPostbackConfig.findFirst({
            where: {
                casino_id,
                status: 'active'
            }
        });
        // Generate affiliate URL with tracking parameters
        let affiliateUrl = click.casino.default_affiliate_url || click.casino.website_url;
        if (config) {
            if (config.network_domain && config.offer_id) {
                affiliateUrl = `https://${config.network_domain}/aff_c?offer_id=${config.offer_id}&affclickid=${click_id}&aff_sub=${click_id}`;
            }
            else if (affiliateUrl) {
                const separator = affiliateUrl.includes('?') ? '&' : '?';
                affiliateUrl = `${affiliateUrl}${separator}affclickid=${click_id}&aff_sub=${click_id}`;
            }
        }
        else if (affiliateUrl) {
            const separator = affiliateUrl.includes('?') ? '&' : '?';
            affiliateUrl = `${affiliateUrl}${separator}affclickid=${click_id}`;
        }
        res.status(201).json({
            click,
            tracking_url: affiliateUrl,
            click_id
        });
    }
    catch (error) {
        console.error('Error generating tracking click:', error);
        res.status(500).json({ error: 'Failed to generate tracking click' });
    }
};
exports.generateTrackingClick = generateTrackingClick;
/**
 * Get conversions for a specific casino
 */
const getCasinoConversions = async (req, res) => {
    try {
        const casinoId = String(req.params.casinoId);
        const { status, start_date, end_date, limit = 50, offset = 0 } = req.query;
        const where = { casino_id: casinoId };
        if (status) {
            where.status = status;
        }
        if (start_date || end_date) {
            where.conversion_time = {};
            if (start_date) {
                where.conversion_time.gte = new Date(start_date);
            }
            if (end_date) {
                where.conversion_time.lte = new Date(end_date);
            }
        }
        const conversions = await prisma_1.prisma.hasOffersConversion.findMany({
            where,
            include: {
                config: true,
                casino: true
            },
            orderBy: { conversion_time: 'desc' },
            take: parseInt(limit),
            skip: parseInt(offset)
        });
        const total = await prisma_1.prisma.hasOffersConversion.count({ where });
        res.json({
            conversions,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset)
            }
        });
    }
    catch (error) {
        console.error('Error fetching conversions:', error);
        res.status(500).json({ error: 'Failed to fetch conversions' });
    }
};
exports.getCasinoConversions = getCasinoConversions;
/**
 * Get conversion analytics
 */
const getConversionAnalytics = async (req, res) => {
    try {
        const casinoId = String(req.params.casinoId);
        const { start_date, end_date } = req.query;
        const where = { casino_id: casinoId };
        if (start_date || end_date) {
            where.conversion_time = {};
            if (start_date) {
                where.conversion_time.gte = new Date(start_date);
            }
            if (end_date) {
                where.conversion_time.lte = new Date(end_date);
            }
        }
        // Get conversion counts by status
        const statusCounts = await prisma_1.prisma.hasOffersConversion.groupBy({
            by: ['status'],
            where,
            _count: true,
            _sum: {
                payout: true,
                sale_amount: true
            }
        });
        // Get conversion counts by type
        const typeCounts = await prisma_1.prisma.hasOffersConversion.groupBy({
            by: ['conversion_type'],
            where,
            _count: true,
            _sum: {
                payout: true,
                sale_amount: true
            }
        });
        // Total conversions
        const totalConversions = await prisma_1.prisma.hasOffersConversion.count({ where });
        // Total revenue and payout
        const totals = await prisma_1.prisma.hasOffersConversion.aggregate({
            where,
            _sum: {
                payout: true,
                sale_amount: true
            }
        });
        // Click to conversion rate
        const totalClicks = await prisma_1.prisma.hasOffersClick.count({
            where: { casino_id: casinoId }
        });
        const conversionRate = totalClicks > 0
            ? (totalConversions / totalClicks) * 100
            : 0;
        res.json({
            overview: {
                total_conversions: totalConversions,
                total_clicks: totalClicks,
                conversion_rate: parseFloat(conversionRate.toFixed(2)),
                total_revenue: totals._sum.sale_amount || 0,
                total_payout: totals._sum.payout || 0
            },
            by_status: statusCounts,
            by_type: typeCounts
        });
    }
    catch (error) {
        console.error('Error fetching conversion analytics:', error);
        res.status(500).json({ error: 'Failed to fetch conversion analytics' });
    }
};
exports.getConversionAnalytics = getConversionAnalytics;
/**
 * Handle incoming tracking click redirect
 * Redirects the user or Trackbox bot to the Moolzy offer URL with a unique affclickid
 */
const handleTrackingRedirect = async (req, res) => {
    try {
        const offer_id = (req.query.offer_id || req.query.offer || '2958076');
        const click_id = `clk_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        // Try finding casino or config
        let casino = await prisma_1.prisma.casino.findFirst({
            where: {
                OR: [
                    { name: { contains: 'Moolzy', mode: 'insensitive' } },
                    { slug: { contains: 'moolzy' } },
                    { is_active: true }
                ]
            }
        });
        if (casino) {
            const clientIp = req.headers['x-forwarded-for']?.split(',')[0] || req.ip;
            await prisma_1.prisma.hasOffersClick.create({
                data: {
                    casino_id: casino.id,
                    click_id,
                    ip_address: clientIp,
                    user_agent: req.headers['user-agent'],
                    source: req.query.source || 'trackbox_test',
                    clicked_at: new Date()
                }
            }).catch((e) => console.warn('Could not save click in DB:', e.message));
        }
        const baseOfferUrl = 'https://lo.moolzy.com/u/b/2958076/vVeeD8G4iA9Z/';
        const targetUrl = `${baseOfferUrl}?affclickid=${click_id}`;
        return res.redirect(302, targetUrl);
    }
    catch (error) {
        console.error('Tracking redirect error:', error);
        return res.redirect(302, `https://lo.moolzy.com/u/b/2958076/vVeeD8G4iA9Z/?affclickid=clk_${Date.now()}`);
    }
};
exports.handleTrackingRedirect = handleTrackingRedirect;
//# sourceMappingURL=hasOffersPostbackController.js.map