/**
 * LagoonHub CRM - Database Seed Script
 * Sprint 2: Data Language & Core Schema
 *
 * Creates demo data:
 * - 4 demo entities (2 advertisers, 2 publishers, 1 that is both)
 * - Contacts for each entity
 * - Roles assigned
 * - Sample opportunities with terms
 * - Sample allocations with feedIds
 * - Sample finance records
 * - Sample interactions
 */

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// Create Prisma adapter with LibSQL configuration
const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

// Create Prisma client
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting seed...");

  // Clean existing data (in reverse order of dependencies)
  console.log("Cleaning existing data...");
  await prisma.auditLog.deleteMany();
  await prisma.rawImportRow.deleteMany();
  await prisma.source.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.task.deleteMany();
  await prisma.signedAgreement.deleteMany();
  await prisma.document.deleteMany();
  await prisma.note.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.financeLine.deleteMany();
  await prisma.financeRecordAllocation.deleteMany();
  await prisma.financeRecord.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.opportunityTerm.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.entityRelationship.deleteMany();
  await prisma.matchSuggestion.deleteMany();
  await prisma.need.deleteMany();
  await prisma.capability.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.entityRole.deleteMany();
  await prisma.entity.deleteMany();
  await prisma.user.deleteMany();

  // ==========================================================================
  // USERS
  // ==========================================================================
  console.log("Creating users...");

  const adminUser = await prisma.user.create({
    data: {
      email: "admin@lagoonhub.com",
      fullName: "Admin User",
      role: "Admin",
    },
  });

  const operatorUser = await prisma.user.create({
    data: {
      email: "operator@lagoonhub.com",
      fullName: "Operations Manager",
      role: "Operator",
    },
  });

  const financeUser = await prisma.user.create({
    data: {
      email: "finance@lagoonhub.com",
      fullName: "Finance Manager",
      role: "Finance",
    },
  });

  // ==========================================================================
  // ENTITIES
  // ==========================================================================
  console.log("Creating entities...");

  // Advertiser 1: TechAds Global
  const techAdsGlobal = await prisma.entity.create({
    data: {
      legalName: "TechAds Global Inc.",
      displayName: "TechAds Global",
      entityType: "Company",
      website: "https://techads-global.com",
      country: "US",
      activeBusiness: true,
      preferredChannel: "Email",
      complianceStatus: "Allowed",
      reliabilityScore: 85,
      opportunityRank: 1,
      generalNotes: "Top-tier advertiser with high volume campaigns",
      advertiserId: "ADV-001",
    },
  });

  // Advertiser 2: MediaBuyers Pro
  const mediaBuyersPro = await prisma.entity.create({
    data: {
      legalName: "MediaBuyers Pro Ltd",
      displayName: "MediaBuyers Pro",
      entityType: "Company",
      website: "https://mediabuyers.pro",
      country: "UK",
      activeBusiness: true,
      preferredChannel: "Teams",
      teamsGroupUrl: "https://teams.microsoft.com/l/team/mediabuyers",
      complianceStatus: "Allowed",
      reliabilityScore: 78,
      opportunityRank: 2,
      generalNotes: "Specialized in financial verticals",
      advertiserId: "ADV-002",
    },
  });

  // Publisher 1: TrafficFlow Network
  const trafficFlowNetwork = await prisma.entity.create({
    data: {
      legalName: "TrafficFlow Network LLC",
      displayName: "TrafficFlow",
      entityType: "Company",
      website: "https://trafficflow.net",
      country: "DE",
      activeBusiness: true,
      preferredChannel: "Telegram",
      complianceStatus: "Allowed",
      reliabilityScore: 92,
      opportunityRank: 1,
      generalNotes: "Premium search traffic, high conversion rates",
      publisherId: "PUB-001",
    },
  });

  // Publisher 2: ClickStream Media
  const clickStreamMedia = await prisma.entity.create({
    data: {
      legalName: "ClickStream Media GmbH",
      displayName: "ClickStream",
      entityType: "Company",
      website: "https://clickstream.media",
      country: "AT",
      activeBusiness: true,
      preferredChannel: "WhatsApp",
      complianceStatus: "Restricted",
      reliabilityScore: 65,
      opportunityRank: 3,
      generalNotes: "Good volume but needs monitoring",
      publisherId: "PUB-002",
    },
  });

  // Entity that is BOTH Advertiser and Publisher: OmniChannel Partners
  const omniChannelPartners = await prisma.entity.create({
    data: {
      legalName: "OmniChannel Partners AG",
      displayName: "OmniChannel",
      entityType: "Company",
      website: "https://omnichannel.partners",
      country: "CH",
      activeBusiness: true,
      preferredChannel: "Email",
      complianceStatus: "Allowed",
      reliabilityScore: 88,
      opportunityRank: 1,
      generalNotes: "Strategic partner - both buys and sells traffic",
      advertiserId: "ADV-003",
      publisherId: "PUB-003",
    },
  });

  // ==========================================================================
  // ENTITY ROLES
  // ==========================================================================
  console.log("Creating entity roles...");

  // TechAds Global - Advertiser
  await prisma.entityRole.create({
    data: { entityId: techAdsGlobal.id, role: "Advertiser" },
  });

  // MediaBuyers Pro - Advertiser
  await prisma.entityRole.create({
    data: { entityId: mediaBuyersPro.id, role: "Advertiser" },
  });

  // TrafficFlow - Publisher
  await prisma.entityRole.create({
    data: { entityId: trafficFlowNetwork.id, role: "Publisher" },
  });

  // ClickStream - Publisher
  await prisma.entityRole.create({
    data: { entityId: clickStreamMedia.id, role: "Publisher" },
  });

  // OmniChannel - Both roles
  await prisma.entityRole.create({
    data: { entityId: omniChannelPartners.id, role: "Advertiser" },
  });
  await prisma.entityRole.create({
    data: { entityId: omniChannelPartners.id, role: "Publisher" },
  });
  await prisma.entityRole.create({
    data: { entityId: omniChannelPartners.id, role: "Network" },
  });

  // ==========================================================================
  // CONTACTS
  // ==========================================================================
  console.log("Creating contacts...");

  // TechAds Global contacts
  await prisma.contact.create({
    data: {
      entityId: techAdsGlobal.id,
      fullName: "John Smith",
      title: "Head of Partnerships",
      email: "john.smith@techads-global.com",
      phone: "+1-555-0101",
      isPrimary: true,
    },
  });
  await prisma.contact.create({
    data: {
      entityId: techAdsGlobal.id,
      fullName: "Sarah Johnson",
      title: "Campaign Manager",
      email: "sarah.j@techads-global.com",
      phone: "+1-555-0102",
      isPrimary: false,
    },
  });

  // MediaBuyers Pro contacts
  await prisma.contact.create({
    data: {
      entityId: mediaBuyersPro.id,
      fullName: "James Wilson",
      title: "CEO",
      email: "james@mediabuyers.pro",
      phone: "+44-20-7946-0958",
      telegramHandle: "@jameswilson",
      isPrimary: true,
    },
  });

  // TrafficFlow Network contacts
  await prisma.contact.create({
    data: {
      entityId: trafficFlowNetwork.id,
      fullName: "Hans Mueller",
      title: "Traffic Director",
      email: "hans@trafficflow.net",
      telegramHandle: "@hansmueller",
      isPrimary: true,
    },
  });
  await prisma.contact.create({
    data: {
      entityId: trafficFlowNetwork.id,
      fullName: "Anna Schmidt",
      title: "Finance",
      email: "finance@trafficflow.net",
      phone: "+49-30-1234567",
      isPrimary: false,
    },
  });

  // ClickStream Media contacts
  await prisma.contact.create({
    data: {
      entityId: clickStreamMedia.id,
      fullName: "Michael Weber",
      title: "Managing Director",
      email: "m.weber@clickstream.media",
      whatsappNumber: "+43-664-1234567",
      isPrimary: true,
    },
  });

  // OmniChannel Partners contacts
  await prisma.contact.create({
    data: {
      entityId: omniChannelPartners.id,
      fullName: "Sophie Brunner",
      title: "VP Business Development",
      email: "sophie@omnichannel.partners",
      phone: "+41-44-123-4567",
      telegramHandle: "@sophiebrunner",
      isPrimary: true,
    },
  });
  await prisma.contact.create({
    data: {
      entityId: omniChannelPartners.id,
      fullName: "Luca Rossi",
      title: "Technical Lead",
      email: "luca@omnichannel.partners",
      isPrimary: false,
    },
  });

  // ==========================================================================
  // CAPABILITIES
  // ==========================================================================
  console.log("Creating capabilities...");

  // TechAds Global capabilities
  await prisma.capability.createMany({
    data: [
      { entityId: techAdsGlobal.id, categoryKey: "GEO", value: "US" },
      { entityId: techAdsGlobal.id, categoryKey: "GEO", value: "CA" },
      { entityId: techAdsGlobal.id, categoryKey: "Vertical", value: "E-commerce" },
      { entityId: techAdsGlobal.id, categoryKey: "Vertical", value: "Finance" },
      { entityId: techAdsGlobal.id, categoryKey: "TrafficType", value: "Search" },
      { entityId: techAdsGlobal.id, categoryKey: "Volume", value: "High (1M+ monthly)" },
    ],
  });

  // TrafficFlow Network capabilities
  await prisma.capability.createMany({
    data: [
      { entityId: trafficFlowNetwork.id, categoryKey: "GEO", value: "DE" },
      { entityId: trafficFlowNetwork.id, categoryKey: "GEO", value: "AT" },
      { entityId: trafficFlowNetwork.id, categoryKey: "GEO", value: "CH" },
      { entityId: trafficFlowNetwork.id, categoryKey: "Vertical", value: "Finance" },
      { entityId: trafficFlowNetwork.id, categoryKey: "TrafficType", value: "Search" },
      { entityId: trafficFlowNetwork.id, categoryKey: "FeedType", value: "XML" },
      { entityId: trafficFlowNetwork.id, categoryKey: "Integration", value: "API" },
    ],
  });

  // OmniChannel capabilities (both buy and sell)
  await prisma.capability.createMany({
    data: [
      { entityId: omniChannelPartners.id, categoryKey: "GEO", value: "EU" },
      { entityId: omniChannelPartners.id, categoryKey: "GEO", value: "US" },
      { entityId: omniChannelPartners.id, categoryKey: "Vertical", value: "Insurance" },
      { entityId: omniChannelPartners.id, categoryKey: "Service", value: "Traffic Arbitrage" },
      { entityId: omniChannelPartners.id, categoryKey: "Volume", value: "Medium (100K-1M monthly)" },
    ],
  });

  // ==========================================================================
  // NEEDS
  // ==========================================================================
  console.log("Creating needs...");

  await prisma.need.create({
    data: {
      entityId: techAdsGlobal.id,
      categoryKey: "GEO",
      value: "DACH region publishers",
      needStatus: "Open",
    },
  });

  await prisma.need.create({
    data: {
      entityId: trafficFlowNetwork.id,
      categoryKey: "Vertical",
      value: "US Finance advertisers",
      needStatus: "Matched",
    },
  });

  // ==========================================================================
  // OPPORTUNITIES
  // ==========================================================================
  console.log("Creating opportunities...");

  // Opportunity 1: TechAds <-> TrafficFlow deal
  const opportunity1 = await prisma.opportunity.create({
    data: {
      name: "TechAds DACH Search Campaign",
      type: "AffiliateOffer",
      status: "Active",
      agreementStatus: "Signed",
      activityStatus: "Active",
      financialStatus: "Receivable",
      advertiserEntityId: techAdsGlobal.id,
      publisherEntityId: trafficFlowNetwork.id,
      ownerUserId: operatorUser.id,
    },
  });

  // Opportunity 2: MediaBuyers <-> OmniChannel deal
  const opportunity2 = await prisma.opportunity.create({
    data: {
      name: "MediaBuyers Finance Leads",
      type: "IO",
      status: "Negotiation",
      agreementStatus: "Proposal",
      activityStatus: "Active",
      financialStatus: "Receivable",
      advertiserEntityId: mediaBuyersPro.id,
      publisherEntityId: omniChannelPartners.id,
      ownerUserId: operatorUser.id,
    },
  });

  // Opportunity 3: OmniChannel as advertiser with ClickStream
  const opportunity3 = await prisma.opportunity.create({
    data: {
      name: "OmniChannel EU Insurance Traffic",
      type: "Partnership",
      status: "Active",
      agreementStatus: "Signed",
      activityStatus: "Active",
      financialStatus: "Mixed",
      advertiserEntityId: omniChannelPartners.id,
      publisherEntityId: clickStreamMedia.id,
      ownerUserId: adminUser.id,
    },
  });

  // ==========================================================================
  // OPPORTUNITY TERMS
  // ==========================================================================
  console.log("Creating opportunity terms...");

  await prisma.opportunityTerm.createMany({
    data: [
      { opportunityId: opportunity1.id, key: "Revshare", value: "70/30" },
      { opportunityId: opportunity1.id, key: "Payout Model", value: "CPC" },
      { opportunityId: opportunity1.id, key: "Min Monthly Volume", value: "50000 clicks" },
      { opportunityId: opportunity1.id, key: "Payment Terms", value: "Net 30" },
      { opportunityId: opportunity2.id, key: "Revshare", value: "65/35" },
      { opportunityId: opportunity2.id, key: "Payout Model", value: "CPL" },
      { opportunityId: opportunity2.id, key: "Lead Cap", value: "1000/day" },
      { opportunityId: opportunity3.id, key: "Revshare", value: "75/25" },
      { opportunityId: opportunity3.id, key: "Exclusive", value: "Yes" },
      { opportunityId: opportunity3.id, key: "GEO", value: "AT, CH" },
    ],
  });

  // ==========================================================================
  // ALLOCATIONS
  // ==========================================================================
  console.log("Creating allocations...");

  const allocation1 = await prisma.allocation.create({
    data: {
      opportunityId: opportunity1.id,
      advertiserEntityId: techAdsGlobal.id,
      publisherEntityId: trafficFlowNetwork.id,
      status: "Live",
      liveSince: new Date("2024-01-15"),
      revsharePercent: 70,
      manualApprovalRequired: false,
      externalDashboardUrl: "https://dashboard.techads-global.com/partner/tf001",
      revenueToday: 1250.5,
      revenueMTD: 38750.25,
      searchesMTD: 125000,
      statsLastUpdatedAt: new Date(),
      feedId: "FEED-TA-TF-001",
    },
  });

  const allocation2 = await prisma.allocation.create({
    data: {
      opportunityId: opportunity2.id,
      advertiserEntityId: mediaBuyersPro.id,
      publisherEntityId: omniChannelPartners.id,
      status: "Testing",
      revsharePercent: 65,
      manualApprovalRequired: true,
      feedId: "FEED-MB-OC-001",
    },
  });

  const allocation3 = await prisma.allocation.create({
    data: {
      opportunityId: opportunity3.id,
      advertiserEntityId: omniChannelPartners.id,
      publisherEntityId: clickStreamMedia.id,
      status: "Live",
      liveSince: new Date("2024-02-01"),
      revsharePercent: 75,
      manualApprovalRequired: true,
      revenueToday: 450.0,
      revenueMTD: 12500.0,
      searchesMTD: 45000,
      statsLastUpdatedAt: new Date(),
      feedId: "FEED-OC-CS-001",
    },
  });

  // ==========================================================================
  // FINANCE RECORDS
  // ==========================================================================
  console.log("Creating finance records...");

  const financeRecord1 = await prisma.financeRecord.create({
    data: {
      recordType: "IncomingPayment",
      entityId: techAdsGlobal.id,
      amount: 38750.25,
      currency: "USD",
      periodLabel: "2024-03",
      status: "Received",
      thresholdReached: true,
      receivedOrPaidAt: new Date("2024-04-05"),
      notes: "March 2024 payment - on time",
    },
  });

  const financeRecord2 = await prisma.financeRecord.create({
    data: {
      recordType: "OutgoingPayout",
      entityId: trafficFlowNetwork.id,
      amount: 27125.18,
      currency: "USD",
      periodLabel: "2024-03",
      status: "Ready",
      thresholdReached: true,
      notes: "March 2024 publisher payout",
      actionNotes: "Ready for payment approval",
    },
  });

  const financeRecord3 = await prisma.financeRecord.create({
    data: {
      recordType: "IncomingPayment",
      entityId: mediaBuyersPro.id,
      amount: 5000.0,
      currency: "USD",
      periodLabel: "2024-03",
      status: "Expected",
      thresholdReached: false,
      isAttentionNeeded: true,
      communicationNotes: "Waiting for final volume confirmation",
    },
  });

  // Link finance records to allocations
  await prisma.financeRecordAllocation.create({
    data: {
      financeRecordId: financeRecord1.id,
      allocationId: allocation1.id,
      amount: 38750.25,
    },
  });

  await prisma.financeRecordAllocation.create({
    data: {
      financeRecordId: financeRecord2.id,
      allocationId: allocation1.id,
      amount: 27125.18,
    },
  });

  // ==========================================================================
  // FINANCE LINES
  // ==========================================================================
  console.log("Creating finance lines...");

  await prisma.financeLine.createMany({
    data: [
      {
        financeRecordId: financeRecord1.id,
        searchChannel: "Google",
        lineDate: new Date("2024-03-01"),
        revenue: 12500.0,
        publisherShare: 8750.0,
        companyShare: 3750.0,
      },
      {
        financeRecordId: financeRecord1.id,
        searchChannel: "Google",
        lineDate: new Date("2024-03-15"),
        revenue: 15250.25,
        publisherShare: 10675.18,
        companyShare: 4575.07,
      },
      {
        financeRecordId: financeRecord1.id,
        searchChannel: "Bing",
        lineDate: new Date("2024-03-01"),
        revenue: 11000.0,
        publisherShare: 7700.0,
        companyShare: 3300.0,
      },
    ],
  });

  // ==========================================================================
  // INTERACTIONS
  // ==========================================================================
  console.log("Creating interactions...");

  await prisma.interaction.create({
    data: {
      entityId: techAdsGlobal.id,
      type: "Meeting",
      score: 5,
      summary: "Quarterly business review - very positive outlook for Q2",
      nextAction: "Follow up on new GEO expansion opportunities",
      happenedAt: new Date("2024-03-20"),
    },
  });

  await prisma.interaction.create({
    data: {
      entityId: trafficFlowNetwork.id,
      allocationId: allocation1.id,
      type: "Call",
      score: 4,
      summary: "Discussed traffic quality improvements and new feed integration",
      nextAction: "Send updated feed specs by Friday",
      happenedAt: new Date("2024-03-22"),
    },
  });

  await prisma.interaction.create({
    data: {
      entityId: clickStreamMedia.id,
      type: "Warning",
      score: 2,
      summary: "Traffic quality issues detected - high bounce rate on insurance vertical",
      nextAction: "Schedule compliance review call",
      happenedAt: new Date("2024-03-18"),
    },
  });

  await prisma.interaction.create({
    data: {
      entityId: omniChannelPartners.id,
      type: "Conference",
      score: 5,
      summary: "Met at Affiliate Summit - discussed strategic partnership expansion",
      nextAction: "Draft MOU for multi-vertical partnership",
      happenedAt: new Date("2024-03-10"),
    },
  });

  // ==========================================================================
  // NOTES
  // ==========================================================================
  console.log("Creating notes...");

  await prisma.note.create({
    data: {
      entityId: techAdsGlobal.id,
      body: "Key account - prioritize all requests. Direct line to CEO available for escalations.",
    },
  });

  await prisma.note.create({
    data: {
      opportunityId: opportunity1.id,
      body: "This deal is our highest revenue generator. Monitor daily stats closely.",
    },
  });

  await prisma.note.create({
    data: {
      allocationId: allocation3.id,
      body: "ClickStream needs manual approval due to past quality issues. Review each traffic source.",
    },
  });

  // ==========================================================================
  // DOCUMENTS
  // ==========================================================================
  console.log("Creating documents...");

  await prisma.document.create({
    data: {
      entityId: techAdsGlobal.id,
      opportunityId: opportunity1.id,
      documentType: "Contract",
      title: "TechAds Partnership Agreement 2024",
      url: "https://docs.lagoonhub.com/contracts/techads-2024.pdf",
    },
  });

  await prisma.document.create({
    data: {
      opportunityId: opportunity2.id,
      documentType: "IO",
      title: "MediaBuyers Finance IO Draft",
      url: "https://docs.lagoonhub.com/ios/mediabuyers-finance-draft.pdf",
    },
  });

  await prisma.document.create({
    data: {
      financeRecordId: financeRecord1.id,
      documentType: "Invoice",
      title: "Invoice #INV-2024-0342",
      url: "https://docs.lagoonhub.com/invoices/INV-2024-0342.pdf",
    },
  });

  // ==========================================================================
  // SIGNED AGREEMENTS
  // ==========================================================================
  console.log("Creating signed agreements...");

  await prisma.signedAgreement.create({
    data: {
      entityId: techAdsGlobal.id,
      title: "Master Services Agreement 2024",
      signedDate: new Date("2024-01-10"),
      url: "https://docs.lagoonhub.com/agreements/techads-msa-2024.pdf",
      notes: "Valid until Dec 31, 2024. Auto-renews annually.",
    },
  });

  await prisma.signedAgreement.create({
    data: {
      entityId: trafficFlowNetwork.id,
      title: "Publisher Terms and Conditions",
      signedDate: new Date("2024-01-15"),
      url: "https://docs.lagoonhub.com/agreements/trafficflow-terms.pdf",
    },
  });

  await prisma.signedAgreement.create({
    data: {
      entityId: omniChannelPartners.id,
      title: "Strategic Partnership Framework",
      signedDate: new Date("2024-02-01"),
      url: "https://docs.lagoonhub.com/agreements/omnichannel-partnership.pdf",
      notes: "Covers both advertiser and publisher relationships.",
    },
  });

  // ==========================================================================
  // TASKS
  // ==========================================================================
  console.log("Creating tasks...");

  await prisma.task.create({
    data: {
      entityId: clickStreamMedia.id,
      title: "Compliance Review Meeting",
      description: "Schedule and conduct compliance review due to traffic quality issues",
      status: "Todo",
      dueAt: new Date("2024-04-01"),
    },
  });

  await prisma.task.create({
    data: {
      opportunityId: opportunity2.id,
      title: "Finalize IO Terms",
      description: "Complete negotiation and get IO signed",
      status: "InProgress",
      dueAt: new Date("2024-03-30"),
    },
  });

  await prisma.task.create({
    data: {
      allocationId: allocation1.id,
      title: "Feed Optimization",
      description: "Implement new feed specs for improved conversion tracking",
      status: "Todo",
      dueAt: new Date("2024-04-05"),
    },
  });

  // ==========================================================================
  // ASSETS
  // ==========================================================================
  console.log("Creating assets...");

  await prisma.asset.create({
    data: {
      entityId: trafficFlowNetwork.id,
      allocationId: allocation1.id,
      type: "Feed",
      label: "TrafficFlow Main Search Feed",
      url: "https://feeds.trafficflow.net/search/main.xml",
    },
  });

  await prisma.asset.create({
    data: {
      entityId: trafficFlowNetwork.id,
      type: "Domain",
      label: "Primary Traffic Domain",
      url: "https://search.trafficflow.net",
    },
  });

  await prisma.asset.create({
    data: {
      allocationId: allocation3.id,
      type: "Lander",
      label: "Insurance Landing Page AT",
      url: "https://insurance.clickstream.media/at/",
    },
  });

  // ==========================================================================
  // ENTITY RELATIONSHIPS
  // ==========================================================================
  console.log("Creating entity relationships...");

  await prisma.entityRelationship.create({
    data: {
      sourceEntityId: techAdsGlobal.id,
      targetEntityId: trafficFlowNetwork.id,
      relationshipType: "WorksWith",
      confidenceScore: 95,
      notes: "Long-term partnership since 2022",
    },
  });

  await prisma.entityRelationship.create({
    data: {
      sourceEntityId: omniChannelPartners.id,
      targetEntityId: mediaBuyersPro.id,
      relationshipType: "ClientOf",
      confidenceScore: 80,
    },
  });

  await prisma.entityRelationship.create({
    data: {
      sourceEntityId: trafficFlowNetwork.id,
      targetEntityId: clickStreamMedia.id,
      relationshipType: "SimilarTo",
      confidenceScore: 70,
      notes: "Both operate in DACH region with similar traffic types",
    },
  });

  // ==========================================================================
  // MATCH SUGGESTIONS
  // ==========================================================================
  console.log("Creating match suggestions...");

  await prisma.matchSuggestion.create({
    data: {
      sourceEntityId: techAdsGlobal.id,
      targetEntityId: clickStreamMedia.id,
      reason: "TechAds needs DACH publishers, ClickStream has available capacity",
      score: 72,
      status: "Suggested",
      notes: "Consider after ClickStream compliance review",
    },
  });

  await prisma.matchSuggestion.create({
    data: {
      sourceEntityId: mediaBuyersPro.id,
      targetEntityId: trafficFlowNetwork.id,
      reason: "Both focus on Finance vertical in EU markets",
      score: 85,
      status: "Reviewed",
      notes: "Pending TrafficFlow capacity confirmation",
    },
  });

  // ==========================================================================
  // SOURCES
  // ==========================================================================
  console.log("Creating import sources...");

  const googleSheetSource = await prisma.source.create({
    data: {
      name: "Legacy Partner Sheet",
      sourceType: "GoogleSheet",
    },
  });

  await prisma.source.create({
    data: {
      name: "Manual Entry",
      sourceType: "Manual",
    },
  });

  // ==========================================================================
  // RAW IMPORT ROWS (sample)
  // ==========================================================================
  console.log("Creating sample raw import rows...");

  await prisma.rawImportRow.create({
    data: {
      sourceId: googleSheetSource.id,
      sourceTable: "partners",
      externalKey: "legacy-001",
      rawPayload: JSON.stringify({
        name: "Old Partner Inc",
        email: "contact@oldpartner.com",
        type: "publisher",
      }),
      parsedStatus: "Parsed",
      mappedEntityId: trafficFlowNetwork.id,
    },
  });

  await prisma.rawImportRow.create({
    data: {
      sourceId: googleSheetSource.id,
      sourceTable: "partners",
      externalKey: "legacy-002",
      rawPayload: JSON.stringify({
        name: "Unknown Entity",
        email: "unknown@example.com",
        type: "unknown",
      }),
      parsedStatus: "Failed",
      errorMessage: "Could not determine entity type",
    },
  });

  // ==========================================================================
  // AUDIT LOGS
  // ==========================================================================
  console.log("Creating audit logs...");

  await prisma.auditLog.create({
    data: {
      actorUserId: adminUser.id,
      model: "Entity",
      action: "CREATE",
      changes: JSON.stringify({
        legalName: "TechAds Global Inc.",
        entityType: "Company",
      }),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: operatorUser.id,
      model: "Opportunity",
      action: "UPDATE",
      changes: JSON.stringify({
        status: { from: "Lead", to: "Active" },
      }),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: financeUser.id,
      model: "FinanceRecord",
      action: "UPDATE",
      changes: JSON.stringify({
        status: { from: "Expected", to: "Received" },
        receivedOrPaidAt: "2024-04-05",
      }),
    },
  });

  console.log("Seed completed successfully!");

  // Print summary
  const entityCount = await prisma.entity.count();
  const opportunityCount = await prisma.opportunity.count();
  const allocationCount = await prisma.allocation.count();
  const financeRecordCount = await prisma.financeRecord.count();
  const userCount = await prisma.user.count();

  console.log("\n--- Seed Summary ---");
  console.log(`Entities: ${entityCount}`);
  console.log(`Opportunities: ${opportunityCount}`);
  console.log(`Allocations: ${allocationCount}`);
  console.log(`Finance Records: ${financeRecordCount}`);
  console.log(`Users: ${userCount}`);
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
