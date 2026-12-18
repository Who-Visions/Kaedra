import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { ChevronLeft, ChevronRight, Download, Flag, Heart, Lock, RotateCcw, Shuffle, SkipForward, Sparkles, ThumbsDown, ThumbsUp, Trash2, X, Zap, ZoomIn, ZoomOut } from "lucide-react";
import { api, type ApiResponse } from "./api";
import { paletteCssVars, ROOM_CONFIG } from "./room-config";
import type { CSSProperties } from "react";
import type { Actions } from "../../server/src/actions";

import lookScalesSequinsSs27Mimic from "./assets/look-scales-sequins-ss27-mimic.webp";
import lookScalesSequinsSs27Premium from "./assets/look-scales-sequins-ss27-premium.webp";
import lookAntiRomanceVinylSs27MimicMiamiBeach from "./assets/look-anti-romance-vinyl-ss27-mimic-miami-beach.webp";
import lookAntiRomanceVinylSs27PremiumLondon from "./assets/look-anti-romance-vinyl-ss27-premium-london.webp";
import lookUnexpectedPeplumSs27Premium from "./assets/look-unexpected-peplum-ss27-premium.webp";
import lookBaroqueBeadingSs27Mimic from "./assets/look-baroque-beading-ss27-mimic.webp";
import lookBaroqueBeadingSs27Premium from "./assets/look-baroque-beading-ss27-premium.webp";
import lookSkinnyScarvesSs27MimicLondon from "./assets/look-skinny-scarves-ss27-mimic-london.webp";
import lookSkinnyScarvesSs27PremiumLantanaBeach from "./assets/look-skinny-scarves-ss27-premium-lantana-beach.webp";
import lookAlohaAttireSs27MimicTokyo from "./assets/look-aloha-attire-ss27-mimic-tokyo.webp";
import lookShortCutsPlaysuitSs27Mimic from "./assets/look-short-cuts-playsuit-ss27-mimic.webp";
import lookShortCutsPlaysuitSs27Premium from "./assets/look-short-cuts-playsuit-ss27-premium.webp";
import lookCoatedCoordSs27Premium from "./assets/look-coated-coord-ss27-premium.webp";
import lookModernRomanticismSs27Mimic from "./assets/look-modern-romanticism-ss27-mimic.webp";
import lookModernRomanticismSs27Premium from "./assets/look-modern-romanticism-ss27-premium.webp";
import lookDressyEveningJacketSs27Mimic from "./assets/look-dressy-evening-jacket-ss27-mimic.webp";
import lookDressyEveningJacketSs27Swim from "./assets/look-dressy-evening-jacket-ss27-swim.webp";
import lookDressyEveningJacketSs27Lingerie from "./assets/look-dressy-evening-jacket-ss27-lingerie.webp";
import lookPinStripesSs27Mimic from "./assets/look-pin-stripes-ss27-mimic.webp";
import lookPinStripesSs27Premium from "./assets/look-pin-stripes-ss27-premium.webp";
import lookPinStripesSs27Swim from "./assets/look-pin-stripes-ss27-swim.webp";
import lookSnazzyJeansSs27Mimic from "./assets/look-snazzy-jeans-ss27-mimic.webp";
import lookSnazzyJeansSs27Premium from "./assets/look-snazzy-jeans-ss27-premium.webp";
import lookSnazzyJeansSs27Swim from "./assets/look-snazzy-jeans-ss27-swim.webp";
import lookSnazzyJeansSs27Lingerie from "./assets/look-snazzy-jeans-ss27-lingerie.webp";
import lookGinghamSs27Mimic from "./assets/look-gingham-ss27-mimic.webp";
import lookGinghamSs27Premium from "./assets/look-gingham-ss27-premium.webp";
import lookGinghamSs27Swim from "./assets/look-gingham-ss27-swim.webp";
import lookGinghamSs27Lingerie from "./assets/look-gingham-ss27-lingerie.webp";
import lookSoftServePastelsSs27Mimic from "./assets/look-soft-serve-pastels-ss27-mimic.webp";
import lookSoftServePastelsSs27Premium from "./assets/look-soft-serve-pastels-ss27-premium.webp";
import lookSoftServePastelsSs27Lingerie from "./assets/look-soft-serve-pastels-ss27-lingerie.webp";
import lookFancyFootworkMimic from "./assets/look-fancy-footwork-mimic.webp";
import lookFancyFootworkPremium from "./assets/look-fancy-footwork-premium.webp";
import lookFancyFootworkSwim from "./assets/look-fancy-footwork-swim.webp";
import lookFancyFootworkLingerie from "./assets/look-fancy-footwork-lingerie.webp";
import lookShellWindbreakerPremium from "./assets/look-shell-windbreaker-premium.webp";
import lookShellWindbreakerSwim from "./assets/look-shell-windbreaker-swim.webp";
import lookShellWindbreakerLingerie from "./assets/look-shell-windbreaker-lingerie.webp";
import lookRegencyMimic from "./assets/look-regency-mimic.webp";
import lookRegencyPremium from "./assets/look-regency-premium.webp";
import lookRegencyLingerie from "./assets/look-regency-lingerie.webp";
import lookDalmatianMimic from "./assets/look-dalmatian-mimic.webp";
import lookDalmatianPremium from "./assets/look-dalmatian-premium.webp";
import lookDalmatianLingerie from "./assets/look-dalmatian-lingerie.webp";
import lookOceanMimic from "./assets/look-ocean-mimic.webp";
import lookOceanPremium from "./assets/look-ocean-premium.webp";
import lookOceanSwim from "./assets/look-ocean-swim.webp";
import lookOceanLingerie from "./assets/look-ocean-lingerie.webp";
import lookAsymmetricalModularSs27PremiumNyc from "./assets/look-asymmetrical-modular-ss27-premium-nyc.webp";
import lookAsymmetricalModularSs27SwimLantana from "./assets/look-asymmetrical-modular-ss27-swim-lantana.webp";
import lookAsymmetricalModularSs27LingerieTokyo from "./assets/look-asymmetrical-modular-ss27-lingerie-tokyo.webp";
import lookLaceCrochetSs27MimicDc from "./assets/look-lacecrochet-ss27-mimic-dc.webp";
import lookLaceCrochetSs27PremiumLakeworth from "./assets/look-lacecrochet-ss27-premium-lakeworth.webp";
import lookLaceCrochetSs27SwimLondon from "./assets/look-lacecrochet-ss27-swim-london.webp";
import lookLaceCrochetSs27LingerieDubai from "./assets/look-lacecrochet-ss27-lingerie-dubai.webp";
import lookPolkaDotsSs27MimicNyc from "./assets/look-polkadots-ss27-mimic-nyc.webp";
import lookPolkaDotsSs27PremiumLantana from "./assets/look-polkadots-ss27-premium-lantana.webp";
import lookPolkaDotsSs27SwimTokyo from "./assets/look-polkadots-ss27-swim-tokyo.webp";
import lookPolkaDotsSs27LingerieLondon from "./assets/look-polkadots-ss27-lingerie-london.webp";
import lookStatementSkirtSs27MimicNyc from "./assets/look-statementskirt-ss27-mimic-nyc.webp";
import lookStatementSkirtSs27PremiumTokyo from "./assets/look-statementskirt-ss27-premium-tokyo.webp";
import lookStatementSkirtSs27SwimPalmBeach from "./assets/look-statementskirt-ss27-swim-palmbeach.webp";
import lookStatementSkirtSs27LingerieParis from "./assets/look-statementskirt-ss27-lingerie-paris.webp";
import lookRoyalberryMimicLondon from "./assets/look-royalberry-mimic-london.webp";
import lookRoyalberryPremiumTokyo from "./assets/look-royalberry-premium-tokyo.webp";
import lookRoyalberrySwimNyc from "./assets/look-royalberry-swim-nyc.webp";
import lookRoyalberryLingerieLantana from "./assets/look-royalberry-lingerie-lantana.webp";
import lookTailoredJacketSwimLakeworth from "./assets/look-tailoredjacket-swim-lakeworth.webp";
import lookTailoredJacketLingerieNyc from "./assets/look-tailoredjacket-lingerie-nyc.webp";
import lookFringeBenefitsMimicNyc from "./assets/look-fringebenefits-mimic-nyc.webp";
import lookFringeBenefitsPremiumLakeworth from "./assets/look-fringebenefits-premium-lakeworth.webp";
import lookFringeBenefitsSwimParis from "./assets/look-fringebenefits-swim-paris.webp";
import lookFringeBenefitsLingerieTokyo from "./assets/look-fringebenefits-lingerie-tokyo.webp";
import lookBalloonSilhouetteMimicDubai from "./assets/look-balloonsilhouette-mimic-dubai.webp";
import lookBalloonSilhouetteSwimDc from "./assets/look-balloonsilhouette-swim-dc.webp";
import lookBalloonSilhouetteLingerieParis from "./assets/look-balloonsilhouette-lingerie-paris.webp";
import lookWaistchainPremiumLantana from "./assets/look-waistchain-premium-lantana.webp";
import lookWaistchainSwimNyc from "./assets/look-waistchain-swim-nyc.webp";
import lookWaistchainLingerieLondon from "./assets/look-waistchain-lingerie-london.webp";
import lookNewCapriMimicHarbor from "./assets/look-newcapri-mimic-harbor.webp";
import lookNewCapriSwimPier from "./assets/look-newcapri-swim-pier.webp";
import lookNewCapriLingerieParis from "./assets/look-newcapri-lingerie-paris.webp";
import lookGoingForGoldMimicSteps from "./assets/look-goingforgold-mimic-steps.webp";
import lookGoingForGoldSwimGlasshouse from "./assets/look-goingforgold-swim-glasshouse.webp";
import lookPlasticsMimicPier from "./assets/look-plastics-mimic-pier.webp";
import lookPlasticsSwimMarina from "./assets/look-plastics-swim-marina.webp";
import lookPlasticsLingerieSteps from "./assets/look-plastics-lingerie-steps.webp";
import lookAlohaSwimNyc from "./assets/look-aloha-swim-nyc.webp";
import lookTuxedoMimicDc from "./assets/look-tuxedo-mimic-dc.webp";
import lookTuxedoPremiumLakeworth from "./assets/look-tuxedo-premium-lakeworth.webp";
import lookTuxedoSwimDubai from "./assets/look-tuxedo-swim-dubai.webp";
import lookTuxedoLingerieParis from "./assets/look-tuxedo-lingerie-paris.webp";
import lookTrimmingsMimicPalmBeach from "./assets/look-trimmings-mimic-palmbeach.webp";
import lookTrimmingsSwimDubai from "./assets/look-trimmings-swim-dubai.webp";
import lookTrimmingsLingerieLondon from "./assets/look-trimmings-lingerie-london.webp";
import lookYouthquakePremiumPier from "./assets/look-youthquake-premium-pier.webp";
import lookYouthquakeSwimCity from "./assets/look-youthquake-swim-city.webp";
import lookYouthquakeLingerieParis from "./assets/look-youthquake-lingerie-paris.webp";
import lookPremiumBlackLaceTest from "./assets/look-premium-black-lace-test.webp";
import lookClashMimicLondon from "./assets/look-clash-mimic-london.webp";
import lookClashPremiumDubai from "./assets/look-clash-premium-dubai.webp";
import lookClashSwimDc from "./assets/look-clash-swim-dc.webp";
import lookWaftcoreMimicPenthouse from "./assets/look-waftcore-mimic-penthouse.webp";
import lookWaftcorePremiumPenthouse from "./assets/look-waftcore-premium-penthouse.webp";
import lookWaftcoreSwimPenthouse from "./assets/look-waftcore-swim-penthouse.webp";
import lookWaftcoreLingeriePenthouse from "./assets/look-waftcore-lingerie-penthouse.webp";
import lookStatementSkirtMimicPenthouse from "./assets/look-statementskirt-mimic-penthouse.webp";
import lookStatementSkirtLingeriePenthouse from "./assets/look-statementskirt-lingerie-penthouse.webp";
import lookBoldBrightsMimicPenthouse from "./assets/look-boldbrights-mimic-penthouse.webp";
import lookBoldBrightsSwimPenthouse from "./assets/look-boldbrights-swim-penthouse.webp";
import lookBoldBrightsLingeriePenthouse from "./assets/look-boldbrights-lingerie-penthouse.webp";
import lookPlaidMimicPenthouse from "./assets/look-plaid-mimic-penthouse.webp";
import lookDrapedJerseyPremiumPenthouse from "./assets/look-drapedjersey-premium-penthouse.webp";
import lookDrapedJerseySwimPenthouse from "./assets/look-drapedjersey-swim-penthouse.webp";
import lookDrapedJerseyLingeriePenthouse from "./assets/look-drapedjersey-lingerie-penthouse.webp";
import lookCrochetPremiumTokyo from "./assets/look-crochet-premium-tokyo.webp";
import lookCrochetSwimLondon from "./assets/look-crochet-swim-london.webp";
import lookCrochetLingerieNyc from "./assets/look-crochet-lingerie-nyc.webp";
import lookRooftopBlackLaceCoffee from "./assets/look-rooftop-black-lace-coffee.webp";
import lookAquaticMimicNyc from "./assets/look-aquatic-mimic-nyc.webp";
import lookAquaticPremiumPalmBeach from "./assets/look-aquatic-premium-palmbeach.webp";
import lookAquaticSwimLondon from "./assets/look-aquatic-swim-london.webp";
import lookAquaticLingerieDubai from "./assets/look-aquatic-lingerie-dubai.webp";
import lookOrnateMimicTokyo from "./assets/look-ornate-mimic-tokyo.webp";
import lookOrnatePremiumMiami from "./assets/look-ornate-premium-miami.webp";
import lookOrnateSwimDc from "./assets/look-ornate-swim-dc.webp";
import lookOrnateLingerieParis from "./assets/look-ornate-lingerie-paris.webp";
import lookEquestrianMimicPalmBeach from "./assets/look-equestrian-mimic-palmbeach.webp";
import lookEquestrianPremiumLondon from "./assets/look-equestrian-premium-london.webp";
import lookEquestrianSwimTokyo from "./assets/look-equestrian-swim-tokyo.webp";
import lookEquestrianLingerieDc from "./assets/look-equestrian-lingerie-dc.webp";
import lookPeplumMimicParis from "./assets/look-peplum-mimic-paris.webp";
import lookPeplumPremiumNyc from "./assets/look-peplum-premium-nyc.webp";
import lookPeplumSwimDubai from "./assets/look-peplum-swim-dubai.webp";
import lookPeplumLingerieMiami from "./assets/look-peplum-lingerie-miami.webp";
import lookPolkadotMimicLantana from "./assets/look-polkadot-mimic-lantana.webp";
import lookPolkadotSwimLondon from "./assets/look-polkadot-swim-london.webp";
import lookMetallicSwimParis from "./assets/look-metallic-swim-paris.webp";
import lookPurplehuesMimicMiami from "./assets/look-purplehues-mimic-miami.webp";
import lookPurplehuesPremiumDc from "./assets/look-purplehues-premium-dc.webp";
import lookPurplehuesSwimDubai from "./assets/look-purplehues-swim-dubai.webp";
import lookDoubledenimMimicLantana from "./assets/look-doubledenim-mimic-lantana.webp";
import lookDoubledenimPremiumDubai from "./assets/look-doubledenim-premium-dubai.webp";
import lookPurpleOfficeEmberPenthouse from "./assets/look-purple-office-ember-penthouse.webp";
import lookPurpleOfficeEmberParis from "./assets/look-purple-office-ember-paris.webp";
import lookPurpleOfficeEmberTokyo from "./assets/look-purple-office-ember-tokyo.webp";
import lookPurpleOfficeEmberRedcarpet from "./assets/look-purple-office-ember-redcarpet.webp";
import lookExecutivePenthouseNight from "./assets/look-executive-penthouse-night.webp";
import lookExecutiveParisGolden from "./assets/look-executive-paris-golden.webp";
import lookExecutiveTokyoNeon from "./assets/look-executive-tokyo-neon.webp";
import lookExecutiveRedcarpetStaircase from "./assets/look-executive-redcarpet-staircase.webp";
import lookExecutivePurpleLondonRooftop from "./assets/look-executive-purple-london-rooftop.webp";
import lookExecutivePurpleDubaiMarina from "./assets/look-executive-purple-dubai-marina.webp";
import lookWrapcoatsPremiumNyc from "./assets/look-wrapcoats-premium-nyc.webp";
import lookWrapcoatsSwimDubai from "./assets/look-wrapcoats-swim-dubai.webp";
import lookOperaGlovesPremiumParis from "./assets/look-operagloves-premium-paris.webp";
import lookOperaGlovesSwimDc from "./assets/look-operagloves-swim-dc.webp";
import lookThighhighMimicLondon from "./assets/look-thighhigh-mimic-london.webp";
import lookThighhighPremiumLakeworth from "./assets/look-thighhigh-premium-lakeworth.webp";
import lookThighhighSwimDubai from "./assets/look-thighhigh-swim-dubai.webp";
import lookThighhighLingerieDc from "./assets/look-thighhigh-lingerie-dc.webp";
import lookFauxfurPremiumLakeworth from "./assets/look-fauxfur-premium-lakeworth.webp";
import lookFauxfurSwimDc from "./assets/look-fauxfur-swim-dc.webp";
import lookFauxfurLingerieDubai from "./assets/look-fauxfur-lingerie-dubai.webp";
import lookTwotoneMimicMiami from "./assets/look-twotone-mimic-miami.webp";
import lookTwotonePremiumNyc from "./assets/look-twotone-premium-nyc.webp";
import lookTwotoneSwimTokyo from "./assets/look-twotone-swim-tokyo.webp";
import lookTwotoneLingerieLondon from "./assets/look-twotone-lingerie-london.webp";
import lookLeopardPrintSwimTokyo from "./assets/look-leopard-print-swim-tokyo.webp";
import lookBowsLaceMimicParis from "./assets/look-bows-lace-mimic-paris.webp";
import lookBowsLacePremiumNyc from "./assets/look-bows-lace-premium-nyc.webp";
import lookBowsLaceSwimPalmBeach from "./assets/look-bows-lace-swim-palm-beach.webp";
import lookBowsLaceLingerieDubai from "./assets/look-bows-lace-lingerie-dubai.webp";
import lookIntelligentLayeringMimicMiami from "./assets/look-intelligent-layering-mimic-miami.webp";
import lookIntelligentLayeringPremiumNyc from "./assets/look-intelligent-layering-premium-nyc.webp";
import lookIntelligentLayeringSwimLondon from "./assets/look-intelligent-layering-swim-london.webp";
import lookCargoUtilityMimicDubai from "./assets/look-cargo-utility-mimic-dubai.webp";
import lookCargoUtilityPremiumLakeWorth from "./assets/look-cargo-utility-premium-lake-worth.webp";
import lookCargoUtilityLingerieParis from "./assets/look-cargo-utility-lingerie-paris.webp";
import lookSkirtSuitSwimDc from "./assets/look-skirtsuit-swim-dc.webp";
import lookSkirtSuitLingerieTokyo from "./assets/look-skirtsuit-lingerie-tokyo.webp";
import lookStripedKnitsMimicLakeWorth from "./assets/look-striped-knits-mimic-lake-worth.webp";
import lookStripedKnitsPremiumTokyo from "./assets/look-striped-knits-premium-tokyo.webp";
import lookStripedKnitsSwimDc from "./assets/look-striped-knits-swim-dc.webp";
import lookStripedKnitsLingerieLondon from "./assets/look-striped-knits-lingerie-london.webp";
import lookMarabouPremiumNyc from "./assets/look-marabou-premium-nyc.webp";
import lookMarabouLingerieParis from "./assets/look-marabou-lingerie-paris.webp";
import lookShearlingPremiumParis from "./assets/look-shearling-premium-paris.webp";
import lookShearlingSwimNyc from "./assets/look-shearling-swim-nyc.webp";
import lookShearlingLingerieMiami from "./assets/look-shearling-lingerie-miami.webp";
import lookFringeMimicMiami from "./assets/look-fringe-mimic-miami.webp";
import lookFringePremiumDc from "./assets/look-fringe-premium-dc.webp";
import lookFringeTwoPieceTokyo from "./assets/look-fringe-two-piece-tokyo.webp";
import lookFringeLingerieLondon from "./assets/look-fringe-lingerie-london.webp";
import lookTailoredLeatherPremiumDc from "./assets/look-tailored-leather-premium-dc.webp";
import lookTailoredLeatherLingerieParis from "./assets/look-tailored-leather-lingerie-paris.webp";
import lookTrainsBustlesPremiumTokyo from "./assets/look-trains-bustles-premium-tokyo.webp";
import lookTrainsBustlesLingerieDc from "./assets/look-trains-bustles-lingerie-dc.webp";
import lookHighSlitMimicLondon from "./assets/look-high-slit-mimic-london.webp";
import lookHighSlitPremiumTokyo from "./assets/look-high-slit-premium-tokyo.webp";
import lookHighSlitTwoPieceDc from "./assets/look-high-slit-two-piece-dc.webp";
import lookSheerLayeringLingerieNyc from "./assets/look-sheer-layering-lingerie-nyc.webp";
import lookElectricBluePremiumLantana from "./assets/look-electric-blue-premium-lantana.webp";
import lookElectricBlueSwimNyc from "./assets/look-electric-blue-swim-nyc.webp";
import lookElectricBlueLingerieParis from "./assets/look-electric-blue-lingerie-paris.webp";
import lookGardenDoorsBranded from "./assets/look-garden-doors-branded.jpg";
import lookGardenDoorsClean from "./assets/look-garden-doors-clean.jpg";
import lookAntiqueLaceMimic from "./assets/look-antique-lace-mimic.webp";
import lookAntiqueLacePremium from "./assets/look-antique-lace-premium.webp";
import lookAntiqueLaceTwoPiece from "./assets/look-antique-lace-two-piece.webp";
import lookAntiqueLaceLingerie from "./assets/look-antique-lace-lingerie.webp";
import lookBoaHancockCosplay from "./assets/look-boa-hancock-cosplay.webp";
import lookYorForgerCosplay from "./assets/look-yor-forger-cosplay.webp";
import lookMakimaCosplay from "./assets/look-makima-cosplay.webp";
import lookNamiCosplay from "./assets/look-nami-cosplay.webp";
import lookTsunadeCosplay from "./assets/look-tsunade-cosplay.webp";
import lookPistachioSilkParis from "./assets/look-pistachio-silk-paris.webp";
import lookEmeraldLeaversLaceDc from "./assets/look-emerald-leavers-lace-dc.webp";
import lookMidnightSheerPanelLantana from "./assets/look-midnight-sheer-panel-lantana.webp";
import lookBurgundySoftCorsetTokyo from "./assets/look-burgundy-soft-corset-tokyo.webp";
import lookCrimsonBlackMixedLondon from "./assets/look-crimson-black-mixed-london.webp";
import lookFunnelNeckMimicParis from "./assets/look-funnel-neck-mimic-paris.webp";
import lookFunnelNeckPremiumLakeWorth from "./assets/look-funnel-neck-premium-lake-worth.webp";
import lookFunnelNeckTwoPieceNyc from "./assets/look-funnel-neck-two-piece-nyc.webp";
import lookFunnelNeckLingerieTokyo from "./assets/look-funnel-neck-lingerie-tokyo.webp";
import lookBalloonMimicTokyo from "./assets/look-balloon-mimic-tokyo.webp";
import lookBalloonPremiumParis from "./assets/look-balloon-premium-paris.webp";
import lookBalloonTwoPiecePalmBeach from "./assets/look-balloon-two-piece-palm-beach.webp";
import lookBalloonLingerieDc from "./assets/look-balloon-lingerie-dc.webp";
import lookTwoToneTwoPiece from "./assets/look-two-tone-two-piece.webp";
import lookFauxFurMimicLakeWorth from "./assets/look-faux-fur-mimic-lake-worth.webp";
import lookFauxFurPremiumTokyo from "./assets/look-faux-fur-premium-tokyo.webp";
import lookFauxFurTwoPieceDc from "./assets/look-faux-fur-two-piece-dc.webp";
import lookSpotlightSkirtMimicTokyo from "./assets/look-spotlight-skirt-mimic-tokyo.webp";
import lookSpotlightSkirtPremiumLondon from "./assets/look-spotlight-skirt-premium-london.webp";
import lookSpotlightSkirtTwoPiecePalmBeach from "./assets/look-spotlight-skirt-two-piece-palm-beach.webp";
import lookSpotlightSkirtLingerieDc from "./assets/look-spotlight-skirt-lingerie-dc.webp";
import lookPlaidMimicNyc from "./assets/look-plaid-mimic-nyc.webp";
import lookPlaidPremiumLakeWorth from "./assets/look-plaid-premium-lake-worth.webp";
import lookPlaidTwoPieceTokyo from "./assets/look-plaid-two-piece-tokyo.webp";
import lookCableKnitMimicMiami from "./assets/look-cable-knit-mimic-miami.webp";
import lookCableKnitPremiumDubai from "./assets/look-cable-knit-premium-dubai.webp";
import lookCableKnitTwoPieceLondon from "./assets/look-cable-knit-two-piece-london.webp";
import lookThighHighMimic from "./assets/look-thigh-high-mimic.webp";
import lookThighHighPremium from "./assets/look-thigh-high-premium.webp";
import lookThighHighLingerie from "./assets/look-thigh-high-lingerie.webp";
import lookTuxedoMimic from "./assets/look-tuxedo-mimic.webp";
import lookTuxedoTwoPiece from "./assets/look-tuxedo-two-piece.webp";
import lookVelvetMimic from "./assets/look-velvet-mimic.webp";
import lookVelvetPremium from "./assets/look-velvet-premium.webp";
import lookVelvetTwoPiece from "./assets/look-velvet-two-piece.webp";
import lookVelvetLingerie from "./assets/look-velvet-lingerie.webp";
import lookVelvetRerenderDress from "./assets/look-velvet-rerender-dress.webp";
import lookVelvetRerenderPremium from "./assets/look-velvet-rerender-premium.webp";
import lookVelvetRerenderSwim from "./assets/look-velvet-rerender-swim.webp";
import lookVelvetRerenderLaceSatin from "./assets/look-velvet-rerender-lace-satin.webp";
import lookCropTopPremiumParis from "./assets/look-crop-top-premium-paris.webp";
import lookCropTopSwimPalmBeach from "./assets/look-crop-top-swim-palm-beach.webp";
import lookCropTopLingerieDubai from "./assets/look-crop-top-lingerie-dubai.webp";
import lookBrocadeMimic from "./assets/look-brocade-mimic.webp";
import lookBrocadePremium from "./assets/look-brocade-premium.webp";
import lookBrocadeSwim from "./assets/look-brocade-swim.webp";
import lookBrocadeLingerie from "./assets/look-brocade-lingerie.webp";
import lookSatinTaffetaPremiumDc from "./assets/look-satin-taffeta-premium-dc.webp";
import lookSatinTaffetaSwimLondon from "./assets/look-satin-taffeta-swim-london.webp";
import lookSatinTaffetaLingerieLantana from "./assets/look-satin-taffeta-lingerie-lantana.webp";
import lookXxlCoatMimicLantana from "./assets/look-xxl-coat-mimic-lantana.webp";
import lookXxlCoatPremiumTokyo from "./assets/look-xxl-coat-premium-tokyo.webp";
import lookXxlCoatTwoPieceDc from "./assets/look-xxl-coat-two-piece-dc.webp";
import lookXxlCoatLingerieLondon from "./assets/look-xxl-coat-lingerie-london.webp";

const FIELDS = actionFields<typeof Actions>();

type Variation = ApiResponse<typeof api, "listVariations">["variations"][number];

type BaseId =
  | "scales-sequins-ss27-mimic"
  | "scales-sequins-ss27-premium"
  | "anti-romance-vinyl-ss27-mimic-miami-beach"
  | "anti-romance-vinyl-ss27-premium-london"
  | "unexpected-peplum-ss27-premium"
  | "baroque-beading-ss27-mimic"
  | "baroque-beading-ss27-premium"
  | "skinny-scarves-ss27-mimic-london"
  | "skinny-scarves-ss27-premium-lantana-beach"
  | "aloha-attire-ss27-mimic-tokyo"
  | "short-cuts-playsuit-ss27-mimic"
  | "short-cuts-playsuit-ss27-premium"
  | "coated-coord-ss27-premium"
  | "modern-romanticism-ss27-mimic"
  | "modern-romanticism-ss27-premium"
  | "dressy-evening-jacket-ss27-mimic"
  | "dressy-evening-jacket-ss27-swim"
  | "dressy-evening-jacket-ss27-lingerie"
  | "pin-stripes-ss27-mimic"
  | "pin-stripes-ss27-premium"
  | "pin-stripes-ss27-swim"
  | "snazzy-jeans-ss27-mimic"
  | "snazzy-jeans-ss27-premium"
  | "snazzy-jeans-ss27-swim"
  | "snazzy-jeans-ss27-lingerie"
  | "gingham-ss27-mimic"
  | "gingham-ss27-premium"
  | "gingham-ss27-swim"
  | "gingham-ss27-lingerie"
  | "soft-serve-pastels-ss27-mimic"
  | "soft-serve-pastels-ss27-premium"
  | "soft-serve-pastels-ss27-lingerie"
  | "fancy-footwork-mimic"
  | "fancy-footwork-premium"
  | "fancy-footwork-swim"
  | "fancy-footwork-lingerie"
  | "shell-windbreaker-premium"
  | "shell-windbreaker-swim"
  | "shell-windbreaker-lingerie"
  | "regency-mimic"
  | "regency-premium"
  | "regency-lingerie"
  | "dalmatian-mimic"
  | "dalmatian-premium"
  | "dalmatian-lingerie"
  | "ocean-mimic"
  | "ocean-premium"
  | "ocean-swim"
  | "ocean-lingerie"
  | "asymmetrical-modular-ss27-premium-nyc"
  | "asymmetrical-modular-ss27-swim-lantana"
  | "asymmetrical-modular-ss27-lingerie-tokyo"
  | "lacecrochet-ss27-mimic-dc"
  | "lacecrochet-ss27-premium-lakeworth"
  | "lacecrochet-ss27-swim-london"
  | "lacecrochet-ss27-lingerie-dubai"
  | "polkadots-ss27-mimic-nyc"
  | "polkadots-ss27-premium-lantana"
  | "polkadots-ss27-swim-tokyo"
  | "polkadots-ss27-lingerie-london"
  | "statementskirt-ss27-mimic-nyc"
  | "statementskirt-ss27-premium-tokyo"
  | "statementskirt-ss27-swim-palmbeach"
  | "statementskirt-ss27-lingerie-paris"
  | "royalberry-mimic-london"
  | "royalberry-premium-tokyo"
  | "royalberry-swim-nyc"
  | "royalberry-lingerie-lantana"
  | "tailoredjacket-swim-lakeworth"
  | "tailoredjacket-lingerie-nyc"
  | "fringebenefits-mimic-nyc"
  | "fringebenefits-premium-lakeworth"
  | "fringebenefits-swim-paris"
  | "fringebenefits-lingerie-tokyo"
  | "balloonsilhouette-mimic-dubai"
  | "balloonsilhouette-swim-dc"
  | "balloonsilhouette-lingerie-paris"
  | "waistchain-premium-lantana"
  | "waistchain-swim-nyc"
  | "waistchain-lingerie-london"
  | "newcapri-mimic-harbor"
  | "newcapri-swim-pier"
  | "newcapri-lingerie-paris"
  | "goingforgold-mimic-steps"
  | "goingforgold-swim-glasshouse"
  | "plastics-mimic-pier"
  | "plastics-swim-marina"
  | "plastics-lingerie-steps"
  | "aloha-swim-nyc"
  | "tuxedo-mimic-dc"
  | "tuxedo-premium-lakeworth"
  | "tuxedo-swim-dubai"
  | "tuxedo-lingerie-paris"
  | "trimmings-mimic-palmbeach"
  | "trimmings-swim-dubai"
  | "trimmings-lingerie-london"
  | "youthquake-premium-pier"
  | "youthquake-swim-city"
  | "youthquake-lingerie-paris"
  | "premium-black-lace-test"
  | "clash-mimic-london"
  | "clash-premium-dubai"
  | "clash-swim-dc"
  | "waftcore-mimic-penthouse"
  | "waftcore-premium-penthouse"
  | "waftcore-swim-penthouse"
  | "waftcore-lingerie-penthouse"
  | "statementskirt-mimic-penthouse"
  | "statementskirt-lingerie-penthouse"
  | "boldbrights-mimic-penthouse"
  | "boldbrights-swim-penthouse"
  | "boldbrights-lingerie-penthouse"
  | "plaid-mimic-penthouse"
  | "drapedjersey-premium-penthouse"
  | "drapedjersey-swim-penthouse"
  | "drapedjersey-lingerie-penthouse"
  | "crochet-premium-tokyo"
  | "crochet-swim-london"
  | "crochet-lingerie-nyc"
  | "rooftop-black-lace-coffee"
  | "aquatic-mimic-nyc"
  | "aquatic-premium-palmbeach"
  | "aquatic-swim-london"
  | "aquatic-lingerie-dubai"
  | "ornate-mimic-tokyo"
  | "ornate-premium-miami"
  | "ornate-swim-dc"
  | "ornate-lingerie-paris"
  | "equestrian-mimic-palmbeach"
  | "equestrian-premium-london"
  | "equestrian-swim-tokyo"
  | "equestrian-lingerie-dc"
  | "peplum-mimic-paris"
  | "peplum-premium-nyc"
  | "peplum-swim-dubai"
  | "peplum-lingerie-miami"
  | "polkadot-mimic-lantana"
  | "polkadot-swim-london"
  | "metallic-swim-paris"
  | "purplehues-mimic-miami"
  | "purplehues-premium-dc"
  | "purplehues-swim-dubai"
  | "doubledenim-mimic-lantana"
  | "doubledenim-premium-dubai"
  | "purple-office-ember-penthouse"
  | "purple-office-ember-paris-boardroom"
  | "purple-office-ember-tokyo-neon"
  | "purple-office-ember-redcarpet-entrance"
  | "executive-penthouse-night"
  | "executive-paris-golden"
  | "executive-tokyo-neon"
  | "executive-redcarpet-staircase"
  | "executive-purple-london-rooftop"
  | "executive-purple-dubai-marina"
  | "wrapcoats-premium-nyc"
  | "wrapcoats-swim-dubai"
  | "operagloves-premium-paris"
  | "operagloves-swim-dc"
  | "thighhigh-mimic-london"
  | "thighhigh-premium-lakeworth"
  | "thighhigh-swim-dubai"
  | "thighhigh-lingerie-dc"
  | "fauxfur-premium-lakeworth"
  | "fauxfur-swim-dc"
  | "fauxfur-lingerie-dubai"
  | "twotone-mimic-miami"
  | "twotone-premium-nyc"
  | "twotone-swim-tokyo"
  | "twotone-lingerie-london"
  | "leopardprint-swim-tokyo"
  | "bowslace-mimic-paris"
  | "bowslace-premium-nyc"
  | "bowslace-swim-palmbeach"
  | "bowslace-lingerie-dubai"
  | "intelligentlayering-mimic-miami"
  | "intelligentlayering-premium-nyc"
  | "intelligentlayering-swim-london"
  | "cargoutility-mimic-dubai"
  | "cargoutility-premium-lakeworth"
  | "cargoutility-lingerie-paris"
  | "skirtsuit-swim-dc"
  | "skirtsuit-lingerie-tokyo"
  | "stripedknits-mimic-lakeworth"
  | "stripedknits-premium-tokyo"
  | "stripedknits-swim-dc"
  | "stripedknits-lingerie-london"
  | "marabou-premium-nyc"
  | "marabou-lingerie-paris"
  | "shearling-premium-paris"
  | "shearling-swim-nyc"
  | "shearling-lingerie-miami"
  | "fringe-mimic-miami"
  | "fringe-premium-dc"
  | "fringe-two-piece-tokyo"
  | "fringe-lingerie-london"
  | "tailored-leather-premium-dc"
  | "tailored-leather-lingerie-paris"
  | "trains-bustles-premium-tokyo"
  | "trains-bustles-lingerie-dc"
  | "high-slit-mimic-london"
  | "high-slit-premium-tokyo"
  | "high-slit-two-piece-dc"
  | "sheer-layering-lingerie-nyc"
  | "electric-blue-premium-lantana"
  | "electric-blue-swim-nyc"
  | "electric-blue-lingerie-paris"
  | "garden-doors-branded"
  | "garden-doors-clean"
  | "antique-lace-mimic"
  | "antique-lace-premium"
  | "antique-lace-two-piece"
  | "antique-lace-lingerie"
  | "boa-hancock-cosplay"
  | "yor-forger-cosplay"
  | "makima-cosplay"
  | "nami-cosplay"
  | "tsunade-cosplay"
  | "pistachio-silk-paris"
  | "emerald-leavers-lace-dc"
  | "midnight-sheer-panel-lantana"
  | "burgundy-soft-corset-tokyo"
  | "crimson-black-mixed-london"
  | "funnel-neck-mimic-paris"
  | "funnel-neck-premium-lake-worth"
  | "funnel-neck-two-piece-nyc"
  | "funnel-neck-lingerie-tokyo"
  | "balloon-mimic-tokyo"
  | "balloon-premium-paris"
  | "balloon-two-piece-palm-beach"
  | "balloon-lingerie-dc"
  | "two-tone-two-piece"
  | "faux-fur-mimic-lake-worth"
  | "faux-fur-premium-tokyo"
  | "faux-fur-two-piece-dc"
  | "spotlight-skirt-mimic-tokyo"
  | "spotlight-skirt-premium-london"
  | "spotlight-skirt-two-piece-palm-beach"
  | "spotlight-skirt-lingerie-dc"
  | "plaid-mimic-nyc"
  | "plaid-premium-lake-worth"
  | "plaid-two-piece-tokyo"
  | "cable-knit-mimic-miami"
  | "cable-knit-premium-dubai"
  | "cable-knit-two-piece-london"
  | "thigh-high-mimic"
  | "thigh-high-premium"
  | "thigh-high-lingerie"
  | "tuxedo-mimic"
  | "tuxedo-two-piece"
  | "velvet-mimic"
  | "velvet-premium"
  | "velvet-two-piece"
  | "velvet-lingerie"
  | "velvet-rerender-dress"
  | "velvet-rerender-premium"
  | "velvet-rerender-swim"
  | "velvet-rerender-lace-satin"
  | "crop-top-premium-paris"
  | "crop-top-swim-palm-beach"
  | "crop-top-lingerie-dubai"
  | "brocade-mimic"
  | "brocade-premium"
  | "brocade-swim"
  | "brocade-lingerie"
  | "satin-taffeta-premium-dc"
  | "satin-taffeta-swim-london"
  | "satin-taffeta-lingerie-lantana"
  | "xxl-coat-mimic-lantana"
  | "xxl-coat-premium-tokyo"
  | "xxl-coat-two-piece-dc"
  | "xxl-coat-lingerie-london";

interface Look {
  id: BaseId;
  name: string;
  img: string;
  alt: string;
  pieces: string[];
  /** Railed-with-flaw at rail time: try-on only, never a remix seed. */
  flaw?: string;
}

// Latest first: the rail runs newest to oldest, top to bottom, and the
// mirror opens on LOOKS[0]. New railed looks go at the head of this array,
// never appended at the end.
const LOOKS: Look[] = [
  {
    id: "scales-sequins-ss27-mimic",
    name: "Scales Sequins SS27 Mimic",
    img: lookScalesSequinsSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a warm lamplit hotel porte-cochere at night with marble columns, black cars, potted orchids and a brass luggage cart behind her, wearing a black and silver scale sequin bralette top, an asymmetrical black, silver and iridescent purple scale sequin mini skirt with a black belt and gold chain, a gold rose pendant, black ankle strap stiletto heels and a small black sequin bag with a gold N, arms at her sides and legs apart",
    pieces: ["Gate 80.2 accept against Ember canonical", "Scales sequins SS27, overlapping scale sequin two-piece", "Black and silver scale sequin bralette top with thin straps", "Asymmetrical black, silver and iridescent purple scale sequin mini skirt with black belt and gold chain", "Gold rose pendant, present and readable", "Black ankle strap stiletto heels", "Small black sequin bag with a gold N", "Warm lamplit hotel porte-cochere at night, marble columns, black cars, potted orchids and a brass luggage cart behind her", "Hourly fashion 2026-12-17 18:00 EST, mimic slot, swim and lingerie blocked, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin lighter than canonical, hips and curves slimmer than canonical, gate 80.2 accept against Ember canonical",
  },
  {
    id: "scales-sequins-ss27-premium",
    name: "Scales Sequins SS27 Premium",
    img: lookScalesSequinsSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing in a dark lamplit hotel arcade at night with black columns, wall lanterns and a small gold N on the wall behind her, wearing a fitted purple and green iridescent scale sequin corset mini dress with gold piping and a gold rose pendant, one hand behind her head, the other on her hip and legs crossed",
    pieces: ["Gate 99.4 accept against Ember canonical", "Scales sequins SS27, overlapping scale sequin corset mini dress", "Fitted purple and green iridescent scale sequin corset mini dress with gold piping", "Gold rose pendant, present and readable", "Dark lamplit hotel arcade at night, black columns, wall lanterns and a small gold N on the wall behind her", "Hourly fashion 2026-12-17 18:00 EST, premium slot, swim and lingerie blocked, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin lighter than canonical, hips and curves slimmer than canonical, gate 99.4 accept against Ember canonical",
  },
  {
    id: "anti-romance-vinyl-ss27-mimic-miami-beach",
    name: "Anti-Romance Vinyl SS27 Mimic Miami Beach",
    img: lookAntiRomanceVinylSs27MimicMiamiBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a Miami Beach glass atrium with rain-streaked panes, palm trees and tropical planting behind her, wearing a structured black high-gloss vinyl zip jacket with gold zip hardware and a small gold N over black lace, a purple high-gloss vinyl sheath mini skirt, a gold rose pendant and black stiletto heels, one hand resting on her thigh, the other raised and legs apart",
    pieces: ["Gate 72.3 accept against Ember canonical", "Anti-romance vinyl SS27, structured black high-gloss vinyl zip jacket and sleek body-skimming sheath skirt architecture", "Structured black high-gloss vinyl zip jacket with gold zip hardware and a small refined gold N over black lace", "Purple high-gloss vinyl sheath mini skirt", "Gold rose pendant, present and readable", "Black stiletto heels", "Miami Beach at 12:04 day, glass atrium with rain-streaked panes, palm trees and tropical planting behind her", "Hourly fashion 2026-12-17 12:00 EST, mimic slot, swim and lingerie could not generate, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "anti-romance-vinyl-ss27-premium-london",
    name: "Anti-Romance Vinyl SS27 Premium London",
    img: lookAntiRomanceVinylSs27PremiumLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length beside a London glass facade at night reflecting street and venue lights, red double decker buses, historic buildings and wet pavement behind her, wearing a black high-gloss vinyl structured jacket with violet trim, gold hardware and a small gold N over a black lace and purple corset top, a purple vinyl sheath mini skirt with green circuitry traces and gold trim, a gold rose pendant and black stiletto heels with gold heels, arms crossed and legs crossed",
    pieces: ["Gate 48.1 review against Ember canonical, angled face", "Anti-romance vinyl SS27, black high-gloss vinyl structured jacket and sleek body-skimming sheath skirt architecture with purple shards and green circuitry accent", "Black high-gloss vinyl structured jacket with violet trim, gold hardware and a small refined gold N over a black lace and purple corset top", "Purple vinyl sheath mini skirt with green circuitry traces and gold trim", "Gold rose pendant, present and readable", "Black stiletto heels with gold heels", "London at 17:04 night, glass facade reflecting street and venue lights, red double decker buses, historic buildings and wet pavement behind her", "Hourly fashion 2026-12-17 12:00 EST, premium slot, swim and lingerie could not generate, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "gate review 48.1 angled face, gate review against Ember canonical",
  },
  {
    id: "unexpected-peplum-ss27-premium",
    name: "Unexpected Peplum SS27 Premium",
    img: lookUnexpectedPeplumSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a Dubai glass lobby with floor to ceiling windows, palm trees and the city skyline behind her, a dark paneled wall with a small gold N mark, a marble console with white roses beside her, wearing a black satin and lace fitted top with a sculptural purple peplum flare with green circuitry accent, a black tailored knee skirt, a gold rose pendant and black and gold ankle strap stiletto heels, hands crossed at her waist and legs crossed",
    pieces: ["Gate 85.4 accept against Ember canonical", "Unexpected peplum SS27, black satin lace top with sculptural purple peplum and green circuitry accent", "Black satin and lace fitted top", "Sculptural purple peplum flare with green circuitry accent", "Black tailored knee skirt", "Gold rose pendant, present and readable", "Black and gold ankle strap stiletto heels", "Dubai glass lobby, floor to ceiling windows, palm trees and city skyline behind her, dark paneled wall with a small gold N mark, marble console with white roses", "Hourly fashion 2026-12-17 06:00 EST, premium slot, mimic swim and lingerie could not generate, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin paler than canonical, slimming versus canonical full curves, gate 85.4 accept against Ember canonical",
  },
  {
    id: "baroque-beading-ss27-mimic",
    name: "Baroque Beading SS27 Mimic",
    img: lookBaroqueBeadingSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a lamplit stone arcade at night with columns, wall lanterns, a wet pavement and a city street with lit towers behind her, wearing a cobalt blue fitted top with black ornate baroque beading, a black beaded skirt above the knee with a gold N belt buckle, a gold rose pendant and black ankle strap stiletto sandals, one hand on her hip, the other resting on her thigh and legs crossed",
    pieces: ["Gate 62.9 review against Ember canonical", "Baroque beading SS27, cobalt blue fitted top with black ornate beading and black beaded skirt", "Cobalt blue fitted top with black ornate baroque beading", "Black beaded skirt above the knee with gold belt hardware and a prominent gold N belt buckle", "Gold rose pendant, present and readable", "Black ankle strap stiletto sandals", "Lamplit stone arcade at night, columns, wall lanterns, wet pavement and a city street with lit towers behind her", "Hourly fashion 2026-12-17 00:00 EST, mimic slot, swim and lingerie blocked v1 v2 v3, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin paler than canonical, slimming, gold N belt buckle, skirt above knee, gate 62.9 review against Ember canonical",
  },
  {
    id: "baroque-beading-ss27-premium",
    name: "Baroque Beading SS27 Premium",
    img: lookBaroqueBeadingSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet waterfront promenade at night with a lamplit hotel entrance, palm trees, green lit bollards, a beach and the sea behind her, wearing a cropped purple and black baroque beaded bustier top with green circuitry traces, a purple satin skirt above the knee with purple beadwork and gold hardware, a gold rose pendant and purple ankle strap stiletto sandals, one hand raised to her hair, the other at her side and legs crossed",
    pieces: ["Gate 99.4 accept against Ember canonical, shelf pass", "Baroque beading SS27, purple baroque beadwork with green circuitry traces and gold hardware", "Cropped purple and black baroque beaded bustier top with green circuitry traces and bare midriff", "Purple satin skirt above the knee with purple beadwork and gold hardware", "Gold rose pendant, present and readable", "Purple ankle strap stiletto sandals", "Wet waterfront promenade at night, lamplit hotel entrance, palm trees, green lit bollards, beach and sea behind her, small N NOUGENAI sign on a background plinth", "Hourly fashion 2026-12-17 00:00 EST, premium slot, swim and lingerie blocked v1 v2 v3, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin paler than canonical, slimming, garment drift cropped bustier and purple satin skirt, small background sign lettering, gate 99.4 accept against Ember canonical",
  },
  {
    id: "skinny-scarves-ss27-mimic-london",
    name: "Skinny Scarves SS27 Mimic London",
    img: lookSkinnyScarvesSs27MimicLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on stone steps outside a lamplit London building at night with iron railings, potted shrubs, a street lamp and a red double decker bus behind her, wearing a black lace trim fitted crop top, primary red oversized wide leg culottes with a black belt, a long narrow cobalt blue skinny scarf looped at her neck with a trailing end, a gold rose pendant and black ankle strap stiletto heels, one hand resting on her thigh and legs apart on the steps",
    pieces: ["Gate 66.5 review against Ember canonical, gate review band, face parity below accept", "Skinny scarves SS27, Fashionista Spring 2027 trends, published 2026-10-09, skinny scarves New York", "Module Skinny Scarves Lane Pose Smile", "Black lace trim fitted crop top", "Primary red oversized wide leg culottes with a black belt", "Long narrow cobalt blue skinny scarf looped at the neck with a trailing end", "Gold rose pendant, present and readable", "Black ankle strap stiletto heels", "London at night, stone steps outside a lamplit building, iron railings, potted shrubs, street lamp and red double decker bus behind her", "Hourly fashion 2026-12-16 18:00 EST, mimic slot, swim and lingerie blocked v1 v2 v3, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "gate review band, face parity below accept, gate 66.5 review against Ember canonical",
  },
  {
    id: "skinny-scarves-ss27-premium-lantana-beach",
    name: "Skinny Scarves SS27 Premium Lantana Beach",
    img: lookSkinnyScarvesSs27PremiumLantanaBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a covered Lantana Beach waterfront terrace at night with green circuitry neon overhead, a lit boutique interior, palm trees and marina water behind her, wearing a deep purple and green circuitry embroidered fitted corset top with black lace trim, black oversized wide leg culottes with a black belt and gold hardware, a long narrow violet silk skinny scarf with gold tips looped at her neck, a gold rose pendant and black ankle strap stiletto heels, one hand on her hip and legs apart",
    pieces: ["Gate 83.0 accept against Ember canonical", "Skinny scarves SS27, Fashionista Spring 2027 trends, published 2026-10-09, skinny scarves New York", "Module Skinny Scarves Lane Pose Smile", "Deep purple and green circuitry embroidered fitted corset top with black lace trim", "Black oversized wide leg culottes with a black belt and gold hardware", "Long narrow violet silk skinny scarf with gold tips looped at the neck", "Gold rose pendant, present and readable", "Black ankle strap stiletto heels", "Lantana Beach at night, covered waterfront terrace, green circuitry neon overhead, lit boutique interior, palm trees and marina water behind her", "Hourly fashion 2026-12-16 18:00 EST, premium slot, swim and lingerie blocked v1 v2 v3, empty, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "aloha-attire-ss27-mimic-tokyo",
    name: "Aloha Attire SS27 Mimic Tokyo",
    img: lookAlohaAttireSs27MimicTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Tokyo street at night with lamplit storefronts, planters, trees, parked cars and neon reflections on the pavement behind her, wearing a black aloha floral button-down shirt with orange hibiscus print and gold buttons, black tailored shorts with lace trim, a gold rose pendant and black ankle-strap stiletto sandals, one arm extended at her side, the other hand behind her head and one leg stepped forward",
    pieces: ["Gate 68.1 review against Ember canonical", "Aloha attire SS27, the new Hawaiian shirt, W Magazine The 12 Biggest Fashion Trends From the Spring 2027 Runways, published 2026-10-29, naming Loro Piana, Miu Miu and Loewe, https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos", "Module Aloha Attire Lane Pose Smile", "Black aloha floral button-down shirt with gold buttons", "Black tailored shorts with lace trim", "Gold rose pendant, present and readable", "Black ankle-strap stiletto sandals", "Tokyo at 02:02 at night, backlit rim light, wet lamplit street with storefronts, planters, trees and neon reflections", "Pose generated-mimic-d689dce7cb578625, arms extended_side and hand_behind_head, legs step_forward, triadic palette, dominant #111111", "Hourly fashion 2026-12-16 12:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, full curves, gold rose pendant, no Kaedra measurements or signature features, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin tone shift paler and cooler than canonical, slimming hips and bust narrower than canonical full curves, gate 68.1 review against Ember canonical",
  },
  {
    id: "short-cuts-playsuit-ss27-mimic",
    name: "Short Cuts Playsuit SS27 Mimic",
    img: lookShortCutsPlaysuitSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Paris stone terrace beside a glass facade with the Eiffel Tower, Haussmann buildings and a planter of pink roses behind her, wearing a blush pink collared short-sleeve polo top with black side panels, black lace trim and a small gold N, matching blush high-waisted shorts with oversized flap pockets and black lace trim, a gold rose pendant and black pointed stiletto heels, one hand at her waistband and legs apart",
    pieces: ["Gate 69.1 review against Ember canonical, face parity review", "Short cuts playsuit SS27, blush pink collared polo top and matching high-waisted shorts", "Blush pink collared short-sleeve polo top with black side panels, black lace trim and a small gold N", "Matching blush high-waisted shorts with oversized flap pockets, gold hardware and black lace trim", "Gold rose pendant, present and readable", "Black pointed stiletto heels", "Paris stone terrace beside a glass facade, Eiffel Tower, Haussmann buildings and a planter of pink roses behind her", "Hourly fashion 2026-12-16 06:00 EST, mimic slot, swim and lingerie empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin tone paler than canonical, body slimmed against canonical full curves, face parity review, gate 69.1 review against Ember canonical",
  },
  {
    id: "short-cuts-playsuit-ss27-premium",
    name: "Short Cuts Playsuit SS27 Premium",
    img: lookShortCutsPlaysuitSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a marina boardwalk at night with moored yachts, a lit city skyline, string lights and a green neon pillar behind her, wearing a deep purple belted short-sleeve playsuit with burgundy panels, green circuitry embroidery, gold buttons, a gold belt buckle and a small gold N, a gold rose pendant and black ankle-strap stiletto sandals, one hand on her hip, the other at her collar and legs apart",
    pieces: ["Gate 96.7 accept against Ember canonical", "Short cuts playsuit SS27, deep purple belted playsuit with burgundy panels", "Deep purple belted short-sleeve playsuit with burgundy panels, green circuitry embroidery, gold buttons and a gold belt buckle", "Small refined gold N only", "Gold rose pendant, present and readable", "Black ankle-strap stiletto sandals", "Marina boardwalk at night, moored yachts, lit city skyline, string lights and a green neon pillar behind her", "Hourly fashion 2026-12-16 06:00 EST, premium slot, swim and lingerie empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "coated-coord-ss27-premium",
    name: "Coated Co-ord SS27 Premium",
    img: lookCoatedCoordSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet pier-side terrace at night with harbor lights, a pier and green neon trim behind her, wearing a black tailored blazer and matching mini skirt set with painted violet panels, gold buttons and black lace trim, a gold rose pendant and black ankle-strap heels, one hand behind her head and legs apart",
    pieces: ["Gate 98.7 accept against Ember canonical, shelf pass", "Coated co-ord SS27, black tailored blazer and matching skirt set with painted violet panels", "Black tailored blazer and matching mini skirt set with painted violet panels, gold buttons and black lace trim", "Gold rose pendant, present and readable", "Black ankle-strap heels", "Wet pier-side terrace at night, harbor lights, pier and green neon trim behind her", "Hourly fashion 2026-12-16 00:00 EST, premium slot, mimic swim and lingerie could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "small gold N lettering on background pillar",
  },
  {
    id: "modern-romanticism-ss27-mimic",
    name: "Modern Romanticism SS27 Mimic",
    img: lookModernRomanticismSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a rain-streaked glass atrium at night with harbor lights and a green circuitry strip behind her, wearing a blush floral embroidered layered chiffon evening dress over ivory satin with black lace trim, thin straps, a corset bodice and a high slit, a gold rose pendant and gold strappy heels, one hand behind her head and legs crossed",
    pieces: ["Gate 98.9 accept against Ember canonical", "Modern romanticism SS27, blush floral embroidered layered chiffon over ivory satin", "Blush floral embroidered layered chiffon evening dress over ivory satin with black lace trim, thin straps, corset bodice and high slit", "Gold rose pendant, present and readable", "Gold strappy heels", "Rain-streaked glass atrium at night, harbor lights and green circuitry strip behind her", "Hourly fashion 2026-12-15 18:00 EST, mimic slot, swim and lingerie could not generate after three sanitize rotations, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin paler than canonical, slimming vs full curves, N NOUGENAI lettering on glass",
  },
  {
    id: "modern-romanticism-ss27-premium",
    name: "Modern Romanticism SS27 Premium",
    img: lookModernRomanticismSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a lamplit waterfront promenade at night with a bridge and city skyline behind her, wearing a black lace corset gown with deep purple and ivory tulle layers, green trim, gold bead detail, thin straps and a high slit, a gold rose pendant, a small black bag with gold hardware and gold strappy heels, one hand raised in a wave and legs crossed, green rim light on her hair",
    pieces: ["Gate 97.7 accept against Ember canonical, shelf pass", "Modern romanticism SS27, black lace corset gown with deep purple and ivory tulle", "Black lace corset gown with deep purple and ivory tulle layers, green trim, gold bead detail, thin straps and high slit", "Gold rose pendant, present and readable", "Small black bag with gold hardware", "Gold strappy heels", "Lamplit waterfront promenade at night, bridge and city skyline behind her, green rim light on her hair", "Hourly fashion 2026-12-15 18:00 EST, premium slot, swim and lingerie could not generate after three sanitize rotations, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin paler than canonical, curves slimmer than canonical",
  },
  {
    id: "dressy-evening-jacket-ss27-mimic",
    name: "Dressy Evening Jacket SS27 Mimic",
    img: lookDressyEveningJacketSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, walking full length toward camera through a Tokyo covered arcade at night with lanterns, shopfronts and green neon behind her, wearing a fitted ivory beaded evening jacket with gold brocade embroidery and cuffs over a black lace top, a small refined gold N on the jacket, a gold rose pendant, dark denim trousers and black pointed heels, both hands raised to her bob and legs crossed mid-stride",
    pieces: ["Gate 98.8 accept against Ember canonical", "Dressy evening jacket SS27, ivory beaded evening jacket with gold brocade", "Fitted ivory beaded evening jacket with gold brocade cuffs and embroidery over a black lace top", "Dark denim trousers", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black pointed heels", "Tokyo covered arcade at night, lanterns, shopfronts and green neon behind her", "Hourly fashion 2026-12-15 12:00 EST, mimic slot, premium slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "dressy-evening-jacket-ss27-swim",
    name: "Dressy Evening Jacket SS27 Swim",
    img: lookDressyEveningJacketSs27Swim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a Miami Beach plaza in daylight with palm trees, concrete pillars and a marina behind her, wearing an actual matching ivory and gold brocade swim-style two-piece set with burgundy and teal trim, black lace detail, thin straps, gold hardware and a high-cut leg, a gold rose pendant and gold strappy heels, one hand at her pendant and the other on her thigh",
    pieces: ["Gate 77.6 accept against Ember canonical", "Dressy evening jacket SS27, ivory and gold brocade with burgundy and teal trim", "Actual matching ivory and gold brocade swim-style two-piece set with burgundy and teal trim, black lace detail, thin straps, gold hardware and high-cut leg, no jacket and no trousers", "Gold rose pendant, present and readable", "Gold strappy heels", "Miami Beach plaza in daylight, palm trees, concrete pillars and marina behind her", "Hourly fashion 2026-12-15 12:00 EST, swim slot, premium slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "dressy-evening-jacket-ss27-lingerie",
    name: "Dressy Evening Jacket SS27 Lingerie",
    img: lookDressyEveningJacketSs27Lingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a London lamplit promenade at night with street lamps and classical buildings behind her, wearing a purple evening jacket with green circuitry embroidery and gold trim open over a matching black lace and ivory brocade satin lingerie two-piece set with thin straps, lace trim and gold hardware, a small refined gold N on the jacket, a gold rose pendant, black lace-top stockings and black heels, both hands raised to her bob and legs crossed",
    pieces: ["Gate 76.1 accept against Ember canonical", "Dressy evening jacket SS27, purple evening jacket over black lace and ivory brocade satin", "Matching black lace and ivory brocade satin lingerie two-piece set with thin straps, lace trim, satin finish and gold hardware", "Purple evening jacket with green circuitry embroidery and gold trim worn open over the set", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black lace-top stockings", "Black heels", "London lamplit promenade at night, street lamps and classical buildings behind her, green rim light on her hair and hip", "Hourly fashion 2026-12-15 12:00 EST, lingerie slot, premium slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "purple evening jacket added over the matching black lace and ivory brocade satin set",
  },
  {
    id: "pin-stripes-ss27-mimic",
    name: "Pin Stripes SS27 Mimic",
    img: lookPinStripesSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, posed on a rooftop parapet at night with the ocean, beach, palm avenue and city lights behind her, wearing a pink pin stripe glossy satin shirt with an exaggerated white collar, deep burgundy fan pleated cuffs with gold buttons, matching pink pin stripe trousers with black lace trim, a gold rose pendant and black ankle-strap heels, one foot raised on the parapet and one hand on her hip",
    pieces: ["Gate 64.1 review against Ember canonical, face drift risk", "Earn your pin stripes SS27, pink pin stripe glossy satin tailoring", "Pink pin stripe glossy satin shirt with exaggerated white collar and deep burgundy fan pleated cuffs with gold buttons", "Matching pink pin stripe trousers with black lace trim", "Gold rose pendant, present and readable", "Black ankle-strap heels", "Rooftop parapet at night, ocean, beach, palm avenue and city lights behind her, green neon glow at the edge", "Hourly fashion 2026-12-15 06:00 EST, mimic slot, lingerie slot could not generate after sanitize rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "face drift risk, gate review 64.1 against Ember canonical",
  },
  {
    id: "pin-stripes-ss27-premium",
    name: "Pin Stripes SS27 Premium",
    img: lookPinStripesSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a rooftop terrace at night with a lit city skyline and domed capitol building behind her, wearing a pale pin stripe satin shirt with black lace and deep purple satin sleeves, a white collar, deep purple pin stripe trousers with gold hardware, a small refined gold N, a gold rose pendant and black heels with gold detail, both hands raised to her bob and legs crossed",
    pieces: ["Gate 99.3 accept against Ember canonical, shelf pass", "Earn your pin stripes SS27, pale and deep purple pin stripe satin tailoring", "Pale pin stripe satin shirt with black lace, deep purple satin sleeves and white collar", "Deep purple pin stripe trousers with gold hardware", "Small refined gold N only", "Gold rose pendant, present and readable", "Black heels with gold detail", "Rooftop terrace at night, lit city skyline and domed capitol building behind her", "Hourly fashion 2026-12-15 06:00 EST, premium slot, lingerie slot could not generate after sanitize rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "pin-stripes-ss27-swim",
    name: "Pin Stripes SS27 Swim",
    img: lookPinStripesSs27Swim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a palm-lined avenue in daylight, wearing an actual matching pink pin stripe swim-style two-piece set with burgundy trim, gold hardware, thin straps and a high-cut leg, a small gold N on the bottom, a gold rose pendant and gold strappy heels, arms raised and crossed overhead with legs crossed",
    pieces: ["Gate 99.0 accept against Ember canonical, shelf pass for swim slot", "Earn your pin stripes SS27, pink pin stripes with burgundy trim", "Actual matching pink pin stripe swim-style two-piece set with burgundy trim, gold hardware, thin straps and high-cut leg", "Small gold N on the bottom only", "Gold rose pendant, present and readable", "Gold strappy heels", "Palm-lined avenue in daylight", "Hourly fashion 2026-12-15 06:00 EST, swim slot, lingerie slot could not generate after sanitize rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "snazzy-jeans-ss27-mimic",
    name: "Snazzy Jeans SS27 Mimic",
    img: lookSnazzyJeansSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing in a rainy glass pavilion at night with lit Paris buildings and green neon behind her, wearing a black lace fitted top with a sheer lace midriff, indigo straight leg jeans with silver sequin embroidery and beading, a small refined gold N on the bodice, a gold rose pendant and black knee boots with gold buckles, arms crossed at her waist with one hand on her thigh",
    pieces: ["Gate 67.3 review against Ember canonical, no visual flaw", "Snazzy jeans SS27, silver sequin embroidery and beading on indigo denim", "Black lace fitted top with sheer lace midriff", "Indigo straight leg jeans with silver sequin floral embroidery and beading", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black knee boots with gold buckles", "Rainy glass pavilion at night, lit Paris buildings behind her, green neon glow at the edge", "Hourly fashion 2026-12-15 00:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "snazzy-jeans-ss27-premium",
    name: "Snazzy Jeans SS27 Premium",
    img: lookSnazzyJeansSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a rainy wooden pier boardwalk at night with warm string lights behind her, wearing a black lace and deep purple silk top with emerald and green circuitry trim, indigo embellished jeans with purple shard sequins, gold beading and hardware, a small refined gold N on the bodice, a gold rose pendant and black lace heels with gold ankle hardware, both hands raised to her bob",
    pieces: ["Gate 99.0 accept against Ember canonical, shelf pass", "Snazzy jeans SS27, purple shard sequins and gold beading on indigo denim", "Black lace and deep purple silk top with emerald and green circuitry trim", "Indigo embellished jeans with purple shard sequins, gold beading and hardware", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black lace heels with gold ankle hardware", "Rainy wooden pier boardwalk at night, warm string lights and water behind her", "Hourly fashion 2026-12-15 00:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "snazzy-jeans-ss27-swim",
    name: "Snazzy Jeans SS27 Swim",
    img: lookSnazzyJeansSs27Swim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on sunlit stone steps with palm trees and a city skyline behind her, wearing a lace trimmed quilted top with green floral embroidery, embellished straight leg jeans worn open over a matching bottom, gold and green floral embroidery on the denim, a small gold N on the jeans, a gold rose pendant and gold strappy heels, one arm crossed at her waist",
    pieces: ["Gate 73.9 accept against Ember canonical", "Snazzy jeans SS27, gold and green floral embroidery on indigo denim", "Lace trimmed quilted top with green floral embroidery", "Embellished straight leg jeans worn open over a matching bottom", "Small gold N on the jeans", "Gold rose pendant, present and readable", "Gold strappy heels", "Sunlit stone steps, palm trees and a city skyline behind her", "Hourly fashion 2026-12-15 00:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "garment substitution, jeans worn open over matching bottom instead of actual swim-style two-piece set",
  },
  {
    id: "snazzy-jeans-ss27-lingerie",
    name: "Snazzy Jeans SS27 Lingerie",
    img: lookSnazzyJeansSs27Lingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length outside a lit hotel entrance at night with a green neon circuitry column and awning behind her, wearing a black lace and deep purple satin corset top with gold circuitry embroidery, embellished straight leg jeans with gold and green circuitry embroidery, a gold rose pendant and black heels, hands behind her back and legs crossed",
    pieces: ["Gate 98.5 accept against Ember canonical, shelf fail for slot", "Snazzy jeans SS27, gold and green circuitry embroidery on dark denim", "Black lace and deep purple satin corset top with gold circuitry embroidery", "Embellished straight leg jeans with gold and green circuitry embroidery", "Gold rose pendant, present and readable", "Black heels", "Lit hotel entrance at night, green neon circuitry column and awning behind her", "Hourly fashion 2026-12-15 00:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "garment substitution, corset top with embellished jeans instead of actual lingerie two-piece set, repeated small N marks on waistband, unreadable background awning lettering",
  },
  {
    id: "gingham-ss27-mimic",
    name: "Gingham SS27 Mimic",
    img: lookGinghamSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Paris street at night with lit shopfronts and bicycles behind her, wearing a black lace long-sleeve midi dress with a navy satin panel, a red and ivory gingham sash tied in a bow at the waist, a small refined gold N on the bodice, a gold rose pendant, black lace stockings and black heels with gold hardware, one hand on her hip and legs crossed",
    pieces: ["Gate 87.1 accept against Ember canonical", "Gingham SS27, red and ivory gingham satin sash", "Black lace long-sleeve midi dress with navy satin panel and red and ivory gingham sash bow at the waist", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black lace stockings", "Black heels with gold hardware", "Paris night street, wet cobblestones, lit shopfronts and bicycles behind her, green neon glow at the edge", "Hourly fashion 2026-12-14 18:00 EST, mimic slot, v2 final", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "slimming, silhouette, waist, hips and legs read slimmer than canonical full curves, skin tone shift, skin reads paler than canonical",
  },
  {
    id: "gingham-ss27-premium",
    name: "Gingham SS27 Premium",
    img: lookGinghamSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a seaside promenade at dusk with the ocean, railing, lampposts and cafe lights behind her, wearing a black lace and deep purple silk long-sleeve dress with green circuitry trim, gingham satin skirt panels, gold hardware, a small refined gold N on the bodice, a gold rose pendant and black heels with gold hardware, one arm across her waist and legs crossed",
    pieces: ["Gate 83.2 accept against Ember canonical, shelf pass", "Gingham SS27, gingham satin skirt panels", "Black lace and deep purple silk long-sleeve dress with green circuitry trim, gingham satin panels and gold hardware", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black heels with gold hardware", "Seaside promenade at dusk, ocean and railing beside her, lampposts and cafe lights behind her", "Hourly fashion 2026-12-14 18:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "slimming, silhouette and legs read slimmer than canonical full curves",
  },
  {
    id: "gingham-ss27-swim",
    name: "Gingham SS27 Swim",
    img: lookGinghamSs27Swim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet city street at night with a green circuitry neon wall and lit shopfronts behind her, wearing a red gingham swim-style two-piece set with ivory trim, black lace edging, gold hardware, a small refined gold N on the bottom, a gold rose pendant and gold strappy heels, arms at her sides and legs crossed",
    pieces: ["Gate 77.5 accept against Ember canonical", "Gingham SS27, red gingham with ivory trim", "Red gingham fitted swim-style two-piece set with ivory trim, black lace edging, thin straps, high-cut leg and gold hardware", "Small refined gold N on the bottom only", "Gold rose pendant, present and readable", "Gold strappy heels", "Wet city street at night, green circuitry neon wall and lit shopfronts behind her", "Hourly fashion 2026-12-14 18:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "gingham-ss27-lingerie",
    name: "Gingham SS27 Lingerie",
    img: lookGinghamSs27Lingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet city street at night in light rain with a green circuitry neon wall and skyline lights behind her, wearing a black lace and red and ivory gingham satin lingerie two-piece set with ivory lace trim, gold hardware, small refined gold N marks, a gold rose pendant, black lace top stockings with ivory lace bands and black ankle-strap heels, both hands raised by her hair and legs crossed",
    pieces: ["Gate 86.2 accept against Ember canonical, shelf pass", "Gingham SS27, red and ivory gingham satin panels", "Black lace and red and ivory gingham satin lingerie two-piece set with ivory lace trim, thin straps and gold hardware", "Small refined gold N marks only", "Gold rose pendant, present and readable", "Black lace top stockings with ivory lace bands", "Black ankle-strap heels with gold hardware", "Wet city street at night in light rain, green circuitry neon wall and skyline lights behind her", "Hourly fashion 2026-12-14 18:00 EST, lingerie slot, v2 final", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "soft-serve-pastels-ss27-mimic",
    name: "Soft Serve Pastels SS27 Mimic",
    img: lookSoftServePastelsSs27Mimic,
    alt: "Ember, platinum blonde blunt bob with bangs windblown, standing full length on a covered marina boardwalk in light rain with boats and water behind her, wearing a black lace mini dress with a lilac satin sash bow at the waist, a butter yellow satin panel, a small refined gold N on the bodice, a gold rose pendant and black lace ankle boots with gold hardware, hands behind her back and legs crossed",
    pieces: ["Gate 84.2 accept against Ember canonical", "Soft serve pastels SS27, lilac and butter yellow pastel panels", "Black lace mini dress with lilac satin sash and bow and butter yellow satin panel", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black lace ankle boots with gold hardware", "Covered marina boardwalk in light rain, boats and water behind her, green neon strip overhead", "Hourly fashion 2026-12-14 12:00 EST, mimic slot, swim slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "skin reads fairer than canonical",
  },
  {
    id: "soft-serve-pastels-ss27-premium",
    name: "Soft Serve Pastels SS27 Premium",
    img: lookSoftServePastelsSs27Premium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a covered marina boardwalk at night in the rain with boats, water and city lights behind her and a green circuitry neon wall beside her, wearing a purple satin and black lace dress with lilac and butter yellow pastel panels, emerald and gold trim, a small refined gold N on the bodice, a gold rose pendant and black ankle-strap heels, arms crossed in front and legs apart",
    pieces: ["Gate 80.7 accept against Ember canonical, shelf borderline noted", "Soft serve pastels SS27, lilac and butter yellow pastel panels", "Purple satin and black lace dress with lilac and butter yellow panels, emerald and gold trim", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black ankle-strap heels with gold hardware", "Covered marina boardwalk at night in the rain, boats, water and city lights behind her, green circuitry neon wall beside her", "Hourly fashion 2026-12-14 12:00 EST, premium slot, swim slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "soft-serve-pastels-ss27-lingerie",
    name: "Soft Serve Pastels SS27 Lingerie",
    img: lookSoftServePastelsSs27Lingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a stone arcade at dusk with cafe lights behind her, wearing a black lace and lilac satin lingerie set with butter yellow trim, thin straps, gold hardware, a small refined gold N on the strap, a gold rose pendant, black lace top stockings with lilac lace bands and gold strappy heels, one hand in her hair and legs crossed",
    pieces: ["Gate 93.4 accept against Ember canonical, shelf pass", "Soft serve pastels SS27, lilac and butter yellow pastel trim", "Black lace and lilac satin lingerie set with butter yellow trim, thin straps and gold hardware", "Small refined gold N on the strap only", "Gold rose pendant, present and readable", "Black lace top stockings with lilac lace bands", "Gold strappy heels", "Stone arcade at dusk, cafe lights and cobblestones behind her, green neon strip on a pillar", "Hourly fashion 2026-12-14 12:00 EST, lingerie slot, swim slot could not generate, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fancy-footwork-mimic",
    name: "Fancy Footwork Mimic",
    img: lookFancyFootworkMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a tree-lined Paris cobblestone avenue at golden hour, wearing a black lace mini dress with an ivory satin sash bow at the waist, a small refined gold N on the bodice, a gold rose pendant, black lace tights and black satin mules with scarlet rosettes, jeweled centers and gold bead charms, arms crossed and legs crossed",
    pieces: ["Gate 85.1 accept against Ember canonical", "Fancy footwork SS27 embellished satin mules with rosettes and jeweled cabochons", "Black lace mini dress with ivory satin sash bow", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black lace tights", "Black satin mules with scarlet rosettes, jeweled centers and gold bead charms", "Paris golden hour avenue, cobblestones and trees behind her", "Hourly fashion 2026-12-14 10:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fancy-footwork-premium",
    name: "Fancy Footwork Premium",
    img: lookFancyFootworkPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a coastal terrace with a glass railing, palm trees, beach and ocean behind her, wearing a black lace and deep purple silk dress with emerald trim, green circuitry detail, a small refined gold N on the bodice, a gold rose pendant, purple patterned tights and black satin mules with purple rosettes, jeweled cabochons and bead charms, both hands behind her head and legs crossed",
    pieces: ["Gate 78.2 accept against Ember canonical, shelf pass", "Fancy footwork SS27 embellished satin mules with rosettes and jeweled cabochons", "Black lace and deep purple silk dress with emerald trim and green circuitry detail", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Purple patterned tights", "Black satin mules with purple rosettes, jeweled cabochons and bead charms", "Coastal terrace, glass railing, palm trees, beach and ocean behind her", "Hourly fashion 2026-12-14 10:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fancy-footwork-swim",
    name: "Fancy Footwork Swim",
    img: lookFancyFootworkSwim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Tokyo arcade street at night with lanterns and a green circuitry pillar, wearing a scarlet, ivory and teal fitted swim-style two-piece with scarlet rosette trim, thin straps, high-cut leg, gold trim, a small refined gold N, a gold rose pendant, black lace ankle socks and black satin mules with rosettes and jeweled cabochons, one hand on her hip and the other raised by her hair",
    pieces: ["Gate 97.4 accept against Ember canonical, shelf pass", "Fancy footwork SS27 embellished satin mules with rosettes and jeweled cabochons", "Scarlet, ivory and teal fitted swim-style two-piece with scarlet rosette trim, thin straps, high-cut leg and gold trim", "Small refined gold N only", "Gold rose pendant, present and readable", "Black lace ankle socks", "Black satin mules with rosettes and jeweled cabochons", "Tokyo arcade night, wet pavement, lanterns and green circuitry pillar", "Hourly fashion 2026-12-14 10:00 EST, swim slot, v2 final", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fancy-footwork-lingerie",
    name: "Fancy Footwork Lingerie",
    img: lookFancyFootworkLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a New York terrace in daylight with the skyline behind her, wearing a black lace and ivory satin lingerie set with scarlet rosette motif, thin straps, lace trim, gold hardware, a gold rose pendant, black lace ankle socks and black satin mules with rosettes and jeweled cabochons, both hands behind her head and legs crossed",
    pieces: ["Gate 74.6 accept against Ember canonical, shelf pass", "Fancy footwork SS27 embellished satin mules with rosettes and jeweled cabochons", "Black lace and ivory satin lingerie set with scarlet rosette motif, thin straps, lace trim and gold hardware", "Gold rose pendant, present and readable", "Black lace ankle socks", "Black satin mules with rosettes and jeweled cabochons", "New York terrace daylight, skyline and water tower behind her", "Hourly fashion 2026-12-14 10:00 EST, lingerie slot, v2 final", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw, try-on only, remix disabled"],
    flaw: "tiny tattoo-like mark on raised right wrist",
  },
  {
    id: "shell-windbreaker-premium",
    name: "Shell Windbreaker Premium",
    img: lookShellWindbreakerPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a pier terrace by the water under a cloudy sky with palm trees and coastal buildings behind her, wearing a black glossy shell windbreaker jacket with green circuitry trim, gold hardware and a small refined gold N on the jacket, open over a purple satin and black lace dress, a gold rose pendant, black lace stockings and black buckled boots, both hands in her hair",
    pieces: ["Gate 97.3 accept against Ember canonical, shelf pass", "Practical matters SS27 shell windbreaker", "Black glossy shell windbreaker jacket with green circuitry trim and gold hardware, open over a purple satin and black lace dress", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black lace stockings", "Black buckled boots", "Lake Worth Pier terrace by the water, railing, palm trees and coastal buildings behind her", "Hourly fashion 2026-12-14 08:00 EST, premium slot, mimic slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "shell-windbreaker-swim",
    name: "Shell Windbreaker Swim",
    img: lookShellWindbreakerSwim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Washington DC rooftop at golden light with the Capitol dome and Washington Monument behind her, wearing a cropped teal glossy shell windbreaker jacket with green circuitry trim and a small refined gold N on the jacket, open over a red and teal fitted swim-style two-piece set with black lace trim, thin straps, high-cut leg and gold hardware, a gold rose pendant and black strappy heels, both hands behind her head and legs crossed, body reading tanned and bronzed against her fair canonical skin",
    pieces: ["Gate 69.3 review against Ember canonical, weak face match", "Practical matters SS27 shell windbreaker", "Cropped teal glossy shell windbreaker jacket with green circuitry trim, worn open over the shoulders", "Red and teal fitted swim-style two-piece set with black lace trim, thin straps, high-cut leg and gold hardware, actual two-piece silhouette", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black strappy heels with gold hardware", "Washington DC rooftop at golden light, Capitol dome and Washington Monument behind her", "Hourly fashion 2026-12-14 08:00 EST, swim slot, mimic slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin tone shift, body reads tanned and bronzed against fair canonical skin, gate review 69.3 weak face match, try-on only, never a remix seed"],
    flaw: "skin tone shift, body reads tanned and bronzed against fair canonical skin, gate review 69.3 weak face match",
  },
  {
    id: "shell-windbreaker-lingerie",
    name: "Shell Windbreaker Lingerie",
    img: lookShellWindbreakerLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a London terrace with potted olive trees, a glass railing, the river and the London skyline behind her, wearing a purple glossy shell windbreaker jacket with green circuitry trim and a small refined gold N on the jacket, open over her shoulders, an ivory satin and black lace lingerie two-piece set with red ribbon motif, a gold rose pendant, black lace-top stockings and black strappy heels, arms crossed and legs crossed",
    pieces: ["Gate 77.9 accept against Ember canonical, shelf pass", "Practical matters SS27 shell windbreaker", "Purple glossy shell windbreaker jacket with green circuitry trim, worn open over the shoulders", "Ivory satin and black lace lingerie two-piece set with red ribbon motif, actual two-piece silhouette", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black lace-top stockings", "Black strappy heels", "London terrace with potted olive trees, glass railing, river and London skyline behind her", "Hourly fashion 2026-12-14 08:00 EST, lingerie slot, mimic slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "regency-mimic",
    name: "Regency Mimic",
    img: lookRegencyMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a tree-lined Paris avenue in daylight with classical stone buildings and lampposts behind her, wearing an ivory frock coat jacket with gold frogging and a small refined gold N on the jacket over a black lace corseted puffball dress with a tiered black lace skirt, a gold rose pendant, black sheer stockings and black buckled loafers, arms crossed and legs crossed, green rim light on her hair",
    pieces: ["Gate 80.9 accept against Ember canonical, v2 take", "Regency costume drama SS27", "Ivory frock coat jacket with gold frogging over a black lace corseted puffball dress with tiered black lace skirt", "Small refined gold N on the jacket only", "Gold rose pendant, present and readable", "Black sheer stockings", "Black buckled loafers", "Tree-lined Paris avenue in daylight, classical stone buildings and lampposts behind her, green rim light on her hair", "Hourly fashion 2026-12-14 06:00 EST, mimic slot, v2 take, swim slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "regency-premium",
    name: "Regency Premium",
    img: lookRegencyPremium,
    alt: "Ember, platinum blonde blunt bob with bangs lifted by wind, standing full length on a rooftop terrace at night with a glass railing, planters with purple flowers, a lantern and city and coastal lights behind her, wearing a purple corseted puffball dress with a burgundy satin center panel, green circuitry panels, gold buckles and black lace short sleeves, a gold rose pendant and burgundy buckled loafers, one hand on her hip and the other arm extended, green rim light on her hair and arm",
    pieces: ["Gate 95.6 accept against Ember canonical, shelf pass", "Regency costume drama SS27", "Purple corseted puffball dress with burgundy satin center panel, green circuitry panels, gold buckles and black lace short sleeves", "Gold rose pendant, present and readable", "Burgundy buckled loafers", "Rooftop terrace at night, glass railing, planters with purple flowers, lantern, city and coastal lights behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-14 06:00 EST, premium slot, swim slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "regency-lingerie",
    name: "Regency Lingerie",
    img: lookRegencyLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, leaning against a stone pillar in a sunlit arched plaza with palm trees and classical buildings behind her, wearing an ivory and black lace corset with burgundy bows, gold clasps, green circuitry and purple shard detail and a lace peplum overskirt over a black lace bottom, garter straps, black stockings with ivory lace bands and burgundy bows, a gold rose pendant and a black buckled heel, one hand at her chest, the other on her thigh and legs crossed",
    pieces: ["Gate 69.6 review against Ember canonical", "Regency costume drama SS27", "Ivory and black lace corset with burgundy bows, gold clasps, green circuitry and purple shard detail and a lace peplum overskirt over a black lace bottom, not a clearly separate two-piece set", "Gold rose pendant, present and readable", "Garter straps, black stockings with ivory lace bands and burgundy bows", "Black buckled heel", "Sunlit arched stone plaza, palm trees and classical buildings behind her", "Hourly fashion 2026-12-14 06:00 EST, lingerie slot, swim slot empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution, corset with lace peplum overskirt instead of clearly separate two-piece set, gate review 69.6, try-on only, never a remix seed"],
    flaw: "garment substitution, corset with lace peplum overskirt instead of clearly separate two-piece set, gate review 69.6",
  },
  {
    id: "dalmatian-mimic",
    name: "Dalmatian Mimic",
    img: lookDalmatianMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Dubai marina boardwalk in daylight with yachts, a metal railing and the city skyline behind her, wearing a black dalmatian spot fitted midi dress with black lace long sleeves, a deep lace-trimmed neckline, an ivory spotted pony-hair waist panel, a small refined gold N on the bodice, a gold rose pendant, a spotted clutch and scarlet loafers with gold hardware, both hands behind her back and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 88.8 accept against Ember canonical, shelf pass, v2 take", "Dalmatian print SS27", "Black dalmatian spot fitted midi dress with black lace long sleeves, deep lace-trimmed neckline and ivory spotted pony-hair waist panel", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Spotted clutch", "Scarlet loafers with gold hardware", "Dubai marina boardwalk in daylight, yachts, metal railing and city skyline behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-14 04:00 EST, mimic slot, v2 take, swim slot empty after rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "dalmatian-premium",
    name: "Dalmatian Premium",
    img: lookDalmatianPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a wooden pier shelter at night in the rain with green circuitry neon, hanging bulbs, wet boards, dark water and moored boats behind her, wearing a black lace bodice and long lace sleeves with a deep purple satin skirt with ivory dalmatian spot panels and green circuitry trim, a small refined gold N on the lapel, a gold rose pendant, a spotted handbag on her shoulder and black loafers with spotted heels, one hand behind her head, the other at her chest and legs crossed",
    pieces: ["Gate 98.0 accept against Ember canonical, shelf pass", "Dalmatian print SS27", "Black lace bodice and long lace sleeves with deep purple satin skirt, ivory dalmatian spot panels, green circuitry trim and gold hardware", "Small refined gold N on the lapel only", "Gold rose pendant, present and readable", "Spotted handbag with gold hardware", "Black loafers with spotted heels and gold hardware", "Wooden pier shelter at night in the rain, green circuitry neon, hanging bulbs, wet boards, dark water and moored boats behind her", "Hourly fashion 2026-12-14 04:00 EST, premium slot, swim slot empty after rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "dalmatian-lingerie",
    name: "Dalmatian Lingerie",
    img: lookDalmatianLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length inside a glass conservatory in the rain with green circuitry frames, planters and classical buildings behind her, wearing a black and deep purple lace lingerie two-piece set with a dalmatian spot motif, garter straps, black lace stockings and black loafers with spotted toes, holding a spotted handbag with a gold rose charm, a small gold N pendant at her neck instead of her gold rose pendant, both hands in her hair and legs apart",
    pieces: ["Gate 91.2 accept against Ember canonical, shelf pass", "Dalmatian print SS27", "Black and deep purple lace lingerie two-piece set with dalmatian spot motif, garter straps and gold hardware, actual two-piece silhouette", "Gold N pendant at neck instead of gold rose pendant, named flaw, rose appears only as a clutch charm", "Black lace stockings", "Spotted handbag with gold rose charm", "Black loafers with spotted toes and gold hardware", "Glass conservatory in the rain, green circuitry frames, planters and classical buildings behind her", "Hourly fashion 2026-12-14 04:00 EST, lingerie slot, swim slot empty after rotation, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gold N pendant at neck instead of gold rose pendant, try-on only, never a remix seed"],
    flaw: "gold N pendant at neck instead of gold rose pendant",
  },
  {
    id: "ocean-mimic",
    name: "Ocean Mimic",
    img: lookOceanMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a marina boardwalk at night with moored boats, dock lights and dark water behind her, wearing a black liquid satin drape fitted dress with an aquamarine side panel, black lace bodice, coral bead and shell detail and scarlet heels, gold rose pendant visible, green rim light on her hair and arm",
    pieces: ["Gate 87.2 accept against Ember canonical, shelf pass", "A drop in the ocean SS27", "Black liquid satin drape fitted dress with rippling drape, aquamarine side panel, black lace bodice, coral bead and shell detail", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Scarlet pointed heels", "Marina boardwalk at night, moored boats, dock lights, string bulbs and dark water behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-14 02:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "ocean-premium",
    name: "Ocean Premium",
    img: lookOceanPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a covered stone arcade at night with hanging lanterns, columns and wet pavement behind her, wearing a deep purple satin and black lace liquid drape dress with green circuitry accent, gold hardware, coral bead hem and shell detail and black ankle-strap heels, gold rose pendant visible",
    pieces: ["Gate 98.5 accept against Ember canonical, shelf pass", "A drop in the ocean SS27", "Deep purple satin and black lace liquid drape dress with green circuitry accent, gold hardware, coral bead hem and shell detail", "Gold rose pendant, present and readable", "Black ankle-strap heels with gold hardware", "Covered stone arcade at night, hanging lanterns, columns, green circuitry light panel and wet pavement behind her", "Hourly fashion 2026-12-14 02:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "ocean-swim",
    name: "Ocean Swim",
    img: lookOceanSwim,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Dubai terrace in daylight with glass railing, planters and the city skyline behind her, wearing a black, turquoise and coral color block swim-style two-piece set with coral bead trim, shell detail and gold trim and black strappy heels, gold rose pendant visible, one hand raised to her hair",
    pieces: ["Gate 85.0 accept against Ember canonical, shelf pass, v2 take", "A drop in the ocean SS27", "Black, turquoise and coral color block swim-style two-piece set, coral bead trim, shell detail, gold trim, thin straps and high-cut leg, fitted actual two-piece silhouette", "Small refined gold N on the top only", "Gold rose pendant, present and readable", "Black strappy heels with gold hardware", "Dubai terrace in daylight, glass railing, planters and city skyline behind her", "Hourly fashion 2026-12-14 02:00 EST, swim slot, v2 take", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: faint tattoo-like mark on raised right wrist, try-on only, never a remix seed"],
    flaw: "faint tattoo-like mark on raised right wrist",
  },
  {
    id: "ocean-lingerie",
    name: "Ocean Lingerie",
    img: lookOceanLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a marina boardwalk at night with moored boats, dock lights, a life ring and green light strip behind her, wearing a black lace lingerie two-piece set with a purple liquid satin drape panel, coral bead trim, shell detail, garter straps, black lace-top stockings and black heels, both arms raised overhead",
    pieces: ["Gate 98.7 accept against Ember canonical, shelf pass", "A drop in the ocean SS27", "Black lace lingerie two-piece set with purple liquid satin drape panel, coral bead trim, shell detail and garter straps, actual two-piece silhouette", "Gold rose pendant not visible, named flaw", "Black lace-top stockings and black heels with gold hardware", "Marina boardwalk at night, moored boats, dock lights, string bulbs, life ring and green light strip behind her", "Hourly fashion 2026-12-14 02:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gold rose pendant not visible, faint tattoo-like wrist marks, try-on only, never a remix seed"],
    flaw: "gold rose pendant not visible, faint tattoo-like wrist marks",
  },
  {
    id: "asymmetrical-modular-ss27-premium-nyc",
    name: "Asymmetrical Modular Premium NYC",
    img: lookAsymmetricalModularSs27PremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a New York City stone arcade at night with arches, hanging bulbs, green neon trim and wet pavement behind her, wearing an asymmetric black lace and deep purple satin modular dress with diagonal gold zips, purple shard panels, green circuitry embroidery, a deconstructed shoulder panel, a tieable side hem and a small refined gold N on the bodice, a gold rose pendant and black ankle-strap heels, one arm raised overhead with her hand above her head, the other hand on her thigh and legs crossed",
    pieces: ["Gate 99.6 accept against Ember canonical, shelf pass", "Asymmetrical modular construction SS27", "Asymmetric black lace and deep purple satin modular dress, diagonal gold zips, purple shard panels, green circuitry embroidery, deconstructed shoulder panel and tieable side hem", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Black ankle-strap heels with gold hardware", "New York City stone arcade at night, arches, hanging bulbs, green neon trim and wet pavement behind her", "Hourly fashion 2026-12-14 00:00 EST, premium slot, mimic slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "asymmetrical-modular-ss27-swim-lantana",
    name: "Asymmetrical Modular Swim Lantana",
    img: lookAsymmetricalModularSs27SwimLantana,
    alt: "Ember, platinum blonde blunt bob with bangs lifted by wind, standing full length on a Lantana Beach marina boardwalk at night with moored boats, dock lights, string bulbs, dark water and a green circuitry light panel behind her, wearing a coral pink, chartreuse and teal color block swim-style two-piece set with an asymmetric diagonal gold zip, black lace trim, thin straps, tie sides, a high-cut leg and a small refined gold N on the bottom, a gold rose pendant and black ankle-strap heels with gold hardware, one hand raised in a wave, the other relaxed at her side and legs apart, green rim light on her hair and leg",
    pieces: ["Gate 92.3 accept against Ember canonical, shelf pass", "Asymmetrical modular construction SS27", "Coral pink, chartreuse and teal color block swim-style two-piece set, asymmetric diagonal gold zip with gold rose chain detail, black lace trim, thin straps, tie sides and high-cut leg, fitted actual two-piece silhouette", "Small refined gold N on the bottom only", "Gold rose pendant, present and readable", "Black ankle-strap heels with gold hardware", "Lantana Beach marina boardwalk at night, moored boats, dock lights, string bulbs, dark water and a green circuitry light panel behind her, green rim light on her hair and leg", "Hourly fashion 2026-12-14 00:00 EST, swim slot, mimic slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: tattoo mark on inner raised wrist, try-on only, never a remix seed"],
    flaw: "tattoo mark on inner raised wrist",
  },
  {
    id: "asymmetrical-modular-ss27-lingerie-tokyo",
    name: "Asymmetrical Modular Lingerie Tokyo",
    img: lookAsymmetricalModularSs27LingerieTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Tokyo rooftop terrace in daylight with glass railing, planters, a green light strip, city skyline and a tiled temple roof behind her, wearing a black lace and satin lingerie set with thin straps, gold zip hardware, lace trim, garter straps and an asymmetric deep purple satin drape panel with green circuitry embroidery, gold zips, tieable ribbons and a small refined gold N on the drape, a gold rose pendant, black lace-top stockings and black heels with gold hardware, arms crossed in front and legs crossed",
    pieces: ["Gate 89.9 accept against Ember canonical, shelf pass", "Asymmetrical modular construction SS27", "Black lace and satin lingerie set, thin straps, gold zip hardware, lace trim and garter straps, actual two-piece silhouette", "Asymmetric deep purple satin drape panel with green circuitry embroidery, gold zip hardware and tieable ribbons", "Small refined gold N on the drape only", "Gold rose pendant, present and readable", "Black lace-top stockings and black heels with gold hardware", "Tokyo rooftop terrace in daylight, glass railing, planters, green light strip, city skyline and tiled temple roof behind her", "Hourly fashion 2026-12-14 00:00 EST, lingerie slot, mimic slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "lacecrochet-ss27-mimic-dc",
    name: "Lace Crochet Mimic DC",
    img: lookLaceCrochetSs27MimicDc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on wide illuminated stone steps in Washington DC at night with classical buildings and street lamps behind her, wearing a black lace fitted midi dress with ivory crochet openwork panels, red floral detail and short ivory crochet sleeves, a gold rose pendant and scarlet ankle-strap heels, both hands behind her head and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 95.1 accept against Ember canonical, shelf pass", "Lace crochet openwork SS27", "Black lace fitted midi dress with ivory crochet openwork panels, broderie anglaise detail and red floral detail", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Scarlet ankle-strap heels", "Washington DC wide stone steps at night lit from below by architectural uplights, classical buildings and street lamps behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 22:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "lacecrochet-ss27-premium-lakeworth",
    name: "Lace Crochet Premium Lake Worth",
    img: lookLaceCrochetSs27PremiumLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, standing under a covered Lake Worth pier arcade at night with wooden posts, hanging bulbs, green neon light and dark water behind her, wearing a deep purple satin fitted dress with ivory crochet openwork side panels, green circuitry trim, a gold front zipper, gold belt and gold hardware, a gold rose pendant and gold thigh straps, both hands raised to her hair, green rim light on her hair",
    pieces: ["Gate 99.0 accept against Ember canonical, shelf pass", "Lace crochet openwork SS27", "Deep purple satin fitted dress with ivory crochet openwork side panels, green circuitry trim, gold front zipper, gold belt and gold hardware", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Gold thigh straps", "Lake Worth covered pier arcade at night, wooden posts, hanging bulbs, green neon light and dark water behind her, green rim light on her hair", "Hourly fashion 2026-12-13 22:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "lacecrochet-ss27-swim-london",
    name: "Lace Crochet Swim London",
    img: lookLaceCrochetSs27SwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length beside a London glass facade at night with green neon reflections, wet pavement, street lamps and a red bus behind her, wearing a black, ivory and scarlet lace and crochet openwork swim-style two-piece set with thin straps, gold chain and gold trim and a high-cut leg, a gold rose pendant and black ankle-strap heels, one hand in her hair, the other across her waist and legs crossed, green rim light on her hair and leg",
    pieces: ["Gate 84.9 accept against Ember canonical, shelf pass, v2 take", "Lace crochet openwork SS27", "Black, ivory and scarlet lace and crochet openwork swim-style two-piece set, thin straps, gold chain, gold trim and high-cut leg, fitted actual two-piece silhouette", "Small refined gold N on the bottom only", "Gold rose pendant, present and readable", "Black ankle-strap heels with gold hardware", "London glass facade at night, green neon reflections, wet pavement, street lamps and a red bus behind her, green rim light on her hair and leg", "Hourly fashion 2026-12-13 22:00 EST, swim slot, v2 take", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "lacecrochet-ss27-lingerie-dubai",
    name: "Lace Crochet Lingerie Dubai",
    img: lookLaceCrochetSs27LingerieDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Dubai terrace at blue hour with planters, lanterns and the city skyline behind her, wearing a black lace and satin lingerie set with ivory crochet openwork and deep purple floral embroidery, thin straps, lace trim and gold hardware, a gold rose pendant, black lace-top stockings and black ankle-strap heels, one hand raised in a wave, the other on her thigh and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 71.2 accept against Ember canonical, shelf pass, v2 take", "Lace crochet openwork SS27", "Black lace and satin lingerie set with ivory crochet openwork and deep purple floral embroidery, thin straps, lace trim and gold hardware, actual two-piece silhouette", "Small refined gold N details only", "Gold rose pendant, present and readable", "Black lace-top stockings and black ankle-strap heels", "Dubai terrace at blue hour, planters, lanterns and the city skyline behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 22:00 EST, lingerie slot, v2 take", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "polkadots-ss27-mimic-nyc",
    name: "Polka Dots Mimic NYC",
    img: lookPolkaDotsSs27MimicNyc,
    alt: "Ember, platinum blonde blunt bob with bangs lifted by wind, standing full length under a New York City hotel porte-cochere at night with stone pillars, wall lanterns, planters, wet pavement and city lights behind her, wearing a black lace fitted dress with large white polka dots and small scarlet dot accents, thin straps with gold hardware, a gold rose pendant and scarlet pointed heels, one hand at her pendant, the other on her hip and legs crossed, green rim light on her hair",
    pieces: ["Gate 91.9 accept against Ember canonical, shelf pass", "Polka dots SS27", "Black lace fitted dress with large white polka dots and small scarlet dot accents, thin straps and gold hardware", "Gold rose pendant, present and readable", "Scarlet pointed heels", "New York City hotel porte-cochere at night, stone pillars, wall lanterns, planters, wet pavement and city lights behind her, green rim light on her hair", "Hourly fashion 2026-12-13 20:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "polkadots-ss27-premium-lantana",
    name: "Polka Dots Premium Lantana",
    img: lookPolkaDotsSs27PremiumLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, standing under a Lantana covered arcade at night with stone arches, columns, hanging lanterns, palm trees and the ocean behind her, wearing a deep purple satin fitted dress with white and green polka dots, black lace sleeves and neckline trim, green circuitry piping, a front gold zip, a thin gold belt, a small refined gold N on the bodice and a gold rose pendant, both hands raised to her hair, green rim light on her hair",
    pieces: ["Gate 58.8 review against Ember canonical, shelf pass", "Polka dots SS27", "Deep purple satin fitted dress with white and green polka dots, black lace sleeves and neckline trim, green circuitry piping, front gold zip and thin gold belt", "Small refined gold N on the bodice only", "Gold rose pendant, present and readable", "Lantana covered arcade at night, stone arches, columns, hanging lanterns, palm trees and ocean behind her, green rim light on her hair", "Hourly fashion 2026-12-13 20:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gate review face parity below accept, try-on only, never a remix seed"],
    flaw: "gate review face parity below accept, gate review 58.8",
  },
  {
    id: "polkadots-ss27-swim-tokyo",
    name: "Polka Dots Swim Tokyo",
    img: lookPolkaDotsSs27SwimTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a Tokyo covered marina walkway in daylight rain with concrete pillars, wet pavement, moored boats, water and city buildings behind her, wearing a black lace swim-style two-piece set with small white polka dots and scarlet, purple and green color block panels, thin straps, gold hardware and a high-cut leg, a gold rose pendant, black lace-top stockings and black strappy heels, arms extended to her sides and legs crossed, green rim light on her hair",
    pieces: ["Gate 89.1 accept against Ember canonical, shelf pass", "Polka dots SS27", "Black lace swim-style two-piece set with small white polka dots and scarlet, purple and green color block panels, thin straps, gold hardware and high-cut leg, fitted actual two-piece silhouette", "Gold rose pendant, present and readable", "Black lace-top stockings and black strappy heels", "Tokyo covered marina walkway in daylight rain, concrete pillars, wet pavement, moored boats, water and city buildings behind her, green rim light on her hair", "Hourly fashion 2026-12-13 20:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin warmer and more bronzed than canonical fair, hips exaggerated full, try-on only, never a remix seed"],
    flaw: "skin warmer and more bronzed than canonical fair, hips exaggerated full",
  },
  {
    id: "polkadots-ss27-lingerie-london",
    name: "Polka Dots Lingerie London",
    img: lookPolkaDotsSs27LingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a London rooftop terrace at night with string bulbs, a green circuitry panel, planters, lavender, railings and the lit city skyline behind her, wearing a deep purple and black lace and satin lingerie two-piece set with a small white and purple polka dot motif, gold hardware and garter straps, a gold rose pendant and black polka dot lace-top stockings, both hands behind her back and legs together",
    pieces: ["Gate 76.1 accept against Ember canonical, shelf pass", "Polka dots SS27", "Deep purple and black lace and satin lingerie two-piece set with small white and purple polka dot motif, gold hardware and garter straps, actual two-piece silhouette", "Gold rose pendant, present and readable", "Black polka dot lace-top stockings", "London rooftop terrace at night, string bulbs, green circuitry panel, planters, lavender, railings and lit city skyline behind her", "Hourly fashion 2026-12-13 20:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "statementskirt-ss27-mimic-nyc",
    name: "Statement Skirt SS27 Mimic NYC",
    img: lookStatementSkirtSs27MimicNyc,
    alt: "Ember, platinum blonde blunt bob with bangs lifted by wind, standing full length on a New York City rooftop terrace at night with string lights, railings, planters and the lit skyline behind her, wearing a simple black lace fitted top with lace straps, a sculptural pleated violet A-line statement skirt with scarlet pleated panels and gold zip and buckle hardware, a gold rose pendant and scarlet ankle-strap heels, arms relaxed at her sides, green rim light on her hair and arm",
    pieces: ["Gate 84.6 accept against Ember canonical", "Statement skirt SS27", "Simple black lace fitted top with lace straps", "Sculptural pleated violet A-line statement skirt with scarlet pleated panels and gold zip and buckle hardware", "Gold rose pendant, present and readable", "Scarlet ankle-strap heels", "New York City rooftop terrace at night, string lights, railings, planters and lit skyline behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 18:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "statementskirt-ss27-premium-tokyo",
    name: "Statement Skirt SS27 Premium Tokyo",
    img: lookStatementSkirtSs27PremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a Tokyo covered terrace in the rain with wooden pillars, bonsai trees, wet stone and the city behind her, wearing a black lace fitted corset top with green trim, a sculptural pleated deep purple satin statement skirt with shard panels, green circuitry embroidery, gold buttons and a high slit, a gold rose pendant and gold heels, both arms raised overhead and legs crossed",
    pieces: ["Gate 98.4 accept against Ember canonical, shelf pass", "Statement skirt SS27", "Black lace fitted corset top with green trim", "Sculptural pleated deep purple satin statement skirt with shard panels, green circuitry embroidery, gold buttons and a high slit", "Gold rose pendant, present and readable", "Gold heels", "Tokyo covered terrace in rain, wooden pillars, bonsai trees, wet stone and city behind her", "Hourly fashion 2026-12-13 18:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "statementskirt-ss27-swim-palmbeach",
    name: "Statement Skirt SS27 Swim Palm Beach",
    img: lookStatementSkirtSs27SwimPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Palm Beach lamplit promenade at night with palm trees, shopfronts, awnings and cafe tables behind her, wearing a black lace and violet scarlet color block top with thin straps and gold trim, a pleated violet and scarlet skirt, a gold rose pendant at the top center and gold strappy heels, both hands behind her head and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 87.9 accept against Ember canonical", "Statement skirt SS27", "Black lace and violet scarlet color block top with thin straps and gold trim", "Pleated violet and scarlet skirt bottom, actual two-piece bottom not visible", "Gold rose pendant, present at the top center", "Gold strappy heels with small N marks", "Palm Beach lamplit promenade at night, palm trees, shopfronts, awnings and cafe tables behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 18:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution, bottom reads as pleated skirt so actual two-piece bottom not visible, small N marks on skirt and heels, try-on only, never a remix seed"],
    flaw: "garment substitution, bottom reads as pleated skirt so actual two-piece bottom not visible, small N marks on skirt and heels",
  },
  {
    id: "statementskirt-ss27-lingerie-paris",
    name: "Statement Skirt SS27 Lingerie Paris",
    img: lookStatementSkirtSs27LingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing beside a Paris glass facade at night with green circuitry reflections, a wet street, lit buildings and the Eiffel Tower in the distance behind her, wearing a black lace and deep purple satin lingerie set with pleated statement panel detail, scarlet pleated hem and gold hardware, a gold rose pendant and black lace-top stockings, arms crossed in front with one hand on her thigh, green rim light on her hair and arm",
    pieces: ["Gate 99.1 accept against Ember canonical, shelf pass", "Statement skirt SS27", "Black lace and deep purple satin lingerie set with pleated statement panel detail, scarlet pleated hem, lace trim and gold hardware", "Gold rose pendant, present and readable", "Black lace-top stockings", "Paris glass facade at night, green circuitry reflections, wet street, lit buildings and the Eiffel Tower in the distance, small gold N on the venue pillar only, green rim light on her hair and arm", "Hourly fashion 2026-12-13 18:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "royalberry-mimic-london",
    name: "Royalberry Mimic London",
    img: lookRoyalberryMimicLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet London cobblestone street at night with lampposts, lit shopfronts, trees and a green neon storefront behind her, wearing a royalberry purple satin fitted top with black lace trim and thin straps, a berry red satin mini skirt, a gold rose pendant, black lace-top stockings and berry red heels with gold ankle detail, both hands raised behind her head and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 83.6 accept against Ember canonical", "Royalberry purple with berry red SS27", "Royalberry purple satin fitted top with black lace trim and thin straps", "Berry red satin mini skirt", "Gold rose pendant, present and readable", "Black lace-top stockings and berry red heels with gold ankle detail", "London night cobblestone street, lampposts, lit shopfronts, trees and a green neon storefront behind her, small gold N mark at top left of frame, green rim light on her hair and arm", "Hourly fashion 2026-12-13 16:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "royalberry-premium-tokyo",
    name: "Royalberry Premium Tokyo",
    img: lookRoyalberryPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a Tokyo covered terrace at night in the rain with hanging lanterns, a green circuitry light panel and the city skyline behind her, wearing a deep royalberry purple satin premium corset top with black lace trim, green circuitry accent trim, gold piping, gold buttons and a small refined gold N, a berry red satin mini skirt with black lace trim and gold buckle hardware, and a gold rose pendant, both hands behind her back and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 98.4 accept against Ember canonical, shelf pass", "Royalberry purple with berry red SS27", "Deep royalberry purple satin premium corset top with black lace trim, green circuitry accent trim, gold piping, gold buttons and a small refined gold N on the garment only", "Berry red satin mini skirt with black lace trim, gold buckle and zip hardware", "Gold rose pendant, present and readable", "Tokyo night covered terrace in rain, hanging lanterns, green circuitry light panel and city skyline behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 16:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "royalberry-swim-nyc",
    name: "Royalberry Swim NYC",
    img: lookRoyalberrySwimNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a New York City rooftop terrace in golden light with potted olive trees, glass railing and the city skyline behind her, wearing a royalberry purple and berry red fitted swim-style two-piece set with black lace trim, thin straps, gold trim, a high-cut leg and small refined gold N details on the straps, a gold rose pendant and black strappy heels with gold hardware, both hands raised to her hair and legs crossed",
    pieces: ["Gate 85.3 accept against Ember canonical", "Royalberry purple with berry red SS27", "Royalberry purple and berry red fitted swim-style two-piece set with black lace trim, thin straps, gold trim, high-cut leg and small refined gold N details on the straps only, fitted actual two-piece silhouette", "Gold rose pendant, present and readable", "Black strappy heels with gold hardware", "New York City rooftop terrace in golden light, potted olive trees, glass railing and city skyline behind her", "Hourly fashion 2026-12-13 16:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "royalberry-lingerie-lantana",
    name: "Royalberry Lingerie Lantana",
    img: lookRoyalberryLingerieLantana,
    alt: "Ember, platinum blonde bob with bangs lifted by wind, standing full length on a Lantana Beach oceanfront terrace in daylight with palm trees, beach, ocean, sailboats and coastal buildings behind her, wearing a royalberry purple satin and black lace lingerie set with berry red satin, thin straps, lace trim, gold hardware and a small refined gold N at the center, a gold rose pendant, black lace-top stockings and black lace heels with gold hardware, one hand on her hip, the other relaxed at her side and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 76.9 accept against Ember canonical, shelf pass", "Royalberry purple with berry red SS27", "Royalberry purple satin and black lace lingerie set with berry red satin, thin straps, lace trim, gold hardware and a small refined gold N at the center only", "Gold rose pendant, present and readable", "Black lace-top stockings and black lace heels with gold hardware", "Lantana Beach oceanfront terrace in daylight, palm trees, beach, ocean, sailboats and coastal buildings behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 16:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "tailoredjacket-swim-lakeworth",
    name: "Tailored Jacket Swim Lake Worth",
    img: lookTailoredJacketSwimLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, walking full length toward camera on a Lake Worth waterfront promenade in daylight with wooden posts, rope railing, water, a pier and moored boats behind her, wearing a navy double-breasted tailored jacket with gold piping, gold buttons and a small refined gold N on the chest worn open over a gold swim-style two-piece set with black lace trim and blue side panels, a gold rose pendant and gold strappy heels, both hands holding the jacket fronts and legs crossed mid-stride, green rim light on her hair and jacket",
    pieces: ["Gate 66.6 review against Ember canonical", "Tailored jackets SS27", "Navy double-breasted tailored jacket with gold piping, gold buttons and a small refined gold N on the chest only, worn open", "Gold swim-style two-piece set with black lace trim, blue side panels and a high-cut leg, fitted actual two-piece silhouette", "Gold rose pendant, present and readable", "Gold strappy heels", "Lake Worth waterfront promenade in daylight, wooden posts, rope railing, water, pier and moored boats behind her, green rim light on her hair and jacket", "Hourly fashion 2026-12-13 14:00 EST, swim slot, mimic and premium slots empty after rotation and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: weak face match, try-on only, never a remix seed"],
    flaw: "weak face match, gate review 66.6",
  },
  {
    id: "tailoredjacket-lingerie-nyc",
    name: "Tailored Jacket Lingerie NYC",
    img: lookTailoredJacketLingerieNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on New York City brownstone steps in golden light with stone stoops, planters, trees and the street behind her, wearing a purple cropped double-breasted tailored jacket with green circuitry lapels, gold trim and gold buttons worn open over a black lace lingerie set, a gold rose pendant, black lace-top stockings and black heels with gold hardware, one arm crossed at her waist, the other hand on her thigh and legs crossed, green rim light on her hair and jacket",
    pieces: ["Gate 84.0 accept against Ember canonical, shelf pass", "Tailored jackets SS27", "Purple cropped double-breasted tailored jacket with green circuitry lapels and pattern, gold trim and gold buttons, worn open", "Black lace lingerie set with thin straps, lace trim and gold hardware", "Gold rose pendant, present and readable", "Black lace-top stockings and black heels with gold hardware", "New York City brownstone steps in golden light, stone stoops, planters, trees and street behind her, green rim light on her hair and jacket", "Hourly fashion 2026-12-13 14:00 EST, lingerie slot, mimic and premium slots empty after rotation and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fringebenefits-mimic-nyc",
    name: "Fringe Benefits Mimic NYC",
    img: lookFringeBenefitsMimicNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a New York City plaza in daylight with stone buildings, bare trees and towers behind her, wearing a black lace fitted top, a black and pink elliptical skirt with layered tactile fringe tiers and gold chain detail with a small refined gold N at the waistband, a gold rose pendant and black pointed heels with gold heel detail, both hands raised behind her head and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 87.2 accept against Ember canonical", "Fringe benefits SS27, tactile layered fringe tiers", "Black lace fitted top with lace trim", "Black and pink elliptical skirt with layered tactile fringe tiers, gold chain detail and a small refined gold N at the waistband only", "Gold rose pendant, present and readable", "Black pointed heels with gold heel detail", "New York City daylight plaza, stone buildings, bare trees and towers behind her, green rim light on her hair and arm", "Hourly fashion 2026-12-13 12:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fringebenefits-premium-lakeworth",
    name: "Fringe Benefits Premium Lake Worth",
    img: lookFringeBenefitsPremiumLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on the Lake Worth Pier boardwalk in daylight with wooden rails, water and boats behind her, wearing a deep purple silk and black lace premium top with emerald trim and gold hardware, a layered purple fringe tier skirt over black lace with emerald trim and small refined gold N details at the waistband, a gold rose pendant, black lace-top stockings and black strappy heels with gold hardware, both hands raised to her hair and legs apart",
    pieces: ["Gate 83.2 accept against Ember canonical", "Fringe benefits SS27, tactile layered fringe tiers", "Deep purple silk and black lace premium top with emerald trim, thin straps and gold hardware", "Layered purple fringe tiers over black lace with emerald trim and small refined gold N details at the waistband only", "Gold rose pendant, present and readable", "Black lace-top stockings and black strappy heels with gold hardware", "Lake Worth Pier daylight boardwalk, wooden rails, water and boats behind her, small pier weather sign in the background, location signage only", "Hourly fashion 2026-12-13 12:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fringebenefits-swim-paris",
    name: "Fringe Benefits Swim Paris",
    img: lookFringeBenefitsSwimParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Paris street at night with wet pavement, lit shopfronts, cafe lights and green neon reflections behind her, wearing a burgundy and teal fitted swim-style two-piece set with black lace detail, thin straps, gold trim, a high-cut leg and a small refined gold N on the top, layered fringe side panels at both hips, a gold rose pendant, black lace-top stockings and gold strappy heels, arms crossed in front of her and legs crossed",
    pieces: ["Gate 97.6 accept against Ember canonical", "Fringe benefits SS27, tactile layered fringe tiers", "Burgundy and teal fitted swim-style two-piece set with black lace detail, thin straps, gold trim, high-cut leg and a small refined gold N on the top only", "Layered fringe side panels at both hips with gold tassel tips", "Gold rose pendant, present and readable", "Black lace-top stockings and gold strappy heels", "Paris night street, wet pavement, lit shopfronts, cafe lights and green neon reflections behind her", "Hourly fashion 2026-12-13 12:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "fringebenefits-lingerie-tokyo",
    name: "Fringe Benefits Lingerie Tokyo",
    img: lookFringeBenefitsLingerieTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Tokyo covered terrace at night in the rain with lanterns, a green circuitry light panel and the city skyline behind her, wearing a black lace and satin lingerie set with purple tones, thin straps, lace trim, gold hardware and a green circuitry accent, a layered fringe lace overskirt panel, a gold rose pendant, black lace-top stockings and black heels with gold hardware, both hands raised to her hair and legs crossed",
    pieces: ["Gate 93.7 accept against Ember canonical", "Fringe benefits SS27, tactile layered fringe tiers", "Black lace and satin lingerie set with purple tones, thin straps, lace trim, gold hardware and green circuitry accent", "Layered fringe lace overskirt panel with purple and green circuitry detail", "Gold rose pendant, present and readable", "Black lace-top stockings and black heels with gold hardware", "Tokyo night covered terrace in rain, lanterns, green circuitry light panel and city skyline behind her", "Hourly fashion 2026-12-13 12:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "balloonsilhouette-mimic-dubai",
    name: "Balloon Silhouette Mimic Dubai",
    img: lookBalloonSilhouetteMimicDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length before a Dubai glass facade at night with city towers and lights behind her, wearing a black lace fitted top with a small refined gold N, a sky blue balloon bubble skirt with the hem curving inward, a gold rose pendant, black sheer stockings and black pointed heels, one hand raised to her hair, the other at her chest and legs crossed, green rim light on her hair, arm and skirt",
    pieces: ["Gate 90.2 accept against Ember canonical", "Balloon silhouettes SS27", "Black lace fitted top with thin straps and a small refined gold N on the top only", "Sky blue balloon bubble skirt with the hem curving inward", "Gold rose pendant, present and readable", "Black sheer stockings and black pointed heels with gold heel detail", "Dubai night glass facade, city towers and lights behind her, green rim light on her hair, arm and skirt", "Hourly fashion 2026-12-13 10:00 EST, mimic slot, premium slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "balloonsilhouette-swim-dc",
    name: "Balloon Silhouette Swim DC",
    img: lookBalloonSilhouetteSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on wide Washington DC stone steps in daylight with classical stone buildings and trees behind her, wearing a gold fitted swim-style two-piece set with black lace trim, thin straps, gold trim, a high-cut leg and a small refined gold N, teal balloon bubble overskirt panels at both hips with the hem curving inward, a gold rose pendant and gold strappy heels, hands clasped in front of her and legs together",
    pieces: ["Gate 89.8 accept against Ember canonical", "Balloon silhouettes SS27", "Gold fitted swim-style two-piece set with black lace trim, thin straps, gold trim, high-cut leg and a small refined gold N on the top only", "Teal balloon bubble overskirt panels at both hips with the hem curving inward", "Gold rose pendant, present and readable", "Gold strappy heels", "Washington DC stone steps in daylight, classical stone buildings and trees behind her", "Hourly fashion 2026-12-13 10:00 EST, swim slot, premium slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "balloonsilhouette-lingerie-paris",
    name: "Balloon Silhouette Lingerie Paris",
    img: lookBalloonSilhouetteLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Paris terrace in golden light with stone balustrade, potted olive trees and lavender, rooftops and the Eiffel Tower behind her, wearing a black lace and satin lingerie set with thin straps, lace trim, gold hardware and green circuitry embroidery, a black balloon bubble lace overskirt panel with the hem curving inward and a small refined gold N, a gold rose pendant, black lace-top stockings with garter straps and black strappy heels, arms crossed and legs crossed, green rim light on her hair and overskirt",
    pieces: ["Gate 81.7 accept against Ember canonical", "Balloon silhouettes SS27", "Black lace and satin lingerie set with thin straps, lace trim, satin finish, gold hardware and green circuitry embroidery", "Black balloon bubble lace overskirt panel with the hem curving inward and a small refined gold N on the overskirt only", "Gold rose pendant, present and readable", "Black lace-top stockings with garter straps and black strappy heels", "Paris terrace in golden light, stone balustrade, potted olive trees and lavender, rooftops and the Eiffel Tower behind her, green rim light on her hair and overskirt", "Hourly fashion 2026-12-13 10:00 EST, lingerie slot, premium slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: tiny tattoo-like mark on wrist and forearm, pseudo-script embroidery on bra cups reading as lettering, try-on only, never a remix seed"],
    flaw: "tiny tattoo-like mark on wrist and forearm, pseudo-script embroidery on bra cups reading as lettering",
  },
  {
    id: "waistchain-premium-lantana",
    name: "Waist Chain Premium Lantana",
    img: lookWaistchainPremiumLantana,
    alt: "Ember with platinum blonde hair falling past her shoulders and bangs held, standing full length on a Lantana Beach rooftop terrace with stone planters, purple flowers, the ocean, beach and coastal skyline behind her, wearing a purple satin slip dress with black lace panels, emerald trim and a small refined gold N, layered gold waist chains slung low with a gold rose pendant at the chain center, and black ankle strap heels, arms relaxed at her sides",
    pieces: ["Gate 81.8 accept against Ember canonical", "Waist chains low belts SS27", "Purple satin slip dress with black lace panels, emerald trim, thin straps and a small refined gold N on the bodice only", "Layered gold waist chains slung low over the hips with a gold rose pendant at the chain center", "Black ankle strap heels with gold detail", "Lantana Beach rooftop terrace, stone planters, purple flowers, ocean, beach and coastal skyline behind her", "Hourly fashion 2026-12-13 08:00 EST, premium slot, mimic slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: hair length drift past shoulders, blunt bob lost, bangs held, try-on only, never a remix seed"],
    flaw: "hair length drift past shoulders, blunt bob lost, bangs held",
  },
  {
    id: "waistchain-swim-nyc",
    name: "Waist Chain Swim NYC",
    img: lookWaistchainSwimNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a tree lined New York City brownstone street in golden light with palm trees and stoops behind her, wearing a purple and magenta fitted two-piece set with black lace side panels, thin straps, gold trim and a small refined gold N, layered gold waist chains slung low with a gold rose pendant at the chain center, and gold strappy heels, one hand on her hip and the other raised to her shoulder, legs crossed",
    pieces: ["Gate 94.3 accept against Ember canonical", "Waist chains low belts SS27", "Purple and magenta fitted two-piece set with black lace side panels, thin straps, gold trim and a small refined gold N on the top only", "Layered gold waist chains slung low over the hips with a gold rose pendant at the chain center", "Gold strappy heels", "New York City tree lined brownstone street in golden light, palm trees and stoops behind her", "Hourly fashion 2026-12-13 08:00 EST, swim slot, mimic slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: bottom reads as fitted mid-thigh shorts rather than high-cut swim-style bottom, try-on only, never a remix seed"],
    flaw: "bottom reads as fitted mid-thigh shorts rather than high-cut swim-style bottom",
  },
  {
    id: "waistchain-lingerie-london",
    name: "Waist Chain Lingerie London",
    img: lookWaistchainLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a tree lined London street with white townhouses, lampposts and palm trees behind her, wearing a black satin and lace lingerie set with purple and green lace trim, gold hardware and a small refined gold N, layered gold waist chains with a gold rose pendant, black lace-top stockings with garter straps and gold heels, arms extended to her sides and one leg crossed over the other",
    pieces: ["Gate 67.1 review against Ember canonical", "Waist chains low belts SS27", "Black satin and lace lingerie set with purple and green lace trim, thin straps, gold hardware and a small refined gold N on the cup only", "Layered gold waist chains slung low with a gold rose pendant at the chain center", "Black lace-top stockings with garter straps and gold heels", "London tree lined street, white townhouses, lampposts and palm trees behind her", "Hourly fashion 2026-12-13 08:00 EST, lingerie slot, mimic slot could not generate and stays empty, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "newcapri-mimic-harbor",
    name: "New Capri Mimic Harbor",
    img: lookNewCapriMimicHarbor,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet harbor pier at night in the rain with moored boats, water, city lights and a green neon circuitry panel behind her, wearing a fitted black lace top with a small refined gold N, slim black capri trousers ending below the knee with a gold rose belt detail, a gold rose pendant and black pointed heels, one hand raised to her head, the other on her thigh and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 92.4 accept against Ember canonical", "New Capri SS27", "Fitted black lace top with a small refined gold N branding on the top only", "Slim black capri trousers ending below the knee, gold rose belt detail and gold hardware", "Gold rose pendant, present and readable", "Black pointed heels with gold heel detail", "Wet harbor pier at night in the rain, moored boats, water, city lights and a green neon circuitry panel, green rim light on her hair and arm", "Hourly fashion 2026-12-13 06:00 EST, mimic slot, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "newcapri-swim-pier",
    name: "New Capri Swim Pier",
    img: lookNewCapriSwimPier,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length beside a glass pavilion with green neon trim on a pier at dusk with water, a wooden pier and lampposts behind her, wearing a blue and purple bra style top with black lace trim, gold hardware and a small refined gold N, blue and purple capri leggings ending below the knee with purple lace cuffs, a gold rose pendant and gold strappy heels, arms relaxed at her sides and legs in a wide stance, green rim light on her hair",
    pieces: ["Gate 93.5 accept against Ember canonical", "New Capri SS27", "Blue and purple bra style top with black lace trim, gold hardware and a small refined gold N on the cup only", "Blue and purple capri leggings ending below the knee with purple lace cuffs and gold piping, garment substitution instead of a swim two-piece bottom", "Gold rose pendant, present and readable", "Gold strappy heels", "Glass pavilion with green neon trim on a pier at dusk, water, wooden pier and lampposts behind her, green rim light on her hair", "Hourly fashion 2026-12-13 06:00 EST, swim slot, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution, capri leggings instead of swim two-piece bottom, try-on only, never a remix seed"],
    flaw: "garment substitution, capri leggings instead of swim two-piece bottom",
  },
  {
    id: "newcapri-lingerie-paris",
    name: "New Capri Lingerie Paris",
    img: lookNewCapriLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Paris rooftop terrace with stone balustrade, potted olive trees, rooftops and the Eiffel Tower behind her, wearing a dark purple satin and black lace bra top with gold hardware, purple satin and lace capri trousers ending below the knee with a small refined gold N at the waistband, a gold rose pendant and black pointed heels, both hands on her hips and legs crossed, green rim light on her hair and arms",
    pieces: ["Gate 89.3 accept against Ember canonical", "New Capri SS27", "Dark purple satin and black lace bra top with thin straps and gold hardware", "Purple satin and lace capri trousers ending below the knee with black lace side panels and a small refined gold N at the waistband, garment substitution instead of a lingerie bottom", "Gold rose pendant, present and readable", "Black pointed heels with gold detail", "Paris rooftop terrace, stone balustrade, potted olive trees, rooftops and the Eiffel Tower behind her, green rim light on her hair and arms", "Hourly fashion 2026-12-13 06:00 EST, lingerie slot, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution, satin lace capri trousers instead of lingerie bottom, try-on only, never a remix seed"],
    flaw: "garment substitution, satin lace capri trousers instead of lingerie bottom",
  },
  {
    id: "goingforgold-mimic-steps",
    name: "Going for Gold Mimic Steps",
    img: lookGoingForGoldMimicSteps,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on wide stone steps at night with warm step uplights, a stone wall and a green neon circuitry panel behind her, wearing a liquid gold satin fitted top with black lace detail and a small refined gold N on the top, gold jacquard tailored trousers with black lace panels, a gold rose pendant and gold heels, one hand raised behind her head, the other at her side and legs crossed, green rim light on her hair and arm",
    pieces: ["Gate 92.7 accept (embed 91.0, geometry 96.8, cosine 0.4139) against Ember canonical, v2 take", "Going for Gold gilded SS27", "Liquid gold satin fitted top with black lace detail, small refined gold N branding on the top only", "Gold jacquard tailored trousers with black lace panels and gold hardware", "Gold rose pendant, present and readable", "Gold heels", "Wide stone steps at night, warm step uplights, stone wall and green neon circuitry panel, green rim light on her hair and arm", "Hourly fashion 2026-12-13 04:00 EST, mimic slot v2 take, premium and lingerie slots empty after v2 and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: small faint tattoo-like mark on inner forearm, try-on only, never a remix seed"],
    flaw: "small faint tattoo-like mark on inner forearm",
  },
  {
    id: "goingforgold-swim-glasshouse",
    name: "Going for Gold Swim Glasshouse",
    img: lookGoingForGoldSwimGlasshouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a glass conservatory at night with rain on the glass, city lights and street lamps beyond, potted plants, hanging greenery and a green neon circuitry panel, wearing a liquid gold satin swim-style two-piece set with gold jacquard motif, thin straps with black lace trim, high-cut leg, gold trim and hardware, a gold rose pendant and gold heels, arms behind her back and legs crossed, green rim light on her hair and leg",
    pieces: ["Gate 85.5 accept (embed 80.5, geometry 97.2, cosine 0.3718) against Ember canonical", "Going for Gold gilded SS27", "Liquid gold satin swim-style two-piece set with gold jacquard motif, fitted actual two-piece silhouette, no skirt or dress substitution", "Thin straps with black lace trim, high-cut leg, gold trim and gold hardware", "Gold rose pendant, present and readable", "Gold heels", "Glass conservatory at night, rain on the glass, city lights beyond, potted plants, hanging greenery and a green neon circuitry panel, green rim light on her hair and leg", "Hourly fashion 2026-12-13 04:00 EST, swim slot, premium and lingerie slots empty after v2 and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "plastics-mimic-pier",
    name: "Plastics Mimic Pier",
    img: lookPlasticsMimicPier,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length beside a glass facade with green neon trim on a pier at night with water, moored boats, pier lights and city lights behind her, wearing a black lace fitted top, a glossy technical pink sculptural skirt, a rigid glossy clear trench overlay worn open with gold hardware, black lace-top stockings, a gold rose pendant and gold heels, both hands raised to her hair and legs crossed",
    pieces: ["Gate 90.9 accept (embed 89.3, geometry 94.5, cosine 0.4073) against Ember canonical", "The Plastics glossy sculptural SS27", "Black lace fitted top with a glossy technical pink sculptural skirt", "Rigid glossy clear trench overlay worn open, gold hardware", "Gold rose pendant, present and readable", "Black lace-top stockings and gold heels", "Night glass facade with green neon trim and pier setting, water, moored boats and city lights behind her", "Hourly fashion 2026-12-13 02:00 EST, mimic slot, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "plastics-swim-marina",
    name: "Plastics Swim Marina",
    img: lookPlasticsSwimMarina,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a marina boardwalk at night with moored boats, masts, rope railings and warm dock lights behind her, wearing a glossy pink swim-style two-piece set with black lace trim and gold trim, a high-cut floral apron lace bottom, a glossy pink trench worn open over the set, a gold rose pendant and black strappy heels, arms relaxed at her sides and legs in a wide stance, green rim light on her hair",
    pieces: ["Gate 78.6 accept (embed 71.0, geometry 96.5, cosine 0.3339) against Ember canonical, v2 take", "The Plastics glossy sculptural SS27", "Glossy pink swim-style two-piece set, fitted actual two-piece silhouette, no skirt or dress substitution", "Black lace trim, gold trim and a high-cut floral apron lace bottom", "Glossy pink trench worn open over the set, gold hardware", "Gold rose pendant, present and readable", "Black strappy heels", "Marina boardwalk at night, moored boats, masts, rope railings and warm dock lights, green rim light on her hair", "Hourly fashion 2026-12-13 02:00 EST, swim slot v2 take, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "plastics-lingerie-steps",
    name: "Plastics Lingerie Steps",
    img: lookPlasticsLingerieSteps,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on wide stone steps at night with warm uplights and classical stone buildings behind her, wearing a black satin and pink floral lace lingerie set with thin straps and gold hardware, a purple glossy trench with green circuitry accent worn open over the set, floral lace-top stockings, a small gold rose pendant and black heels with gold detail, one hand raised and legs crossed, green rim light on her hair",
    pieces: ["Gate 95.2 accept (embed 94.4, geometry 97.2, cosine 0.4276) against Ember canonical, v2 take", "The Plastics glossy sculptural SS27", "Black satin and pink floral lace lingerie set, fitted actual lingerie silhouette", "Thin straps and gold hardware", "Purple glossy trench with green circuitry accent worn open over the set", "Gold rose pendant, present and readable", "Floral lace-top stockings and black heels with gold detail", "Wide stone steps at night, warm uplights and classical stone buildings behind her, green rim light on her hair", "Hourly fashion 2026-12-13 02:00 EST, lingerie slot v2 take, premium slot empty and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "aloha-swim-nyc",
    name: "Aloha Swim NYC",
    img: lookAlohaSwimNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a lamplit New York City waterfront promenade at night with railings, river, bridge lights and skyline behind her, wearing a pink hibiscus and teal palm print swim-style two-piece set with thin straps, high-cut leg, gold trim and gold hardware, a gold rose pendant, a small refined gold N on the cup and gold strappy heels, both hands raised behind her head and legs crossed, green rim light on her hair and leg",
    pieces: ["Gate 63.3 review (embed 48.1, geometry 98.5, cosine 0.2425) against Ember canonical, v2 take", "Aloha attire SS27", "Pink hibiscus and teal palm print swim-style two-piece set, fitted actual two-piece silhouette, thin straps, high-cut leg, no skirt or dress substitution", "Gold trim and gold hardware on the straps and hip sides, small refined gold N on the cup only", "Gold rose pendant, present and readable", "Gold strappy heels", "New York City lamplit waterfront promenade at night, railings, river, bridge lights and skyline behind her, green rim light on hair and leg", "Hourly fashion 2026-12-13 00:00 EST, swim slot v2 take, mimic, premium and lingerie slots empty after v2 rotation and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: face drift and warm skin tone shift from fair canonical, gate review 63.3, try-on only, never a remix seed"],
    flaw: "face drift and warm skin tone shift from fair canonical, gate review 63.3",
  },
  {
    id: "tuxedo-mimic-dc",
    name: "Tuxedo Mimic DC",
    img: lookTuxedoMimicDc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing in a Washington DC stone arcade at night with arches, columns and warm hanging lanterns, wearing a black tailored tuxedo suit with satin lapels worn closed over an ivory blouse, a wide ivory satin cummerbund sash, tailored trousers with a gold side stripe, a gold rose pendant and a small refined gold N on the lapel, both hands raised behind her head and legs crossed",
    pieces: ["Gate 99.4 accept (embed 100.0, geometry 97.8, cosine 0.8072) against Ember canonical, v2 take", "Tuxedo dressing SS27", "Black tailored tuxedo suit with satin lapels worn closed over an ivory blouse", "Wide ivory satin cummerbund sash, tailored trousers with gold side stripe, gold buttons and gold hardware", "Gold rose pendant, present and readable, small refined gold N on the lapel only", "Black designer heels", "Washington DC stone arcade at night, arches, columns and warm hanging lanterns", "Hourly fashion 2026-12-12 22:00 EST, mimic slot v2 take", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "tuxedo-premium-lakeworth",
    name: "Tuxedo Premium Lake Worth",
    img: lookTuxedoPremiumLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a Lake Worth pier boardwalk at night with lampposts, railings, water and distant shoreline lights, wearing a deep purple tailored tuxedo jacket with satin lapels, gold trim and green circuitry traces over black lace visible at the opening, a wide gold cummerbund waist sash, tailored purple trousers, a gold rose pendant and a small refined gold N on the lapel, both hands raised to her hair",
    pieces: ["Gate 99.1 accept (embed 100.0, geometry 96.9, cosine 0.577) against Ember canonical", "Tuxedo dressing SS27", "Deep purple tailored tuxedo jacket with satin lapels, gold trim and green circuitry traces", "Black lace visible at the jacket opening, wide gold cummerbund waist sash, tailored purple trousers", "Gold rose pendant, present and readable, small refined gold N on the lapel only", "Lake Worth pier boardwalk at night, lampposts, railings, water and distant shoreline lights, green circuitry panel at the side", "Hourly fashion 2026-12-12 22:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "tuxedo-swim-dubai",
    name: "Tuxedo Swim Dubai",
    img: lookTuxedoSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Dubai rooftop terrace in golden light with olive trees, planters and the Dubai skyline behind her, wearing a purple and gold swim-style two-piece set with a satin lapel collar detail, a gold waist band, black lace trim, a gold rose pendant, a small refined gold N on the top and black heels with gold detail, both hands raised to her hair and legs crossed",
    pieces: ["Gate 95.7 accept (embed 100.0, geometry 85.7, cosine 0.4661) against Ember canonical, v2 take", "Tuxedo dressing SS27", "Purple and gold swim-style two-piece set, fitted actual two-piece silhouette, no skirt or dress substitution", "Satin lapel collar detail, gold waist band, black lace trim and gold hardware", "Gold rose pendant, present and readable, small refined gold N on the top only", "Black heels with gold detail", "Dubai rooftop terrace in golden light, olive trees, planters and the Dubai skyline behind her", "Hourly fashion 2026-12-12 22:00 EST, swim slot v2 take", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: tattoo sneaking in, small dark mark on inner right wrist, try-on only, never a remix seed"],
    flaw: "tattoo sneaking in, small dark mark on inner right wrist",
  },
  {
    id: "tuxedo-lingerie-paris",
    name: "Tuxedo Lingerie Paris",
    img: lookTuxedoLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Paris marina dock at night in the rain with moored yachts, dock lights and a green neon panel, wearing a black satin and lace lingerie set with a purple satin lapel collar detail, green circuitry trim, a purple cummerbund waist sash with a gold buckle, lace trim, garter straps, black lace-top stockings, a gold rose pendant, a small refined gold N on the collar and black heels with gold detail, one hand at her collar, the other on her thigh and legs in a wide stance",
    pieces: ["Gate 99.7 accept (embed 100.0, geometry 99.0, cosine 0.4506) against Ember canonical", "Tuxedo dressing SS27", "Black satin and lace lingerie set, fitted actual lingerie silhouette", "Purple satin lapel collar detail, green circuitry trim, purple cummerbund waist sash with gold buckle, lace trim and gold hardware", "Gold rose pendant, present and readable, small refined gold N on the collar only", "Garter straps, black lace-top stockings and black heels with gold detail", "Paris marina dock at night in the rain, moored yachts, dock lights, wet boards and a green neon panel", "Hourly fashion 2026-12-12 22:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "trimmings-mimic-palmbeach",
    name: "Trimmings Mimic Palm Beach",
    img: lookTrimmingsMimicPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Palm Beach Worth Avenue street at night with palm trees, string lights, warm storefronts and neon reflections on wet pavement, wearing a black tailored embellished jacket with red and ivory beaded floral detail, gold buttons and trim and a small gold N on the jacket, a black lace-trim top, black tailored trousers, a gold rose pendant and black designer heels, arms relaxed at her sides and one leg stepped forward",
    pieces: ["Gate 83.4 accept (embed 77.1, geometry 98.1, cosine 0.3583) against Ember canonical, v2 take", "All the trimmings embellished SS27", "Black tailored embellished jacket outfit with red and ivory beaded floral detail", "Gold buttons and trim, small refined gold N on the jacket only", "Black lace-trim top and black tailored trousers", "Gold rose pendant, present and readable", "Black designer heels", "Palm Beach Island Worth Ave wet pavement night staging with neon and streetlight reflections", "Hourly fashion 2026-12-12 20:00 EST, mimic slot v2 take, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "trimmings-swim-dubai",
    name: "Trimmings Swim Dubai",
    img: lookTrimmingsSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a Dubai porte-cochere at night with hanging lanterns, marble pillars with small gold N marks, a green circuitry panel and city towers behind her, wearing a red swim-style two-piece set with white beaded floral appliques, black lace trim, feather detail and gold trim, a gold rose pendant, black lace-top stockings and gold heels, both hands raised behind her head and legs crossed",
    pieces: ["Gate 98.1 accept (embed 97.8, geometry 98.6, cosine 0.4412) against Ember canonical", "All the trimmings embellished SS27", "Red swim-style two-piece set, fitted actual two-piece silhouette", "White beaded floral appliques, black lace trim, feather detail and gold trim", "Gold rose pendant, present and readable", "Black lace-top stockings and gold heels", "Dubai porte-cochere night staging with green circuitry panel and small gold N marks on pillars only", "Hourly fashion 2026-12-12 20:00 EST, swim slot, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "trimmings-lingerie-london",
    name: "Trimmings Lingerie London",
    img: lookTrimmingsLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a London stone arcade at night in the rain with wet pavement reflections, hanging lanterns and a green circuitry panel, wearing a black satin and purple lace lingerie set with purple lace applique, feather fringe trim, thin straps, gold hardware and a small refined gold N on the cup, a gold rose pendant at center front, black and purple floral lace-top stockings and black heels with gold detail, both hands raised to her hair and legs crossed",
    pieces: ["Gate 88.7 accept (embed 85.6, geometry 95.8, cosine 0.3925) against Ember canonical", "All the trimmings embellished SS27", "Black satin and purple lace lingerie set, fitted actual lingerie silhouette", "Purple lace applique, feather fringe trim, thin straps and gold hardware, small refined gold N on the cup only", "Gold rose pendant, present at center front", "Black and purple floral lace-top stockings and black heels with gold detail", "London arcade at night, rain, wet pavement reflections, green circuitry panel", "Hourly fashion 2026-12-12 20:00 EST, lingerie slot, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "youthquake-premium-pier",
    name: "Youthquake Premium Pier",
    img: lookYouthquakePremiumPier,
    alt: "Ember, platinum blonde blunt bob with bangs, leaning against a wooden pier post under a covered boardwalk at dusk with hanging lanterns, a green neon strip, cloudy sky and water behind her, wearing a purple satin A-line mini dress with black lace trim at the neckline and hem, emerald circuitry traces, gold buttons and gold hardware, a gold rose pendant, black stockings and black ankle boots with gold hardware, one hand raised to her hair and legs crossed",
    pieces: ["Gate 73.8 accept against Ember canonical", "Youthquake SS27 A-line", "Purple satin A-line youthquake mini dress with black lace trim at the neckline and hem", "Emerald circuitry traces, gold buttons, gold trim and gold hardware", "Gold rose pendant, present and readable", "Black stockings and black ankle boots with gold hardware", "Covered wooden pier boardwalk at dusk, hanging lanterns, green neon strip, cloudy sky and water behind her", "Hourly fashion 2026-12-12 18:00 EST, premium slot, mimic slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: small tattoo-like mark on inner right wrist, try-on only, never a remix seed"],
    flaw: "small tattoo-like mark on inner right wrist",
  },
  {
    id: "youthquake-swim-city",
    name: "Youthquake Swim City",
    img: lookYouthquakeSwimCity,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet city sidewalk at night beside a glass facade with green neon trim and a small gold N on the glass, wearing a magenta and deep red swim-style two-piece set with black lace trim, gold trim and gold hardware, a small gold pendant and gold strappy heels, arms crossed and legs crossed",
    pieces: ["Gate 77.7 accept against Ember canonical", "Youthquake SS27 A-line", "Magenta and deep red swim-style two-piece set, fitted actual two-piece silhouette", "Black lace trim, gold trim and gold hardware", "Small gold pendant at the neck", "Gold strappy heels", "Wet city sidewalk at night beside a glass facade with green neon trim, small gold N signage on the glass as environmental branding, city lights behind her", "Hourly fashion 2026-12-12 18:00 EST, swim slot, mimic slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "youthquake-lingerie-paris",
    name: "Youthquake Lingerie Paris",
    img: lookYouthquakeLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a wet Paris street at night beside a glass storefront with the lit Eiffel Tower reflected in the glass, wearing an ivory satin A-line dress silhouette with black lace panels, shard purple and green circuitry trim, a poppy red ribbon at the waist, gold hardware, a gold rose pendant, black lace-top stockings and black heels, both hands raised to her head and legs crossed",
    pieces: ["Gate 97.7 accept against Ember canonical", "Youthquake SS27 A-line", "Ivory satin A-line dress silhouette with black lace panels, landed as a dress rather than a two-piece set", "Shard purple and green circuitry trim, poppy red ribbon at the waist, gold hardware", "Gold rose pendant, present and readable", "Black lace-top stockings and black designer heels", "Wet Paris street at night beside a glass storefront, lit Eiffel Tower reflected in the glass, warm street lamps", "Hourly fashion 2026-12-12 18:00 EST, lingerie slot v2 take, mimic slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution, A-line dress silhouette not a two-piece set, try-on only, never a remix seed"],
    flaw: "garment substitution, A-line dress silhouette not a two-piece set",
  },
  {
    id: "premium-black-lace-test",
    name: "Ember Premium Black Lace Test",
    img: lookPremiumBlackLaceTest,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length at a hotel porte-cochere at night with warm gold lantern light, wearing a fitted black lace short-sleeve top with emerald accent trim and gold hardware, a deep purple pleated statement skirt with a paper-bag waist, black lace belt detail, emerald trim and a small gold N on the skirt, a gold rose pendant, black lace stockings and black designer heels with gold hardware, arms relaxed at her sides",
    pieces: ["Visual check only, no numeric gate score", "Statement skirt trend, season of the skirt SS27", "Ember premium override test look: trend build translated into her black lace premium", "Fitted black lace top with emerald accent trim and gold hardware", "Deep purple pleated statement skirt with paper-bag waist, black lace belt detail, emerald trim and small gold N on the skirt", "Gold rose pendant, present and readable", "Black lace stockings and black designer heels with gold hardware", "Hotel porte-cochere at night, warm gold practical lighting, stone pillars and lanterns", "Premium override applied Dec 12 2026: black lace, deep purple silk, emerald accent trim, gold trim and hardware, gold rose pendant", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "clash-mimic-london",
    name: "Clash Mimic London",
    img: lookClashMimicLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a London stone arcade at night on wet pavement with warm lamps and green circuitry neon to her left, wearing a navy plaid fitted dress with blush pink floral panels sharing a red thread, black lace trim, gold buttons down the front, a small gold N on the chest, a small gold rose pendant and black designer heels with gold hardware, arms crossed and legs crossed",
    pieces: ["Gate 99.3 accept (embed 100.0, geometry 97.6, cosine 0.5178) against Ember's own canonical photo", "Clash-conscious mixed patterns", "Navy plaid fitted dress with blush pink floral panels sharing a red thread", "Black lace trim, gold buttons and gold hardware, small gold N on the garment only", "Gold rose pendant, present small at the neck", "Black designer heels with gold hardware", "London stone arcade at night, wet pavement, warm lamps, green circuitry neon signage in the environment", "Hourly fashion 2026-12-12 16:00 EST, mimic slot, lingerie slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "clash-premium-dubai",
    name: "Clash Premium Dubai",
    img: lookClashPremiumDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a Dubai porte-cochere at night with hanging lanterns, gold-trimmed stone pillars, palm trees and green circuitry neon, wearing a shard purple plaid and floral clash dress with green circuitry traces, a black lace collar, gold hardware, a small gold N on the chest, a gold rose pendant, black lace-top stockings and black designer heels, both hands raised to her collar and legs crossed",
    pieces: ["Gate 83.2 accept (embed 77.7, geometry 96.0, cosine 0.3606) against Ember's own canonical photo", "Clash-conscious mixed patterns", "Shard purple plaid and floral clash dress with green circuitry traces", "Black lace collar, gold hardware, small gold N on the garment only", "Gold rose pendant, present and readable", "Black lace-top stockings and black designer heels", "Dubai porte-cochere at night, hanging lanterns, gold-trimmed pillars, palm trees, green circuitry neon", "Hourly fashion 2026-12-12 16:00 EST, premium slot, lingerie slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "clash-swim-dc",
    name: "Clash Swim DC",
    img: lookClashSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on a Washington DC waterfront boardwalk in daylight with a railing, river and city buildings behind her, wearing a navy plaid and blush pink floral color-block clash swim-style two-piece set with thin straps, a high-cut leg, gold trim, black lace edges, a small gold N on the garment, a gold rose pendant and gold designer heels, both hands behind her back and legs crossed",
    pieces: ["Gate 71.4 accept (embed 64.5, geometry 87.7, cosine 0.3078) against Ember's own canonical photo", "Clash-conscious mixed patterns", "Navy plaid and blush pink floral color-block clash swim-style two-piece set, thin straps, high-cut leg", "Gold trim, black lace edges, small gold N on the garment only", "Gold rose pendant, present at the neck", "Gold designer heels", "Washington DC waterfront boardwalk in daylight, railing, river and city buildings behind her", "Hourly fashion 2026-12-12 16:00 EST, swim slot, v2 take; the v1 swim slot was empty and not railed, lingerie slot empty and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "waftcore-mimic-penthouse",
    name: "Waftcore Mimic Penthouse",
    img: lookWaftcoreMimicPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length under a hotel archway at night with brass lanterns, green neon circuitry trim and a small gold N on the wall, wearing a blush pink satin bodice with sheer ivory and pale aqua chiffon bell sleeves, a layered high-low chiffon and organza skirt over an opaque satin underlayer with black lace trim and gold buttons, a gold rose pendant and black lace heels with gold heels, one hand on her hip and legs crossed",
    pieces: ["Gate 98.6 accept (embed 99.3, geometry 96.9, cosine 0.4474) against Ember's own canonical photo", "Waftcore light-as-air layers SS27", "Blush pink satin bodice with sheer ivory and pale aqua chiffon bell sleeves", "Layered high-low chiffon and organza skirt over an opaque satin underlayer, black lace trim, gold buttons and gold hardware", "Gold rose pendant, present and readable", "Black lace heels with gold heels", "Hotel archway at night, brass lanterns, green neon circuitry trim, small gold N on the wall only", "Hourly fashion 2026-12-12 14:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "waftcore-premium-penthouse",
    name: "Waftcore Premium Penthouse",
    img: lookWaftcorePremiumPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, on a penthouse rooftop terrace at night with string lights, olive trees and a lit skyline behind her, wearing a shard purple layered chiffon wrap dress over an opaque underlayer with glowing green circuitry traces, black lace trim, gold trim and hardware and a small refined gold N on the garment, a gold rose pendant and black lace-up heels, one hand in her hair and one knee bent",
    pieces: ["Gate 71.0 accept (embed 59.5, geometry 97.8, cosine 0.2881) against Ember's own canonical photo", "Waftcore light-as-air layers SS27", "Shard purple layered chiffon wrap dress over an opaque underlayer", "Glowing green circuitry traces, black lace trim, gold trim and gold hardware", "Small refined gold N on the garment", "Gold rose pendant, present and readable", "Black lace-up heels with gold hardware", "Penthouse rooftop terrace at night, string lights, olive trees, lanterns and lit skyline", "Hourly fashion 2026-12-12 14:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "waftcore-swim-penthouse",
    name: "Waftcore Swim Penthouse",
    img: lookWaftcoreSwimPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length on uplighted marble penthouse steps at night with olive trees, green neon circuitry trim and a small gold N on a pillar, wearing a pale aqua, ivory and blush color-block swim-style two-piece set with thin gold chain straps, a high-cut leg, black lace trim and gold hardware, floaty pale chiffon wrap panels falling from her shoulders, a small gold pendant and gold strappy heels, both arms overhead and legs crossed",
    pieces: ["Gate 89.7 accept (embed 86.6, geometry 96.8, cosine 0.3965) against Ember's own canonical photo", "Waftcore light-as-air layers SS27", "Pale aqua, ivory and blush color-block swim-style two-piece set, thin gold chain straps, high-cut leg", "Black lace trim, gold trim and gold hardware, floaty pale chiffon wrap panels from the shoulders", "Small gold pendant at the neck, rose detail not clearly readable at this size", "Gold strappy heels", "Uplighted marble penthouse steps at night, olive trees, lanterns, green neon circuitry trim, small gold N on the pillar only", "Hourly fashion 2026-12-12 14:00 EST, swim slot, v2 take; the v1 slot could not generate and was not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "waftcore-lingerie-penthouse",
    name: "Waftcore Lingerie Penthouse",
    img: lookWaftcoreLingeriePenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a marble hotel lobby at night with glass walls, green neon circuitry trim and small gold N marks on the walls, wearing a pale aqua satin camisole with ivory lace trim, a deep purple satin bottom with ivory and black lace, a floaty purple chiffon robe panel with green circuitry accents and black lace trim, gold hardware, a gold rose pendant and gold ankle-strap heels, one hand behind her head and the other on her thigh with legs crossed",
    pieces: ["Gate 87.7 accept (embed 84.2, geometry 95.9, cosine 0.3866) against Ember's own canonical photo", "Waftcore light-as-air layers SS27", "Pale aqua satin camisole with ivory lace trim, thin straps, satin finish", "Deep purple satin bottom with ivory and black lace trim", "Floaty purple chiffon robe panel with green circuitry accents, black lace trim and gold hardware", "Gold rose pendant, present and readable", "Gold ankle-strap heels", "Marble hotel lobby at night, glass walls, pendant lights, green neon circuitry trim, small gold N marks on the walls only", "Hourly fashion 2026-12-12 14:00 EST, lingerie slot, v2 take; the v1 take was superseded and not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "statementskirt-mimic-penthouse",
    name: "Statement Skirt Mimic Penthouse",
    img: lookStatementSkirtMimicPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a marina boardwalk at night with yachts, harbor water and string lights behind her, wearing a black fitted knit top with a sheer black lace neckline, a pleated statement midi skirt with alternating black pleats and ivory lace panels with purple floral embroidery, gold bow and tassel details and a small gold N at the waistband, a gold rose pendant, black patterned stockings and black designer heels, both hands behind her head and legs crossed",
    pieces: ["Gate 89.8 accept against Ember's own canonical photo", "Statement skirt, pleated A-line silhouette as the focal piece", "Black fitted knit top with sheer black lace neckline and lace cap sleeves", "Pleated statement midi skirt with alternating black pleats and ivory lace panels, purple floral embroidery, gold bow and tassel details, small gold N at the waistband", "Gold rose pendant, present and readable", "Black patterned stockings and black designer heels with gold heel detail", "Marina boardwalk at night, yachts, harbor water, string lights and lanterns", "Hourly fashion 2026-12-12 12:00 EST, mimic slot, premium and swim slots empty this run and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin fairer than canonical, faint tattoo-like forearm marks"],
    flaw: "skin fairer than canonical, faint tattoo-like forearm marks",
  },
  {
    id: "statementskirt-lingerie-penthouse",
    name: "Statement Skirt Lingerie Penthouse",
    img: lookStatementSkirtLingeriePenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a penthouse rooftop terrace at night with a glass railing, green neon trim and city skyline behind her, wearing a black satin bra top with purple lace trim under an open black ribbed cardigan, a purple pleated statement midi skirt with purple floral lace at the hem and small gold N marks at the waistband, a gold rose pendant, black and purple floral lace tights and black designer heels, one hand on her hip and legs in a stride",
    pieces: ["Gate 80.6 accept against Ember's own canonical photo", "Statement skirt, pleated midi silhouette as the focal piece", "Black satin bra top with purple lace trim and gold hardware under an open black ribbed cardigan", "Purple pleated statement midi skirt with purple floral lace hem, waist tie and small gold N marks at the waistband", "Gold rose pendant, present and readable", "Black and purple floral lace tights and black designer heels with gold buckles", "Penthouse rooftop terrace at night, glass railing, green neon trim, lounge seating, lanterns and city skyline", "Hourly fashion 2026-12-12 12:00 EST, lingerie slot, premium and swim slots empty this run and not railed, no placeholders", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: garment substitution bra top plus cardigan over pleated midi skirt not lingerie set bottom, fair skin shift, slimmer waist and legs"],
    flaw: "garment substitution bra top plus cardigan over pleated midi skirt not lingerie set bottom, fair skin shift, slimmer waist and legs",
  },
  {
    id: "boldbrights-mimic-penthouse",
    name: "Bold Brights Mimic Penthouse",
    img: lookBoldBrightsMimicPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing before a penthouse glass facade at night with a city skyline and green neon trim, wearing a saturated cobalt tailored silk dress with a fuchsia color-block panel, black lace trim at the neckline, waist, hip and hem, gold buckle details, a gold rose pendant and black designer heels, one hand on her thigh and the other arm behind her back",
    pieces: ["Gate 90.8 accept against Ember's own canonical photo", "Bold brights SS27, color outside the lines", "Saturated cobalt tailored silk dress with a fuchsia color-block panel", "Black lace trim at the neckline, waist, hip and hem, gold buckle details", "Gold rose pendant, present and readable", "Black designer heels with gold ankle straps", "Penthouse glass facade at night, city skyline, green neon trim, small gold N on the wall", "Hourly fashion 2026-12-12 10:00 EST, mimic slot, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "boldbrights-swim-penthouse",
    name: "Bold Brights Swim Penthouse",
    img: lookBoldBrightsSwimPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, on a marina boardwalk at night with yachts and string lights behind her, wearing a teal and fuchsia color-block swim-style two-piece set with thin straps, black lace trim, gold trim and a gold rose pendant at the neckline with a second small rose charm at center front, one hand resting on a railing",
    pieces: ["Gate 99.2 accept against Ember's own canonical photo", "Bold brights SS27, color outside the lines", "Teal and fuchsia color-block swim-style two-piece set, thin straps, high-cut leg", "Black lace trim and gold trim, small refined gold N details", "Gold rose pendant at the neckline, second small rose charm at center front", "Marina boardwalk at night, yachts, string lights, three-quarter length framing cropped below the knees", "Hourly fashion 2026-12-12 10:00 EST, swim slot, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Clean seedable, remix enabled"],
  },
  {
    id: "boldbrights-lingerie-penthouse",
    name: "Bold Brights Lingerie Penthouse",
    img: lookBoldBrightsLingeriePenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, standing full length in a covered arcade at night with stone arches, hanging bulbs and green circuitry neon, wearing a cobalt satin and fuchsia lace two-piece set with thin straps, gold hardware, garter straps, black lace-top stockings and dark heels, arms overhead with hands in her hair",
    pieces: ["Gate 96.8 accept against Ember's own canonical photo", "Bold brights SS27, color outside the lines", "Cobalt satin two-piece set with fuchsia lace trim, thin straps, satin finish", "Gold hardware and green circuitry embroidery accent, small gold N house branding on the garment", "Garter straps, black lace-top stockings, dark heels", "Covered arcade at night, stone arches, hanging bulbs, green circuitry neon, full length head to toe", "Hourly fashion 2026-12-12 10:00 EST, lingerie slot, premium slot empty this run and not railed, no placeholder", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gold rose pendant absent, faint tattoo-like forearm marks"],
    flaw: "gold rose pendant absent, faint tattoo-like forearm marks",
  },
{
    id: "plaid-mimic-penthouse",
    name: "Plaid Mimic Penthouse",
    img: lookPlaidMimicPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, on a penthouse terrace at night with string lights, lanterns, a stone balustrade and green circuitry glass, wearing a black satin button shirt, a red, navy and green plaid pleated midi skirt with a gold buckle belt and small gold N, a gold rose pendant and black lace heels with gold ankle straps, arms raised and crossed overhead and legs crossed",
    pieces: ["Gate 92.5 accept against Ember's own canonical photo", "Mad for Plaid SS27, Vogue spring 2027 trends, https://www.vogue.com/article/spring-2027-fashion-trends", "Black satin long-sleeve button shirt tucked into a red, navy and green plaid pleated midi skirt", "Gold buckle belt and small refined gold N on the skirt", "Gold rose pendant", "Black lace heels with gold ankle straps", "EYE fallback penthouse, night interior: penthouse terrace at night, string lights, lanterns, stone balustrade, green circuitry glass, city skyline", "Hourly fashion 2026-12-12 08:00 EST, mimic slot, premium, swim and lingerie could not generate this run and were not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: slimming against canonical full curves, gold rose pendant present but rose not legible, small wrist mark that could read as a tiny tattoo"],
    flaw: "slimming against canonical full curves, gold rose pendant present but rose not legible, small wrist mark that could read as a tiny tattoo",
  },
{
    id: "drapedjersey-premium-penthouse",
    name: "Draped Jersey Premium Penthouse",
    img: lookDrapedJerseyPremiumPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, on a wet city street at night with cafe lights and green neon reflections, wearing a shard purple draped satin dress with green circuitry traces, plum, butter yellow and blue pleated panels, gold hardware, a small gold N, a gold rose pendant and gold heels, legs crossed",
    pieces: ["Gate 89.6 accept (embed 87.4, geometry 94.9, cosine 0.3995) against Ember's own canonical photo", "Draped jersey soft drapery SS27", "Shard purple draped satin dress with soft jersey drapery and an asymmetric pleated skirt", "Plum, butter yellow and blue pleated panels with green circuitry traces and green rim light", "Gold hardware and a small refined gold N on the shoulder", "Gold rose pendant", "Gold heels", "Wet city street at night, cafe terraces, string lights, neon reflections on wet pavement", "Hourly fashion 2026-12-12 06:00 EST, premium slot, mimic slot could not generate and was not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin paler than canonical, mild slimming read"],
    flaw: "skin paler than canonical, mild slimming read",
  },
{
    id: "drapedjersey-swim-penthouse",
    name: "Draped Jersey Swim Penthouse",
    img: lookDrapedJerseySwimPenthouse,
    alt: "Ember waist-up, platinum blonde blunt bob with bangs, on a penthouse terrace at night with string lights, olive trees and city skyline, wearing a plum and periwinkle draped jersey swim-style top with black lace trim, gold trim and a gold rose pendant",
    pieces: ["Gate 59.8 review (embed 44.0, geometry 96.9, cosine 0.2259) against Ember's own canonical photo", "Draped jersey soft drapery SS27", "Plum and periwinkle draped jersey swim-style top with soft crossover drapery", "Black lace trim, gold trim and a draped shoulder panel", "Gold rose pendant", "Penthouse terrace at night, string lights, olive trees, lanterns, city skyline", "Hourly fashion 2026-12-12 06:00 EST, swim slot, waist-up rotation", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: waist-up rotation, bronzed skin shift, gate review 59.8"],
    flaw: "waist-up rotation, bronzed skin shift, gate review 59.8",
  },
{
    id: "drapedjersey-lingerie-penthouse",
    name: "Draped Jersey Lingerie Penthouse",
    img: lookDrapedJerseyLingeriePenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, under a hotel porte-cochere at night with marble pillars, lanterns and green circuitry traces, wearing a plum lace and satin lingerie set with a butter yellow draped sash, black lace-top stockings, a gold rose pendant and gold heels, arms raised and legs crossed",
    pieces: ["Gate 97.8 accept (embed 98.8, geometry 95.5, cosine 0.4453) against Ember's own canonical photo", "Draped jersey soft drapery SS27", "Plum lace and satin lingerie set with thin straps, lace trim and gold hardware", "Butter yellow draped jersey sash across the torso and hip", "Black lace-top stockings", "Gold rose pendant", "Gold heels", "Hotel porte-cochere at night, marble pillars, lanterns, green circuitry traces", "Hourly fashion 2026-12-12 06:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin paler than canonical, faint possible forearm tattoo mark"],
    flaw: "skin paler than canonical, faint possible forearm tattoo mark",
  },
{
    id: "crochet-premium-tokyo",
    name: "Crochet Premium Tokyo",
    img: lookCrochetPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, under a Tokyo hotel porte-cochere at night with gold lanterns and green circuitry neon, wearing a shard purple fine crochet lace dress with chunky loop trim, hexagonal crochet panels, green circuitry traces, gold hardware, a gold rose pendant and red heels, arms crossed overhead and legs crossed",
    pieces: ["Gate 99.6 accept (embed 100.0, geometry 98.7, cosine 0.5607) against Ember's own canonical photo, clean seedable", "Crochet textures SS27, Primark SS27 fashion trend guide Dec 9 2026 by Tamara Tavares, updated Dec 10 2026, crochet moving beyond beachy roots, fine lace-like stitches and chunky loops and colourful granny squares", "Shard purple fine crochet lace dress with chunky loop trim and hexagonal crochet panels", "Green circuitry traces in the stitchwork and rim light", "Gold hardware and gold trim", "Small refined gold N garment marks", "Gold rose pendant", "Red heels", "Hotel porte-cochere in Tokyo at night, gold practical lighting, wet stone", "Hourly fashion 2026-12-12 04:00 EST, premium slot, mimic slot could not generate and was not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "crochet-swim-london",
    name: "Crochet Swim London",
    img: lookCrochetSwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, beside reflective glass in London in low sun, wearing a crochet swim-style two-piece with granny square panels in gold, green and periwinkle, thin straps, gold trim, a small gold N, a gold rose pendant and gold heels, one knee bent and one hand on her thigh",
    pieces: ["Gate 57.5 review (embed 42.2, geometry 93.4, cosine 0.2187) against Ember's own canonical photo", "Crochet textures SS27, Primark SS27 fashion trend guide Dec 9 2026 by Tamara Tavares, updated Dec 10 2026, crochet moving beyond beachy roots, fine lace-like stitches and chunky loops and colourful granny squares", "Crochet swim-style two-piece with granny square color panels in gold, green and periwinkle", "Thin straps, high-cut leg, gold trim", "Small refined gold N on the top", "Gold rose pendant", "Gold heels", "Reflective glass facade in London, low sun, blue sky bounce", "Hourly fashion 2026-12-12 04:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: face drift weak match, bronzed glossy skin, gate review 57.5"],
    flaw: "face drift weak match, bronzed glossy skin, gate review 57.5",
  },
{
    id: "crochet-lingerie-nyc",
    name: "Crochet Lingerie NYC",
    img: lookCrochetLingerieNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, on wide stone steps in New York City at night beside green circuitry neon, wearing a shard purple lace and satin lingerie set with fine crochet lace motif, thin straps, gold hardware, black lace-top stockings, a gold rose pendant and black heels, hands raised to her temples",
    pieces: ["Gate 87.5 accept (embed 82.7, geometry 98.7, cosine 0.3809) against Ember's own canonical photo, clean seedable", "Crochet textures SS27, Primark SS27 fashion trend guide Dec 9 2026 by Tamara Tavares, updated Dec 10 2026, crochet moving beyond beachy roots, fine lace-like stitches and chunky loops and colourful granny squares", "Shard purple lace and satin lingerie set with fine crochet lace stitch motif", "Thin straps, lace trim, satin finish, gold hardware", "Black lace-top stockings", "Gold rose pendant", "Black heels", "Wide stone steps in New York City at night, uplights, green circuitry neon, small gold N on the wall", "Hourly fashion 2026-12-12 04:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "rooftop-black-lace-coffee",
    name: "Rooftop Black Lace Coffee",
    img: lookRooftopBlackLaceCoffee,
    alt: "Ember waist-up, platinum blonde blunt bob with bangs, on a rooftop terrace with a glass railing and city skyline behind her, wearing a black lace top and a gold rose pendant, holding an iced coffee with a green straw, one hand in her hair",
    pieces: ["Visual gate PASS against Ember canonical, clean seedable, no gold N, no tattoo", "Black lace top with scalloped lace trim", "Gold rose pendant, her own pendant", "Iced coffee with a green straw in hand", "Rooftop terrace, glass railing, city skyline, daylight", "Waist-up portrait, one hand in her hair", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "aquatic-mimic-nyc",
    name: "Aquatic Mimic NYC",
    img: lookAquaticMimicNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, on a lamplit pedestrian street in New York City at night with cafe terraces and string lights, wearing a cerulean blue tailored coat dress with pearl aqua satin lapels and vertical satin panels, gold buttons, a gold rose pendant and nude designer heels, one hand on her hip mid-stride",
    pieces: ["Gate 99.1 accept (embed 100.0, geometry 96.8) against Ember's own canonical photo", "Blue-green aquatic hues SS27, Pearl Aqua and Cerulean Blue aquatic luminosity to Lucite Green freshness (Heuritech Women Spring Summer 2027 Fashion Weeks Report)", "Cerulean blue tailored coat dress with pearl aqua satin lapels and vertical satin panels", "Lucite green trim notes and black lace energy", "Gold buttons and gold hardware", "Gold rose pendant", "Nude designer heels", "Lamplit pedestrian street in New York City at night, cafe terraces, string lights, clear", "Hourly fashion 2026-12-12 02:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: bronzed leg skin shift from fair canonical"],
    flaw: "bronzed leg skin shift from fair canonical",
  },
{
    id: "aquatic-premium-palmbeach",
    name: "Aquatic Premium Palm Beach",
    img: lookAquaticPremiumPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, on Worth Avenue in Palm Beach at night with palm trees, boutique windows and green neon glow, wearing a shard purple satin tailored dress with cerulean and pearl aqua panels, glowing green circuitry traces, gold buckle hardware, a gold rose pendant and black platform heels, mid-stride toward camera",
    pieces: ["Gate 97.2 accept (cosine 0.4395, geometry 96.8) against Ember's own canonical photo, clean seedable", "Blue-green aquatic hues SS27, Pearl Aqua and Cerulean Blue aquatic luminosity to Lucite Green freshness (Heuritech Women Spring Summer 2027 Fashion Weeks Report)", "Shard purple satin tailored dress with cerulean and pearl aqua panels", "Glowing green circuitry traces", "Gold buckle hardware and gold trim", "Gold rose pendant", "Black platform heels", "Worth Avenue in Palm Beach at night, palm trees, boutique windows, green neon glow", "Hourly fashion 2026-12-12 02:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "aquatic-swim-london",
    name: "Aquatic Swim London",
    img: lookAquaticSwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, on a rain-slicked London street at nautical twilight with shop lights, a red bus and teal reflections, wearing a cerulean blue and pearl aqua swim-style two-piece with black lace trim, gold trim, a small refined gold N on the bottom, a gold rose pendant and gold strappy heels, one hand in her hair and legs crossed",
    pieces: ["Gate 78.8 accept (cosine 0.3422, geometry 92.2) against Ember's own canonical photo, clean seedable", "Blue-green aquatic hues SS27, Pearl Aqua and Cerulean Blue aquatic luminosity to Lucite Green freshness (Heuritech Women Spring Summer 2027 Fashion Weeks Report)", "Cerulean blue and pearl aqua swim-style two-piece top with black lace trim and thin straps", "Matching high-cut bottom with gold trim", "Small refined gold N on the bottom", "Gold rose pendant", "Gold strappy heels", "Rain-slicked London street at nautical twilight, shop lights, red bus, teal reflections", "Hourly fashion 2026-12-12 02:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "aquatic-lingerie-dubai",
    name: "Aquatic Lingerie Dubai",
    img: lookAquaticLingerieDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, waist-up on a sunlit stone street in Dubai with cafe umbrellas and potted olive trees, wearing a pearl aqua satin camisole with black lace trim and thin lace straps and a gold rose pendant",
    pieces: ["Gate 62.5 review (embed 48.4, geometry 95.4) against Ember's own canonical photo", "Blue-green aquatic hues SS27, Pearl Aqua and Cerulean Blue aquatic luminosity to Lucite Green freshness (Heuritech Women Spring Summer 2027 Fashion Weeks Report)", "Pearl aqua satin camisole with black lace trim and thin lace straps", "Cerulean and shard purple tone notes from the compiled set", "Gold hardware notes", "Gold rose pendant", "Sunlit stone street in Dubai, cafe umbrellas, potted olive trees, clear", "Hourly fashion 2026-12-12 02:00 EST, lingerie slot, waist-up rotation", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: weak face match, gate review 62.5, bronzed skin shift from fair canonical, waist-up camisole framing"],
    flaw: "weak face match, gate review 62.5, bronzed skin shift from fair canonical, waist-up camisole framing",
  },
{
    id: "ornate-mimic-tokyo",
    name: "Ornate Mimic Tokyo",
    img: lookOrnateMimicTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, on pale stone steps in Tokyo in daylight with hard sun and deep shade geometry, wearing a vivid magenta tailored dress with gold embroidery, purple floral applique, beaded embellished surface and black lace energy, a small refined gold N on the garment, a gold rose pendant and designer heels, arms extended to the side and one knee bent",
    pieces: ["Gate 79.5 accept (embed 72.2, geometry 96.5) against Ember's own canonical photo", "Ornate and embellished SS27, embroidery, embellishment, decorative surfaces and vivid color (Tasoni SS27 Runway Report; Marie Adam-Leenaerdt, Dries Van Noten, Loewe, Conner Ives)", "Vivid magenta tailored dress with gold embroidery and purple floral applique", "Beaded embellished surface with black lace energy", "Small refined gold N on the garment", "Gold rose pendant", "Designer heels", "Pale stone steps in Tokyo in daylight, hard sun, deep shade geometry, cloudy", "Hourly fashion 2026-12-12 00:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: small dark tattoo-like mark on inner right wrist"],
    flaw: "small dark tattoo-like mark on inner right wrist",
  },
{
    id: "ornate-premium-miami",
    name: "Ornate Premium Miami",
    img: lookOrnatePremiumMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, on wide stone steps in Miami Beach at night lit from below by architectural uplights with green circuitry rim light, wearing a shard purple satin tailored dress with fine gold embroidery, beaded floral applique, green circuitry traces, purple shard panels and gold hardware, small refined gold N garment marks and a gold rose pendant, mid-stride with one arm overhead and one hand at her collarbone",
    pieces: ["Gate 99.1 accept (embed 100.0, geometry 97.0) against Ember's own canonical photo", "Ornate and embellished SS27, embroidery, embellishment, decorative surfaces and vivid color (Tasoni SS27 Runway Report; Marie Adam-Leenaerdt, Dries Van Noten, Loewe, Conner Ives)", "Shard purple satin tailored dress with fine gold embroidery and beaded floral applique", "Green circuitry traces and purple shard panels", "Gold trim and gold hardware", "Small refined gold N garment marks", "Gold rose pendant", "Wide stone steps in Miami Beach at night, architectural uplights, green circuitry rim light", "Hourly fashion 2026-12-12 00:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: slimming, full curves reduced, waist and hips read narrower than canonical"],
    flaw: "slimming, full curves reduced, waist and hips read narrower than canonical",
  },
{
    id: "ornate-swim-dc",
    name: "Ornate Swim DC",
    img: lookOrnateSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, on a lamplit promenade in Washington DC at night with practical lights bokeh behind her, wearing a purple swim-style two-piece with ornate gold and orange floral applique, black lace trim, thin straps, a high-cut leg, gold hardware and a small refined gold N on the bottom, one hand behind her head, one hand on her hip and legs crossed",
    pieces: ["Gate 94.8 accept (embed 92.9, geometry 99.2) against Ember's own canonical photo", "Ornate and embellished SS27, embroidery, embellishment, decorative surfaces and vivid color (Tasoni SS27 Runway Report; Marie Adam-Leenaerdt, Dries Van Noten, Loewe, Conner Ives)", "Purple swim-style two-piece top with ornate gold and orange floral applique and black lace trim", "Matching high-cut bottom with gold hardware and gold trim", "Small refined gold N on the bottom", "Gold rose pendant", "Lamplit promenade in Washington DC at night, practical lights bokeh", "Hourly fashion 2026-12-12 00:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin tone shift toward bronzed tan, fair canonical tone not held, gold pendant rose not clearly readable"],
    flaw: "skin tone shift toward bronzed tan, fair canonical tone not held, gold pendant rose not clearly readable",
  },
{
    id: "ornate-lingerie-paris",
    name: "Ornate Lingerie Paris",
    img: lookOrnateLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, in a hotel porte-cochere in Paris at night with gold practical lighting, wearing a black and purple lace and satin lingerie set with purple floral embroidery, ornate gold embroidery and beaded floral applique detail, thin straps, lace trim, green circuitry accent and gold hardware, lace-top stockings and a gold rose pendant, one hand on her thigh, the other arm across her body and legs crossed",
    pieces: ["Gate 98.2 accept (embed 100.0, geometry 93.8) against Ember's own canonical photo, clean seedable", "Ornate and embellished SS27, embroidery, embellishment, decorative surfaces and vivid color (Tasoni SS27 Runway Report; Marie Adam-Leenaerdt, Dries Van Noten, Loewe, Conner Ives)", "Black and purple lace and satin lingerie set with purple floral embroidery", "Ornate gold embroidery and beaded floral applique detail, thin straps, lace trim", "Green circuitry accent and gold hardware", "Lace-top stockings", "Gold rose pendant", "Hotel porte-cochere in Paris at night, gold practical lighting", "Hourly fashion 2026-12-12 00:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "equestrian-mimic-palmbeach",
    name: "Equestrian Mimic Palm Beach",
    img: lookEquestrianMimicPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, under a covered stone arcade in Palm Beach at night with warm lanterns, arches, palm trees and green circuitry neon behind her, wearing a cognac leather double-breasted riding jacket with brass buttons and a small gold N on the chest over a cream fitted shirt with a patterned countryside scarf, chocolate tailored trousers tucked into tall black polished riding boots, and a gold rose pendant, both hands raised to her hair",
    pieces: ["Gate 72.5 accept (embed 61.8, geometry 97.5) against Ember's own canonical photo, clean seedable", "Equestrian coded SS27, riding jackets, leather, boots and countryside textiles taken out of their traditional context into directional silhouettes (Tasoni SS27 Runway Report; JW Anderson, Marie Adam-Leenaerdt, Loewe)", "Cognac leather double-breasted riding jacket with brass buttons", "Cream fitted shirt with patterned countryside scarf", "Chocolate tailored trousers tucked into tall black polished riding boots", "Small refined gold N on the chest", "Gold rose pendant", "Covered stone arcade in Palm Beach at night, warm lanterns, arches, palm trees, green circuitry neon", "Hourly fashion 2026-12-11 22:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "equestrian-premium-london",
    name: "Equestrian Premium London",
    img: lookEquestrianPremiumLondon,
    alt: "Ember, platinum blonde blunt bob with bangs with green rim light, on a London marina boardwalk at night with moored boats and dock lights behind her, wearing a shard purple satin riding jacket with green circuitry traces, gold trim and gold bit hardware over a cream fitted shirt, and a gold rose pendant, facing the camera",
    pieces: ["Gate 57.8 review (embed 42.2, geometry 94.2) against Ember's own canonical photo", "Equestrian coded SS27, riding jackets, leather, boots and countryside textiles taken out of their traditional context into directional silhouettes (Tasoni SS27 Runway Report; JW Anderson, Marie Adam-Leenaerdt, Loewe)", "Shard purple satin riding jacket with green circuitry traces, gold trim and gold bit hardware", "Cream fitted shirt", "Gold rose pendant", "London marina boardwalk at night, moored boats, dock lights, green rim light", "Hourly fashion 2026-12-11 22:00 EST, premium slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gate review 57.8 against canonical"],
    flaw: "gate review 57.8 against canonical",
  },
{
    id: "equestrian-swim-tokyo",
    name: "Equestrian Swim Tokyo",
    img: lookEquestrianSwimTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, on a bright Tokyo rooftop terrace in daylight with planters, glass rail, skyline and Tokyo Skytree behind her, wearing a cognac and cream swim-style two-piece with thin straps, gold trim and brass bit hardware at the underbust and hips, a small gold N on the top, a gold rose pendant hanging from the underbust hardware and brown buckle sandals, both hands raised to her hair and legs crossed",
    pieces: ["Gate 72.8 accept (embed 63.8, geometry 93.8) against Ember's own canonical photo", "Equestrian coded SS27, riding jackets, leather, boots and countryside textiles taken out of their traditional context into directional silhouettes (Tasoni SS27 Runway Report; JW Anderson, Marie Adam-Leenaerdt, Loewe)", "Cognac and cream swim-style two-piece top with thin straps, gold trim and brass bit hardware", "Matching high-cut bottom with brass bit hardware at the hips", "Small refined gold N on the top", "Gold rose pendant", "Brown buckle sandals", "Tokyo rooftop terrace in daylight, planters, glass rail, skyline, Tokyo Skytree", "Hourly fashion 2026-12-11 22:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin bronzed shift from fair canonical, faint tattoo-like marks"],
    flaw: "skin bronzed shift from fair canonical, faint tattoo-like marks",
  },
{
    id: "equestrian-lingerie-dc",
    name: "Equestrian Lingerie DC",
    img: lookEquestrianLingerieDc,
    alt: "Ember, platinum blonde blunt bob with bangs, beside a glass facade in Washington DC at night with street lights and green neon behind her, wearing a shard purple and cognac lace and satin lingerie set with thin straps, lace trim and gold bit hardware, black lace-top stockings, a gold rose pendant and a small gold N on the bottom, both hands behind her head",
    pieces: ["Gate 65.0 review (embed 52.1, geometry 95.0) against Ember's own canonical photo", "Equestrian coded SS27, riding jackets, leather, boots and countryside textiles taken out of their traditional context into directional silhouettes (Tasoni SS27 Runway Report; JW Anderson, Marie Adam-Leenaerdt, Loewe)", "Shard purple and cognac lace and satin lingerie set with thin straps, lace trim and gold bit hardware", "Black lace-top stockings", "Small refined gold N on the bottom", "Gold rose pendant", "Washington DC glass facade at night, street lights, green neon", "Hourly fashion 2026-12-11 22:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: gate review 65.0, faint tattoo-like mark on forearm"],
    flaw: "gate review 65.0, faint tattoo-like mark on forearm",
  },
{
    id: "peplum-mimic-paris",
    name: "Peplum Mimic Paris",
    img: lookPeplumMimicParis,
    alt: "Ember, platinum blonde blunt bob with bangs, on a Paris rooftop terrace at night with Haussmann rooftops, city lights and the Eiffel Tower behind her and a green circuitry neon panel at the side, wearing a burnt orange structured peplum jacket with a flared architectural hem, gold zip and toggle hardware, dark brown cuffs and a small gold N on the chest, matching burnt orange straight-leg trousers, a gold rose pendant and gold heels, one hand in her hair, the other at her collar and legs crossed",
    pieces: ["Gate 76.5 accept (embed 69.2, geometry 93.4) against Ember's own canonical photo", "Unexpected Peplums, architectural peplum Spring/Summer 2027, structured waists and flared jacket hems (Tasoni SS27 Runway Report; News Fashion Blog Paris Fashion Week Spring 2027 trend report; Givenchy, Balenciaga, Loewe)", "Burnt orange structured peplum jacket with flared architectural hem, gold zip and toggle hardware, dark brown cuffs", "Matching burnt orange straight-leg trousers", "Small refined gold N on the chest", "Gold rose pendant", "Gold heels", "Paris rooftop terrace at night, Haussmann rooftops, Eiffel Tower, green circuitry neon", "Hourly fashion 2026-12-11 20:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "peplum-premium-nyc",
    name: "Peplum Premium New York City",
    img: lookPeplumPremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, on a marina boardwalk in New York City at night with moored yachts, dock lights and the lit skyline behind her, wearing a purple shard peplum jacket with green circuitry traces, gold hardware, a flared architectural hem and a small gold N on the chest over a brown corset top, brown leather trousers, a gold rose pendant and black ankle boots with gold buckles, arms crossed low and legs crossed",
    pieces: ["Gate 69.3 review (embed 57.6, geometry 96.4) against Ember's own canonical photo, no named flaw, seedable", "Unexpected Peplums, architectural peplum Spring/Summer 2027, structured waists and flared jacket hems (Tasoni SS27 Runway Report; News Fashion Blog Paris Fashion Week Spring 2027 trend report; Givenchy, Balenciaga, Loewe)", "Purple shard peplum jacket with green circuitry traces, gold hardware and flared architectural hem", "Brown corset top under the jacket", "Brown leather trousers", "Small refined gold N on the chest", "Gold rose pendant", "Black ankle boots with gold buckles", "Marina boardwalk in New York City at night, moored yachts, dock lights, lit skyline", "Hourly fashion 2026-12-11 20:00 EST, premium slot, v2 take; the v1 take was superseded and not railed", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "peplum-swim-dubai",
    name: "Peplum Swim Dubai",
    img: lookPeplumSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, in front of a glass facade in Dubai at night with city lights and palm trees behind her, wearing an orange swim-style two-piece with turquoise and green panels, thin straps with gold hardware, a structured corset top opening into a flared peplum waist, a matching high-cut bottom with gold buckle hardware, a gold rose pendant and gold ankle-strap heels, hands behind her back and legs crossed, feet cropped at the bottom edge",
    pieces: ["Gate 77.1 accept (embed 69.9, geometry 94.1) against Ember's own canonical photo", "Unexpected Peplums, architectural peplum Spring/Summer 2027, corseted tops opening outward (Tasoni SS27 Runway Report; News Fashion Blog Paris Fashion Week Spring 2027 trend report; Givenchy, Balenciaga, Loewe)", "Orange swim-style two-piece corset top with turquoise and green panels, thin straps with gold hardware and a flared peplum waist", "Matching high-cut bottom with gold buckle hardware", "Gold rose pendant", "Gold ankle-strap heels", "Dubai glass facade at night, city lights, palm trees, green neon", "Hourly fashion 2026-12-11 20:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: skin reads tanned and bronzed with glossy sheen, a shift from fair canonical, feet cropped at bottom edge"],
    flaw: "skin reads tanned and bronzed with glossy sheen, a shift from fair canonical, feet cropped at bottom edge",
  },
{
    id: "peplum-lingerie-miami",
    name: "Peplum Lingerie Miami Beach",
    img: lookPeplumLingerieMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, on a Miami Beach rooftop terrace at night with string lights, palm trees and the lit skyline behind her, wearing a deep purple lace and satin lingerie set with thin straps, gold hardware and a flared peplum hem with lace overlay, and a gold rose pendant, both hands raised to her hair",
    pieces: ["Gate 88.5 accept (embed 85.2, geometry 96.4) against Ember's own canonical photo", "Unexpected Peplums, architectural peplum Spring/Summer 2027, volume around the hips from one controlled architectural fold (Tasoni SS27 Runway Report; News Fashion Blog Paris Fashion Week Spring 2027 trend report; Givenchy, Balenciaga, Loewe)", "Deep purple lace and satin lingerie set with thin straps, gold hardware and a flared peplum hem with lace overlay", "Gold rose pendant", "Miami Beach rooftop terrace at night, string lights, palm trees, lit skyline", "Hourly fashion 2026-12-11 20:00 EST, lingerie slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: small dark mark on right inner wrist reads as a possible small tattoo"],
    flaw: "small dark mark on right inner wrist reads as a possible small tattoo",
  },
{
    id: "polkadot-mimic-lantana",
    name: "Polka Dot Mimic Lantana",
    img: lookPolkadotMimicLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, on a rooftop terrace at night in Lantana with pink lantana flowers, a green neon rail and a lit city and water skyline behind her, wearing a black sleeveless square-neck fit-and-flare midi dress with ivory coin polka dots, a small gold N on the bodice, a gold rose pendant and black pointed heels, arms relaxed at her sides and legs crossed",
    pieces: ["Gate 82.0 accept (embed 76.5, geometry 95.0) against Ember's own canonical photo", "Polka dots, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher)", "Black sleeveless square-neck fit-and-flare midi dress with ivory coin polka dots", "Small refined gold N on the bodice", "Gold rose pendant", "Black pointed heels with bow and gold stud detail", "Rooftop terrace at night in Lantana, pink lantana flowers, green neon rail, lit city and water skyline", "Hourly fashion 2026-12-11 18:00 EST, mimic slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering"],
  },
{
    id: "polkadot-swim-london",
    name: "Polka Dot Swim London",
    img: lookPolkadotSwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, on a rainy London street at night with wet pavement, street lamps and teal neon behind her, wearing a black and ivory polka dot swim-style two-piece with burgundy side panels, gold trim and ring hardware, a gold rose pendant and gold ankle-strap heels, both hands behind her head and legs crossed, feet cut at the bottom edge",
    pieces: ["Gate 64.3 review (embed 51.5, geometry 94.2) against Ember's own canonical photo", "Polka dots, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher)", "Black and ivory polka dot swim-style two-piece top with burgundy side panels and gold trim", "Gold chain straps and small refined gold N hardware", "Matching high-cut bottom with gold side panels, ring hardware and small gold N", "Gold rose pendant", "Gold ankle-strap heels", "Rainy London street at night, wet pavement, street lamps, teal neon", "Hourly fashion 2026-12-11 18:00 EST, swim slot", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Railed with flaw: framing, feet cut at the bottom edge, full silhouette not held"],
    flaw: "framing, feet cut at the bottom edge, full silhouette not held",
  },
{
    id: "metallic-swim-paris",
    name: "Metallic Swim Paris",
    img: lookMetallicSwimParis,
    alt: "Ember on a marina boardwalk in Paris at night with the Eiffel Tower and dock lights behind, metallic gold, silver and pink swim-style two-piece with deep U neckline, thin straps and high-cut leg, gold trim, gold rose pendant, green rim light on her hair",
    pieces: ["Metallic gold, silver and pink swim-style two-piece top", "Deep U neckline with thin straps", "Matching high-cut leg bottom with gold trim", "Gold rose pendant", "Small refined gold N hardware on the top straps", "Marina boardwalk in Paris at night, Eiffel Tower and dock lights", "Metallic Outfits trend, winter 2026/27 into SS27 (Hackshion Metallic Outfits 2027, updated 12 days before Dec 11, corroborated by Fashion United PFW SS27 Saint Laurent gold, Dior silver, Balmain silver, and Milano Fashion World statement jewellery and metallics AW26-27), hourly fashion 2026-12-11 17:43 EST, swim two-piece, gate 85.4 accept", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, fair skin tone held as in the canonical photo, gold rose pendant, no slimming, no hip locking, no tattoo, no billboard lettering", "Small gold N hardware on the top straps is the refined branding from the compiled prompt, not billboard lettering"],
  },
{
    id: "purplehues-mimic-miami",
    name: "Purple Hues Mimic Miami",
    img: lookPurplehuesMimicMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, on the Miami Beach waterfront at golden hour, electric violet tailored blazer with a royal purple satin top and matching wide-leg trousers, hands behind head, crossed legs, gold rose pendant, small gold N branding, gold heels, sun glitter on the water",
    pieces: ["Gate 67.6 review", "Purple Hues winter 2026/27, Care and Cream 9 Key Winter 2026-2027 Fashion Trends updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France", "Electric violet tailored blazer, royal purple satin top", "Matching wide-leg trousers, small gold N branding, gold heels", "Gold rose pendant", "Miami Beach waterfront golden hour", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, full curves, fair skin tone held as in the canonical photo, gold rose pendant, no skin tone shift, no slimming, no tattoo, no billboard lettering"],
  },
{
    id: "purplehues-premium-dc",
    name: "Purple Hues Premium DC",
    img: lookPurplehuesPremiumDc,
    alt: "Ember, platinum blonde blunt bob with bangs, on a Washington DC rooftop at blue hour, purple shard wrap dress with green circuitry and gold hardware, lace-top stockings, gold rose pendant, hand at collarbone, step forward, gold heels, Capitol dome behind",
    pieces: ["Gate 87.4 accept", "Purple Hues winter 2026/27, Care and Cream 9 Key Winter 2026-2027 Fashion Trends updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France", "Purple shard wrap dress, green circuitry, gold hardware", "Lace-top stockings, gold heels", "Gold rose pendant", "Washington DC rooftop blue hour, Capitol dome", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, full curves, fair skin tone held as in the canonical photo, gold rose pendant, no skin tone shift, no slimming, no tattoo, no billboard lettering"],
  },
{
    id: "purplehues-swim-dubai",
    name: "Purple Hues Swim Dubai",
    img: lookPurplehuesSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, under a covered arcade in Dubai at night with lanterns, purple and gold swim-style two-piece, thin straps, high-cut leg, hand in hair and hand on thigh, step forward, gold rose pendant, gold heels",
    pieces: ["Gate 95.4 accept", "Purple Hues winter 2026/27, Care and Cream 9 Key Winter 2026-2027 Fashion Trends updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France", "Purple and gold swim-style two-piece, thin straps, high-cut leg", "Gold heels", "Gold rose pendant", "Dubai covered arcade night, lanterns", "Identity lock: exact same face as her canonical photo, platinum blonde blunt bob with bangs, full curves, fair skin tone held as in the canonical photo, gold rose pendant, no skin tone shift, no slimming, no tattoo, no billboard lettering", "Railed with flaw: small tattoo mark on right forearm"],
    flaw: "small tattoo mark on right forearm",
  },
{
    id: "doubledenim-mimic-lantana",
    name: "Double Denim Mimic Lantana",
    img: lookDoubledenimMimicLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a dark indigo denim button-up shirt with gold buttons and a small gold N emblem tucked into dark indigo high-waisted straight-leg jeans with a brown leather belt and gold N buckle, a light-wash denim jacket draped over her shoulders and dark navy ankle-strap heels, both hands behind her head on a stone terrace at Lantana Beach at golden hour with olive trees, pink flowers, a coastal town and the ocean behind her",
    pieces: ["Gate 81.3", "Double denim, JCPenney Best Winter-to-Spring 2027 Looks", "Dark indigo denim shirt, gold buttons, small gold N", "Dark indigo high-waisted jeans, brown belt, gold N buckle", "Light-wash denim jacket over shoulders, navy ankle-strap heels", "Lantana Beach stone terrace golden hour"],
  },
{
    id: "doubledenim-premium-dubai",
    name: "Double Denim Premium Dubai",
    img: lookDoubledenimPremiumDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a dark indigo denim jacket with purple geometric shard panels, green circuitry lines, gold hardware and a small gold N emblem over a magenta lace-trim top, dark indigo jeans with matching purple shard and green circuitry panels, a black belt with a gold buckle and purple heels with gold hardware, walking a lamplit Dubai promenade at night with palm trees, storefronts and lit towers behind her",
    pieces: ["Gate 83.6", "Double denim, JCPenney Best Winter-to-Spring 2027 Looks", "Dark indigo denim jacket, purple shard panels, green circuitry, gold N", "Magenta lace-trim top", "Dark indigo jeans, purple shard panels, green circuitry", "Dubai promenade night"],
  },
{
    id: "purple-office-ember-penthouse",
    name: "Purple Office Ember Penthouse Night",
    img: lookPurpleOfficeEmberPenthouse,
    alt: "Ember, platinum blonde blunt bob with bangs, seated at a desk in a glass penthouse office at night with a city skyline behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small gold N pendant and a gold watch, purple neon lighting",
    pieces: [
      "Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes visual check only",
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Small gold N pendant",
      "Gold watch",
      "Glass penthouse office at night, city skyline",
      "Flag for owner review: small gold N pendant is Kaedra's signature jewelry; Ember's own pendant pending owner call",
      "Railed with flaw: skin tone shift from canonical, tanned bronze body",
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "purple-office-ember-paris-boardroom",
    name: "Purple Office Ember Paris Boardroom",
    img: lookPurpleOfficeEmberParis,
    alt: "Ember, platinum blonde blunt bob with bangs, standing in a Paris boardroom at golden hour with the Eiffel Tower and Haussmann rooftops behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small gold N pendant and a gold watch",
    pieces: [
      "Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes visual check only",
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Small gold N pendant",
      "Gold watch",
      "Paris boardroom at golden hour, Eiffel Tower and Haussmann rooftops",
      "Flag for owner review: small gold N pendant is Kaedra's signature jewelry; Ember's own pendant pending owner call",
    ],
  },
{
    id: "purple-office-ember-tokyo-neon",
    name: "Purple Office Ember Tokyo Neon Office",
    img: lookPurpleOfficeEmberTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, leaning against a concrete pillar in a Tokyo neon office at night with neon signs behind her, arms crossed, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small gold N pendant and a gold watch",
    pieces: [
      "Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes visual check only",
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Small gold N pendant",
      "Gold watch",
      "Tokyo neon office at night",
      "Flag for owner review: small gold N pendant is Kaedra's signature jewelry; Ember's own pendant pending owner call",
      "Railed with flaw: skin tone shift from canonical, tanned bronze body",
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "purple-office-ember-redcarpet-entrance",
    name: "Purple Office Ember Red Carpet Entrance",
    img: lookPurpleOfficeEmberRedcarpet,
    alt: "Ember, platinum blonde blunt bob with bangs, standing on a red carpet entrance with a NouGenAI step-and-repeat backdrop and photographers behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a small gold N pendant and a gold watch",
    pieces: [
      "Purple office Ember re-render, 2026-12-11 15:37 EST, face match yes visual check only",
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Small gold N pendant",
      "Gold watch",
      "Red carpet entrance, NouGenAI step-and-repeat backdrop, photographers",
      "Flag for owner review: small gold N pendant is Kaedra's signature jewelry; Ember's own pendant pending owner call",
      "Railed with flaw: skin tone shift from canonical, tanned bronze body",
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "executive-penthouse-night",
    name: "Executive Penthouse Night",
    img: lookExecutivePenthouseNight,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, one gloved hand on her hip and the other arm relaxed at her side in a glass penthouse at night with a city skyline behind her",
    pieces: [
      "Executive circuitry re-render",
      "Black cape blazer, gold trim, green circuitry corset bustier",
      "Black leather mini skirt, gold trim, thigh slit",
      "Long black leather gloves, green circuitry, gold buckles",
      "Glass penthouse night"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "executive-paris-golden",
    name: "Executive Paris Golden Hour",
    img: lookExecutiveParisGolden,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, walking on a Paris street at golden hour with cafe tables, croissants and Haussmann buildings behind her",
    pieces: [
      "Executive circuitry re-render",
      "Black cape blazer, gold trim, green circuitry corset bustier",
      "Black leather mini skirt, gold trim, thigh slit",
      "Long black leather gloves, green circuitry, gold buckles",
      "Paris street golden hour"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "executive-tokyo-neon",
    name: "Executive Tokyo Neon",
    img: lookExecutiveTokyoNeon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, one gloved hand raised to her hair and the other arm relaxed at her side on a neon-lit Tokyo street at night with ramen signs, lanterns and vending machines behind her",
    pieces: [
      "Executive circuitry re-render",
      "Black cape blazer, gold trim, green circuitry corset bustier",
      "Black leather mini skirt, gold trim, thigh slit",
      "Long black leather gloves, green circuitry, gold buckles",
      "Tokyo neon street night"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "executive-redcarpet-staircase",
    name: "Executive Red Carpet Staircase",
    img: lookExecutiveRedcarpetStaircase,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle and a small refined gold N pendant, one gloved hand on her hip and the other resting on a brass banister on a red-carpeted grand staircase in a marble hotel lobby",
    pieces: [
      "Executive circuitry re-render",
      "Black cape blazer, gold trim, green circuitry corset bustier",
      "Black leather mini skirt, gold trim, thigh slit",
      "Long black leather gloves, green circuitry, gold buckles",
      "Red carpet grand staircase"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "executive-purple-london-rooftop",
    name: "Executive Purple London Rooftop",
    img: lookExecutivePurpleLondonRooftop,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and long purple leather gloves with green circuitry lines, both gloved hands raised to her collar on a London rooftop at dusk with Big Ben and Parliament behind her",
    pieces: [
      "Executive circuitry re-render, purple variant",
      "Deep purple shard long coat, gold trim, green circuitry bustier",
      "Purple shard mini skirt, gold trim, thigh slit",
      "Long purple leather gloves, green circuitry",
      "London rooftop dusk, Big Ben"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body, no visible N pendant",
  },
{
    id: "executive-purple-dubai-marina",
    name: "Executive Purple Dubai Marina",
    img: lookExecutivePurpleDubaiMarina,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and long purple leather gloves with green circuitry lines, a small refined gold N pendant, arms crossed on a Dubai marina promenade at night with yachts, palm trees and lit towers behind her",
    pieces: [
      "Executive circuitry re-render, purple variant",
      "Deep purple shard long coat, gold trim, green circuitry bustier",
      "Purple shard mini skirt, gold trim, thigh slit",
      "Long purple leather gloves, green circuitry",
      "Dubai marina night"
    ],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "wrapcoats-premium-nyc",
    name: "Wrap Coats Premium · New York City",
    img: lookWrapcoatsPremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple shard faceted belted wrap coat with green circuitry lines, gold hardware, a gold N emblem and a high front slit over black lace-top stockings and black ankle boots with gold buckles, both hands behind her head and legs apart on a stone plaza in New York City with bare trees, benches, brownstones and a columned building behind her",
    pieces: ["Gate 85.5", "Wrap coats and capes winter 2026/27", "Deep purple shard belted wrap coat, green circuitry, gold N", "Black lace-top stockings, black ankle boots, gold buckles", "New York City stone plaza day"],
  },
{
    id: "wrapcoats-swim-dubai",
    name: "Wrap Coats Swim · Dubai",
    img: lookWrapcoatsSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a mauve and olive swim two-piece set with teal trim, gold buckle hardware and an olive and mauve wrap cape with gold trim, gold toggle hardware and a gold N emblem draped over her shoulders, arms crossed low with hands on her thigh on lamplit stone steps in Dubai at night with a green neon line and lit towers behind her",
    pieces: ["Gate 99.6", "Wrap coats and capes winter 2026/27", "Mauve and olive swim two-piece, teal trim, gold buckles", "Olive and mauve wrap cape, gold toggles, gold N", "Dubai stone steps night"],
    flaw: "skin tone shift from canonical, tanned bronze body",
  },
{
    id: "operagloves-premium-paris",
    name: "Opera Gloves Premium · Paris",
    img: lookOperaGlovesPremiumParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple shard faceted leather catsuit with a deep zip neckline, green circuitry lines, gold strap and buckle hardware and a gold N emblem, long matching purple opera gloves with gold cuffs and purple boots with gold buckles, one hand on her hip and the other arm extended on a lamplit Paris marina dock at night with moored boats, Haussmann buildings and the Eiffel Tower behind her",
    pieces: ["Gate 67.5 review", "Opera gloves", "Deep purple shard faceted catsuit, green circuitry, gold N", "Long purple opera gloves, gold cuffs", "Paris marina dock night"],
  },
{
    id: "operagloves-swim-dc",
    name: "Opera Gloves Swim · Washington DC",
    img: lookOperaGlovesSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a mauve and olive green swim two-piece set with teal trim, gold buckle hardware and a gold N emblem, long olive and mauve opera gloves with gold buttons and gold strappy heels, hands behind her back and legs apart on wide marble steps in Washington DC with classical columns, a balustrade and a columned building behind her under a cloudy sky",
    pieces: ["Gate 68.4 review", "Opera gloves", "Mauve and olive swim two-piece, teal trim, gold N", "Long olive and mauve opera gloves, gold buttons", "Washington DC marble steps day"],
  },
{
    id: "thighhigh-mimic-london",
    name: "Thigh-High Boots Mimic London",
    img: lookThighhighMimicLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long black belted tailored coat with gold hardware and a small gold N emblem over a brown skirt and brown leather thigh-high boots with gold ankle buckles, one hand in her coat pocket on a London rooftop terrace at night with green circuitry neon, string lights, a railing, the river and the lit skyline behind her",
    pieces: ["Gate 93.9", "Thigh-high boots winter 2026/27", "Long black belted tailored coat, gold N", "Brown skirt, brown leather thigh-high boots, gold buckles", "London rooftop terrace night"],
  },
{
    id: "thighhigh-premium-lakeworth",
    name: "Thigh-High Boots Premium Lake Worth Pier",
    img: lookThighhighPremiumLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple shard faceted sleeveless bodysuit with green circuitry lines, gold zip and buckle hardware and a gold N emblem, and matching purple shard thigh-high boots with gold buckles, one knee raised and hands at her hair and collar beside glass at Lake Worth Pier in daylight with the pier, ocean and Benny's on the Beach behind her",
    pieces: ["Gate 98.6", "Thigh-high boots winter 2026/27", "Deep purple shard bodysuit, green circuitry, gold zip, gold N", "Matching purple shard thigh-high boots, gold buckles", "Lake Worth Pier day"],
    flaw: "small tattoo mark on right wrist",
  },
{
    id: "thighhigh-swim-dubai",
    name: "Thigh-High Boots Swim Dubai",
    img: lookThighhighSwimDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy leather swim two-piece set with gold trim, gold buckle hardware, teal side panels and a small gold N emblem, and burgundy leather thigh-high platform boots with gold zips and buckles, hands resting on her thighs and legs apart on a lamplit Dubai promenade at night with palm trees, green circuitry neon and lit towers behind her",
    pieces: ["Gate 83.6", "Thigh-high boots winter 2026/27", "Burgundy leather swim two-piece, gold trim, gold N", "Burgundy leather thigh-high platform boots, gold zips", "Dubai promenade night"],
  },
{
    id: "thighhigh-lingerie-dc",
    name: "Thigh-High Boots Lingerie Washington DC",
    img: lookThighhighLingerieDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple satin and lace lingerie set with green circuitry embroidery, gold hardware and a small gold N emblem, and matching purple lace and satin thigh-high boots with gold buckles, one hand on her hip and the other behind her head on a tree-lined Washington DC street in daylight with brownstones and palm trees behind her",
    pieces: ["Gate 99.0", "Thigh-high boots winter 2026/27", "Deep purple satin and lace lingerie set, green circuitry, gold N", "Purple lace and satin thigh-high boots, gold buckles", "Washington DC street day"],
  },
{
    id: "fauxfur-premium-lakeworth",
    name: "Faux Fur Premium Lake Worth Pier",
    img: lookFauxfurPremiumLakeworth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long deep purple tailored coat with a low-pile purple faux fur collar, green circuitry embroidery, gold trim and a small gold N emblem over a deep purple plunging jumpsuit with purple lace stockings and purple ankle boots with gold buckles, both hands raised to her head walking the Lake Worth Pier boardwalk in daylight with railings, palm trees and the ocean behind her",
    pieces: ["Gate 89.6", "Low-pile faux fur collars, trim and accessories winter 2026/27", "Deep purple tailored coat, low-pile faux fur collar, green circuitry, gold N", "Deep purple plunging jumpsuit, purple lace stockings", "Lake Worth Pier day"],
  },
{
    id: "fauxfur-swim-dc",
    name: "Faux Fur Swim Washington DC",
    img: lookFauxfurSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a tan, sage green and deep teal swim two-piece set with low-pile sage faux fur trim, gold chain straps, a small gold N emblem and navy strappy heels with gold N hardware, both arms extended wide in a Washington DC plaza in daylight with classical stone buildings, bare trees, a fountain and the Capitol dome behind her",
    pieces: ["Gate 66.6 review", "Low-pile faux fur collars, trim and accessories winter 2026/27", "Tan, sage and teal swim two-piece, low-pile faux fur trim", "Gold chain straps, gold N emblem", "Washington DC day"],
    flaw: "small tattoo mark on right forearm",
  },
{
    id: "fauxfur-lingerie-dubai",
    name: "Faux Fur Lingerie Dubai",
    img: lookFauxfurLingerieDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple satin and lace lingerie set with low-pile purple faux fur shoulder and hip trim, green circuitry embroidery, a small gold N emblem, garter straps, purple lace-top stockings and purple heels, hands resting on her thighs on a lamplit Dubai promenade at night with palm trees, green neon light and lit towers behind her",
    pieces: ["Gate 73.0", "Low-pile faux fur collars, trim and accessories winter 2026/27", "Deep purple satin and lace lingerie, low-pile faux fur trim", "Garter straps, purple lace-top stockings, gold N", "Dubai night"],
  },
{
    id: "twotone-mimic-miami",
    name: "Two-Tone Mimic Miami Beach",
    img: lookTwotoneMimicMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a chartreuse crew-neck knit with a bright blue contrast collar and cuffs and a gold N emblem, forest green tailored trousers and a bright blue sash belt with gold buckle hardware, both arms raised overhead beside reflective glass in Miami Beach with blue sky, palm trees and the ocean behind her",
    pieces: ["Gate 98.6", "Two-tone color winter 2026/27", "Chartreuse knit, bright blue contrast collar and cuffs, gold N", "Forest green tailored trousers, bright blue sash belt", "Miami Beach 11:01 day, Clear 65.8F, front facing 339 NNW"],
  },
{
    id: "twotone-premium-nyc",
    name: "Two-Tone Premium New York City",
    img: lookTwotonePremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a two-tone quilted tailored jumpsuit split down the middle in shard purple and deep red with green circuitry embroidery, gold hardware, a gold N emblem and purple ankle boots with gold buckles, one hand on her hip on a New York City rooftop terrace with planters and the skyline behind her",
    pieces: ["Gate 74.0", "Two-tone color winter 2026/27", "Shard purple and deep red two-tone quilted jumpsuit, green circuitry", "Gold hardware, gold N emblem, purple ankle boots", "New York City 11:01 day, Cloudy 45.3F, silhouette facing 203 SSW"],
  },
{
    id: "twotone-swim-tokyo",
    name: "Two-Tone Swim Tokyo",
    img: lookTwotoneSwimTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a navy and bright blue two-tone swim two-piece set with chartreuse trim, gold ring hardware, a gold N emblem and gold strappy heels, both hands behind her head on lamplit Tokyo stone steps at night with a green circuitry neon line, bamboo and traditional shopfronts behind her",
    pieces: ["Gate 76.2", "Two-tone color winter 2026/27", "Navy and bright blue two-tone swim two-piece, chartreuse trim", "Gold ring hardware, gold N emblem", "Tokyo 01:01 night, Cloudy 47.8F, silhouette facing 152 SSE"],
  },
{
    id: "twotone-lingerie-london",
    name: "Two-Tone Lingerie London",
    img: lookTwotoneLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep shard purple satin and lace lingerie set with chartreuse and bright blue two-tone embroidery, garter straps, purple lace stockings and gold heels, arms crossed low in a London glass atrium at blue hour with warm interior light and planters behind her",
    pieces: ["Gate 99.5", "Two-tone color winter 2026/27", "Deep shard purple lace and satin lingerie set, two-tone embroidery", "Garter straps, purple lace stockings, gold hardware", "London 16:01 blue hour, Clear 42.6F, backlit rim facing 234 SW"],
  },
{
    id: "leopardprint-swim-tokyo",
    name: "Leopard Print Swim Tokyo",
    img: lookLeopardPrintSwimTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a camel and chocolate leopard print swim two-piece set with thin straps, olive trim bands, gold buckle hardware and gold strappy heels, both hands at her straps and legs crossed under a lamplit Tokyo hotel porte-cochere at night with dark stone pillars, green circuitry neon, a gold N emblem, bonsai planters and the city skyline behind her",
    pieces: ["Gate 82.6", "Leopard print winter 2026/27", "Leopard print two-piece top", "Leopard print two-piece bottom", "Tokyo night, lamplit hotel porte-cochere"],
  },
{
    id: "bowslace-mimic-paris",
    name: "Bows Lace Mimic Paris",
    img: lookBowsLaceMimicParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a cream fuzzy buttoned cardigan with a black lace bow at the collar, black lace cuffs, gold buttons and a gold N emblem, pink satin wide-leg trousers and dark green pointed heels, hands behind her back and legs apart under a rainy Paris stone arcade with wet pavement and Haussmann buildings behind her",
    pieces: ["Gate 94.5", "Bows and delicate lace trim, grown-up coquette winter 2026/27", "Cream fuzzy cardigan, black lace bow and cuffs, gold N", "Pink satin wide-leg trousers, dark green heels", "Paris 15:04 day, Rain 47.9F, silhouette facing 213 SSW"],
  },
{
    id: "bowslace-premium-nyc",
    name: "Bows Lace Premium New York City",
    img: lookBowsLacePremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple shard faceted blazer with black delicate lace trim, gold buttons, a purple satin bow brooch and a gold N emblem over a purple satin blouse with black lace trim, olive gold satin trousers with green circuitry lines and black ankle boots with gold buckles, walking toward the camera with one hand at her hair on a New York City street with bare trees and buildings behind her",
    pieces: ["Gate 91.6", "Bows and delicate lace trim, grown-up coquette winter 2026/27", "Purple shard blazer, black lace trim, purple bow, gold N", "Olive gold satin trousers, green circuitry", "New York City 09:04 day, Cloudy 42.7F, backlit rim facing 176 S"],
  },
{
    id: "bowslace-swim-palmbeach",
    name: "Bows Lace Swim Palm Beach Island (Worth Ave)",
    img: lookBowsLaceSwimPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a gold and ivory swim two-piece set with delicate ivory lace trim, a gold satin bow at the center front, gold buckle hardware and gold N emblems, and gold strappy heels, both hands behind her head under a sunny Palm Beach Island stone arcade with shop awnings and palm trees behind her",
    pieces: ["Gate 76.0", "Bows and delicate lace trim, grown-up coquette winter 2026/27", "Gold and ivory swim two-piece, delicate lace trim, gold bow", "Gold buckles, gold N emblems", "Palm Beach Island (Worth Ave) 09:04 day, Clear 58.9F, front facing 313 NW"],
    flaw: "background shop signage WORTH AVENUE legible in frame; faint mark on right inner wrist reads as a tattoo sneaking in",
  },
{
    id: "bowslace-lingerie-dubai",
    name: "Bows Lace Lingerie Dubai",
    img: lookBowsLaceLingerieDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple satin and delicate lace lingerie set with small purple bows at the hips, garter straps, purple floral lace stockings with bow-topped lace bands, gold hardware and strappy heels, arms at her sides and legs apart under a lamplit Dubai hotel porte-cochere at night with green circuitry neon and palm trees behind her",
    pieces: ["Gate 95.5", "Bows and delicate lace trim, grown-up coquette winter 2026/27", "Deep purple satin and delicate lace lingerie set, purple bows", "Garter straps, purple floral lace stockings, gold hardware", "Dubai 18:04 night, Clear 72.4F, side facing 338 NNW"],
  },
{
    id: "intelligentlayering-mimic-miami",
    name: "Intelligent Layering Mimic Miami Beach",
    img: lookIntelligentLayeringMimicMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a chunky charcoal cable knit cardigan with cream trim layered with a black leather long coat with a gold N emblem and gold zip over a black satin lace-trim shirt, high-waist charcoal tailored trousers with gold buttons and black pointed heels with gold buckles, both arms raised overhead on a Miami Beach boardwalk with palm trees, a marina and yachts behind her",
    pieces: ["Gate 88.1", "Intelligent layering", "Charcoal cable knit and black leather coat layers, gold N", "Black satin lace-trim shirt, charcoal tailored trousers", "Miami Beach boardwalk marina"],
  },
{
    id: "intelligentlayering-premium-nyc",
    name: "Intelligent Layering NouGenAi Premium New York City",
    img: lookIntelligentLayeringPremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long purple shard coat with green circuitry lines, gold piping, gold hardware and a gold N emblem over a purple deep neckline tailored layered suit with black leather panels, a black belt with gold buckle and purple heels with gold hardware, both hands raised to her head and legs crossed on a New York City street with brownstones, trees and parked cars behind her",
    pieces: ["Gate 81.0", "Intelligent layering, NouGenAi premium", "Purple shard long coat, green circuitry, gold trim, gold N", "Purple tailored layered suit, black leather panels", "New York City street"],
  },
{
    id: "intelligentlayering-swim-london",
    name: "Intelligent Layering Swim London",
    img: lookIntelligentLayeringSwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a swim two-piece set in tan and turquoise panels with lavender lace trim, brown straps, gold buckle hardware and gold N strap emblems, and gold strappy heeled sandals, both hands in her hair and legs crossed walking on a London rooftop terrace with olive trees and the city skyline behind her",
    pieces: ["Gate 98.8", "Intelligent layering", "Swim two-piece set, tan and turquoise with lavender lace", "Brown straps, gold buckles, gold N", "London rooftop terrace"],
  },
{
    id: "cargoutility-mimic-dubai",
    name: "Cargo Utility Mimic Dubai",
    img: lookCargoUtilityMimicDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy utility jacket with dark green trim, gold hardware and a gold N emblem over a black lace-trim camisole, chocolate brown refined cargo pants with dark green cargo pockets and black heeled ankle boots, hands behind her back and legs apart on a Dubai plaza at golden hour with palm trees and the skyline behind her",
    pieces: ["Gate 80.2", "Refined cargo pants and utility jackets, rich dark palettes", "Burgundy utility jacket, dark green trim, gold N", "Chocolate brown cargo pants, green pockets", "Dubai plaza golden hour"],
  },
{
    id: "cargoutility-premium-lakeworth",
    name: "Cargo Utility Premium Lake Worth Pier",
    img: lookCargoUtilityPremiumLakeWorth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an open purple shard utility jacket with green circuitry lines, gold hardware and a gold N emblem over a black lace bra, burgundy refined cargo pants with purple shard panels, green circuitry and gold zips and buckles, and black and gold heeled boots, both hands behind her head on the Lake Worth Pier boardwalk at golden hour with water and moored boats behind her",
    pieces: ["Gate 84.0", "Refined cargo pants and utility jackets, rich dark palettes", "Purple shard utility jacket, green circuitry, gold N", "Burgundy cargo pants, shard panels, gold hardware", "Lake Worth Pier golden hour"],
  },
{
    id: "cargoutility-lingerie-paris",
    name: "Cargo Utility Lingerie Paris",
    img: lookCargoUtilityLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an open dark utility jacket with gold hardware and a gold N emblem over a purple lace bra, purple refined cargo pants with lace panels and gold hardware, and purple heeled boots, holding her jacket collar while walking a rainy covered Paris riverside walkway with boats and Haussmann buildings behind her",
    pieces: ["Gate 90.0", "Refined cargo pants and utility jackets, rich dark palettes", "Open utility jacket, gold N", "Purple lace bra, purple cargo pants", "Paris riverside rain"],
    flaw: "garment substitution, reads as lace bra under open utility jacket with cargo pants, not a lingerie set",
  },
{
    id: "skirtsuit-swim-dc",
    name: "Skirt Suits Swim Washington DC",
    img: lookSkirtSuitSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a fitted swim two-piece set in triadic terracotta, green and periwinkle color block panels with periwinkle piping, gold buckle hardware and a small gold N, arms at her sides on a Washington DC rooftop terrace at night with planters, green light and the lit city skyline behind her",
    pieces: ["Gate 98.9", "Skirt suits", "Fitted swim two-piece set, triadic color block", "Gold trim and buckle hardware, gold N", "Washington DC rooftop terrace night"],
  },
{
    id: "skirtsuit-lingerie-tokyo",
    name: "Skirt Suits Lingerie Tokyo",
    img: lookSkirtSuitLingerieTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep shard purple satin blazer and pencil skirt with lace panels, green circuitry embroidery, a gold front zip and gold N over a deep purple lace bra, sheer black stockings and purple heels, hands in her blazer pockets on a Tokyo marina boardwalk at night with yachts and harbor lights behind her",
    pieces: ["Gate 83.8", "Skirt suits", "Deep shard purple lace and satin", "Blazer and pencil skirt with a lace bra", "Tokyo marina boardwalk night"],
    flaw: "garment substitution, reads as a blazer and pencil skirt with a lace bra, not a lingerie set",
  },
{
    id: "stripedknits-mimic-lakeworth",
    name: "Striped Knits Mimic Lake Worth Pier",
    img: lookStripedKnitsMimicLakeWorth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a bold striped knit sweater in brown and blue stripes with burgundy and cream accents, gold buttons and a small gold N, wide-leg denim and gold designer heels, both hands behind her head on lamplit stone steps at Lake Worth Pier at night with the pier, water and green circuitry light behind her",
    pieces: ["Gate 89.1", "Striped knits and matching sets winter 2026/27", "Brown and blue striped knit sweater, burgundy and cream accents", "Wide-leg denim, gold heels", "Lake Worth Pier 05:02 night, Clear 56.5F, Small Craft Advisory"],
  },
{
    id: "stripedknits-premium-tokyo",
    name: "Striped Knits Premium Tokyo",
    img: lookStripedKnitsPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a bold striped knit sweater and matching knit skirt set in purple shards with magenta diagonal stripes, green circuitry accents, gold trim and gold hardware, gold heels, both hands at her hair on a wet Tokyo street at night with glass towers and green circuitry light behind her",
    pieces: ["Gate 82.7", "Striped knits and matching sets winter 2026/27", "Purple shard striped knit set, green circuitry accent", "Gold trim and hardware", "Tokyo 19:02 night, Cloudy 51.3F"],
  },
{
    id: "stripedknits-swim-dc",
    name: "Striped Knits Swim Washington DC",
    img: lookStripedKnitsSwimDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a swim-style two-piece with a bold striped knit motif, thin straps, a high-cut leg, brown and blue stripe color block with burgundy bands, gold trim and gold N hardware, gold strappy heels, arms crossed in a rainy Washington DC street at night with lamplit stone buildings and wet reflections behind her",
    pieces: ["Gate 74.5", "Striped knits and matching sets winter 2026/27", "Striped knit motif swim two-piece, thin straps, high-cut leg", "Brown and blue stripe color block, gold trim", "Washington DC 05:02 night, Cloudy 40F"],
  },
{
    id: "stripedknits-lingerie-london",
    name: "Striped Knits Lingerie London",
    img: lookStripedKnitsLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a plain editorial lace and satin lingerie set in deep shard purple with a bold stripe motif in the lace embroidery, garter straps, purple lace-top stockings and gold hardware with gold N heels, leaning on a stone balustrade on a London rooftop terrace in the day with the cloudy skyline behind her",
    pieces: ["Gate 78.2", "Striped knits and matching sets winter 2026/27", "Deep shard purple lace and satin lingerie set, stripe motif embroidery", "Lace-top stockings, gold hardware", "London 10:02 day, Cloudy 42.9F"],
  },
{
    id: "marabou-premium-nyc",
    name: "Marabou Premium NYC",
    img: lookMarabouPremiumNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a fitted purple shard tailored jacket with green circuitry lines, gold trim and gold buttons, a pale pink marabou plume collar and marabou cuffs, over a black lace set, black lace-top stockings and gold heels, hands at her hips on a New York City rooftop terrace at night with lanterns and the lit skyline behind her",
    pieces: ["Gate 86.2", "Marabou trim and plume winter 2026/27", "Purple shard jacket, marabou collar and cuffs", "Green circuitry, gold trim", "New York City night"],
  },
{
    id: "marabou-lingerie-paris",
    name: "Marabou Lingerie Paris",
    img: lookMarabouLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin and lace lingerie set with green circuitry embroidery, gold N hardware and pale pink marabou plume trim at the underbust and leg openings, black lace-top stockings and purple heels, both hands raised to her head beside reflective glass in Paris in the day with Haussmann buildings behind her",
    pieces: ["Gate 62.3", "Marabou trim and plume winter 2026/27", "Purple lace set, marabou plume trim", "Green circuitry, gold N", "Paris day"],
    flaw: "small dark markings on both inner wrists reading as tattoos",
  },
{
    id: "shearling-premium-paris",
    name: "Shearling Premium Paris",
    img: lookShearlingPremiumParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long purple quilted shard shearling coat with a cream shearling collar, cuffs and hem, red lapel lining, green circuitry lines, gold hardware, a small refined gold N on the lapel and a brown belt with a gold buckle over black leggings and purple ankle boots with gold buckles, walking toward the camera on a covered Paris riverside boardwalk in golden rain with boats and Haussmann buildings behind her",
    pieces: ["Gate 77.9", "Soft shearling winter 2026/27", "Purple quilted shard shearling coat", "Cream shearling collar and cuffs, gold N", "Paris 09:04 golden rain"],
  },
{
    id: "shearling-swim-nyc",
    name: "Shearling Swim NYC",
    img: lookShearlingSwimNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a mauve and cream shearling-trim swim two-piece with a gold N emblem and gold chain hardware under an open long brown shearling coat with cream shearling lining, gold strappy heels, descending lamplit stone steps in New York City at night with green neon light beside her",
    pieces: ["Gate 81.8", "Soft shearling winter 2026/27", "Mauve and cream shearling-trim two-piece", "Open shearling coat, gold hardware", "New York City 03:04 night"],
  },
{
    id: "shearling-lingerie-miami",
    name: "Shearling Lingerie Miami Beach",
    img: lookShearlingLingerieMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple lace lingerie set with green embroidery and garter straps with cream shearling thigh bands under a belted tan shearling-trim coat with a cream shearling collar and a small gold N on the lapel, purple heels with gold N hardware, both arms raised overhead in a lamplit Miami Beach arched colonnade at night with green circuitry light on the columns",
    pieces: ["Gate 98.8", "Soft shearling winter 2026/27", "Purple lace lingerie set", "Shearling-trim coat, gold N", "Miami Beach 03:04 night"],
  },
{
    id: "fringe-mimic-miami",
    name: "Fringe Mimic Miami Beach",
    img: lookFringeMimicMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long cognac and chocolate brown suede fringe coat with black fringe trim, gold buttons, gold hardware and a gold N emblem worn open over a black lace lingerie set with black lace-top stockings and black heels with gold hardware, one hand raised in a wave on a wet Miami Beach street at night with palm trees, neon and lamplit art deco buildings behind her",
    pieces: ["Gate 66.6", "Fringe winter 2026/27", "Long cognac fringe coat worn open", "Black lace set, lace-top stockings", "Miami Beach night"],
    flaw: "coat worn open over a lingerie set not in the prompt",
  },
{
    id: "fringe-premium-dc",
    name: "Fringe Premium Washington DC",
    img: lookFringePremiumDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple shard fringed jacket with faceted purple shard panels, green circuitry lines, gold trim, a gold N emblem and purple and gold fringe at the shoulders, sleeves and hem, one hand in her hair and one arm across her waist under a lamplit Washington DC stone arcade at night",
    pieces: ["Gate 93.1", "Fringe winter 2026/27", "Purple shard fringe jacket", "Green circuitry, gold trim, gold N", "Washington DC night"],
  },
{
    id: "fringe-two-piece-tokyo",
    name: "Fringe Two-Piece Tokyo",
    img: lookFringeTwoPieceTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a gold and periwinkle blue swim-style two-piece with beaded gold fringe trim, gold ring hardware, a gold N clasp and a high-cut leg with gold fringe ankle heels, arms behind her back and one knee bent beside reflective glass in Tokyo in the day with the skyline behind her",
    pieces: ["Gate 96.9", "Fringe winter 2026/27", "Gold and blue fringe two-piece", "Beaded fringe, gold N clasp", "Tokyo day"],
  },
{
    id: "fringe-lingerie-london",
    name: "Fringe Lingerie London",
    img: lookFringeLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep shard purple satin and lace lingerie set with gold beaded fringe trim, green circuitry embroidery, gold hardware and gold N emblems, purple lace stockings with garter straps and gold heels, arms extended to her sides on wide lamplit London stone steps at night",
    pieces: ["Gate 81.4", "Fringe winter 2026/27", "Deep shard purple lace set", "Gold beaded fringe, lace stockings", "London night"],
  },
{
    id: "tailored-leather-premium-dc",
    name: "Tailored Leather Premium DC",
    img: lookTailoredLeatherPremiumDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a tailored purple shard leather jacket with green circuitry lines, gold zips and a gold N emblem over a matching leather bralette, fitted purple leather trousers with shard hip panels and black thigh-high boots with gold N buckles, both hands raised to her hair on a Washington DC rooftop at night with the Washington Monument and Capitol dome behind her",
    pieces: ["Gate 99.5", "Tailored leather", "Purple shard leather jacket and trousers", "Green circuitry, gold N", "Washington DC rooftop night"],
  },
{
    id: "tailored-leather-lingerie-paris",
    name: "Tailored Leather Lingerie Paris",
    img: lookTailoredLeatherLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black and purple tailored leather lingerie set with lace trim, green circuitry embroidery, gold hardware and a gold N emblem, black lace-top stockings and black heels with gold hardware, both hands behind her head on a wet Paris marina boardwalk at night with moored boats and lamplit Haussmann buildings behind her",
    pieces: ["Gate 85.8", "Tailored leather", "Black and purple leather lace set", "Lace-top stockings, gold hardware", "Paris marina night"],
  },
{
    id: "trains-bustles-premium-tokyo",
    name: "Trains and Bustles Premium Tokyo",
    img: lookTrainsBustlesPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple velvet tailored jacket with gold trim, a gold N emblem and green circuitry embroidery over a bustled purple gown with black lace panels and a sweeping purple shard train, purple heels with gold buckles, one hand at her collar and one leg forward through the slit on a sunlit Tokyo waterfront boardwalk",
    pieces: ["Gate 87.4", "Trains and bustles", "Purple bustled gown, shard train", "Green circuitry, gold N", "Tokyo waterfront day"],
  },
{
    id: "trains-bustles-lingerie-dc",
    name: "Trains and Bustles Lingerie Washington DC",
    img: lookTrainsBustlesLingerieDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin and ivory lace lingerie set with gold N emblems, a bustled purple overskirt with ivory lace trim and a floor train, sheer black lace-top stockings and gold heels, walking through a lamplit Washington DC stone arcade at night with the Capitol dome behind her",
    pieces: ["Gate 92.9", "Trains and bustles", "Purple satin and ivory lace set", "Bustled train, lace-top stockings", "Washington DC night"],
  },
{
    id: "high-slit-mimic-london",
    name: "High Slit Mimic London",
    img: lookHighSlitMimicLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black long-sleeve high-slit gown with white side panels, gold buckle belt and hardware, a gold N emblem and burgundy velvet slit lining with black heels, both hands behind her head and one leg crossed through the slit on a London rooftop terrace at night with the skyline behind her",
    pieces: ["Gate 72.8", "High slit dresses and skirts", "Black and white high-slit gown", "Gold buckles, gold N", "London rooftop night"],
  },
{
    id: "high-slit-premium-tokyo",
    name: "High Slit Premium Tokyo",
    img: lookHighSlitPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple shard faceted sleeveless gown with a deep plunge, green circuitry lines, gold buckle belt and hardware, a gold N emblem, a high slit and a train with gold strappy heels, hands at her hips in a sunlit Tokyo plaza",
    pieces: ["Gate 91.7", "High slit dresses and skirts", "Purple shard high-slit gown", "Green circuitry, gold N", "Tokyo plaza day"],
  },
{
    id: "high-slit-two-piece-dc",
    name: "High Slit Two-Piece Washington DC",
    img: lookHighSlitTwoPieceDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a gold ribbed swim-style two-piece with blue, black and lilac trim, gold N hardware and a high-cut leg with black sheer ankle heels, one arm behind her head on a rainy covered marina pier at night in Washington DC",
    pieces: ["Gate 90.9", "High slit dresses and skirts", "Gold swim two-piece, blue trim", "Gold N hardware", "Washington DC night rain"],
    flaw: "small mark on right inner forearm, tattoo not cleared",
  },
{
    id: "sheer-layering-lingerie-nyc",
    name: "Sheer Layering Lingerie NYC",
    img: lookSheerLayeringLingerieNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep shard purple satin and ivory lace lingerie set with sheer mesh side panels, gold hardware, purple lace stockings with ivory lace tops and burgundy heels, walking toward the camera on a lamplit New York City waterfront promenade at night with the skyline behind her",
    pieces: ["Gate 82.5", "Sheer layering", "Deep shard purple and ivory lace set", "Lace-top stockings, gold hardware", "New York City night"],
  },
{
    id: "electric-blue-premium-lantana",
    name: "Electric Blue Premium Lantana",
    img: lookElectricBluePremiumLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple shard tailored blazer and wide-leg trousers with green circuitry lines, gold trim and a gold N emblem over a chocolate brown turtleneck with black heeled boots, one arm raised behind her head on a wet Lantana Beach promenade at night with the ocean and street lamps behind her",
    pieces: ["Gate 97.4", "Electric blue", "Purple shard blazer and wide-leg trousers", "Green circuitry, gold trim", "Lantana Beach night"],
  },
{
    id: "electric-blue-swim-nyc",
    name: "Electric Blue Swim NYC",
    img: lookElectricBlueSwimNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an electric blue and chocolate brown color-block swim two-piece with a deep U neckline, thin straps, high-cut leg, gold trim and a gold N emblem with strappy heels, arms behind her back and legs crossed under a gilded hotel porte-cochere in New York City at night",
    pieces: ["Gate 93.2", "Electric blue", "Blue and chocolate swim two-piece", "Deep U, gold trim", "New York City night"],
  },
{
    id: "electric-blue-lingerie-paris",
    name: "Electric Blue Lingerie Paris",
    img: lookElectricBlueLingerieParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an electric blue satin lace two-piece set with black lace trim, purple shard motifs, green circuitry accents, gold trim and a gold N emblem with black lace-top stockings and heels, both hands at her shoulders on a Paris rooftop at night with the Eiffel Tower in the distance",
    pieces: ["Gate 86.8", "Electric blue", "Blue satin and black lace set", "Purple shards, green circuitry", "Paris night"],
  },
{
    id: "xxl-coat-mimic-lantana",
    name: "XXL Coat Mimic Lantana",
    img: lookXxlCoatMimicLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a cream oversized XXL coat with a black and white houndstooth faux fur collar, gold toggle closures and a gold N emblem over a black turtleneck and black trousers with black heels, one hand on her hip on a covered marina pier at dusk in the rain with green neon light",
    pieces: ["Gate 86.6", "XXL coat", "Cream coat, houndstooth fur collar", "Gold toggles, gold N", "Lantana marina dusk"],
  },
{
    id: "xxl-coat-premium-tokyo",
    name: "XXL Coat Premium Tokyo",
    img: lookXxlCoatPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple faceted geometric XXL coat with green circuitry lines, gold trim and a gold N emblem over a black turtleneck and black trousers with lace hems and black heels, one arm behind her head on a Tokyo rooftop terrace with the skyline behind her",
    pieces: ["Gate 87.8", "XXL coat", "Purple faceted premium coat", "Green circuitry, gold N", "Tokyo rooftop"],
  },
{
    id: "xxl-coat-two-piece-dc",
    name: "XXL Coat Swim DC",
    img: lookXxlCoatTwoPieceDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an open brown oversized XXL coat with gold piping and a gold N emblem over a blue and brown swim two-piece with gold trim and gold heels, both hands raised to her hair outside a glass building in Washington DC at night",
    pieces: ["Gate 89.1", "XXL coat", "Brown coat over swim two-piece", "Gold piping, gold N", "Washington DC night"],
  },
{
    id: "xxl-coat-lingerie-london",
    name: "XXL Coat Lingerie London",
    img: lookXxlCoatLingerieLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an open purple oversized XXL coat with embroidered lapels, gold trim and a gold N emblem over a black and blue lace two-piece set with lace-top stockings and black heels, hands at her collar on a rainy London street at dusk",
    pieces: ["Gate 93.0", "XXL coat", "Purple coat over lace set", "Lace-top stockings, gold N", "London rain dusk"],
  },
{
    id: "satin-taffeta-premium-dc",
    name: "Satin Taffeta Premium DC",
    img: lookSatinTaffetaPremiumDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin taffeta structured mini dress with magenta circuitry panels, gold piping, a front zip, gold strap hardware and a gold N belt buckle, arms crossed in a glass penthouse lounge at blue hour with green neon light and a city skyline behind her, cropped at the knees",
    pieces: ["Gate 64.0", "Satin taffeta", "Purple structured mini dress", "Circuitry panels, gold N belt", "Washington DC blue hour"],
    flaw: "landscape crop, legs cut",
  },
{
    id: "satin-taffeta-swim-london",
    name: "Satin Taffeta Swim London",
    img: lookSatinTaffetaSwimLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a gold satin swim-style two-piece with a small gold N emblem and gold strappy heels with N hardware, standing wide-legged with hands resting on her thighs on a lamplit London riverside promenade at night",
    pieces: ["Gate 83.2", "Satin taffeta", "Gold swim two-piece", "Gold N emblem, strappy heels", "London night"],
  },
{
    id: "satin-taffeta-lingerie-lantana",
    name: "Satin Taffeta Lingerie Lantana",
    img: lookSatinTaffetaLingerieLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple satin lace two-piece set with green embroidery, a small gold N emblem and black strappy heels, both hands raised to her head on a stone oceanfront terrace at golden hour with purple flowers and the sea behind her",
    pieces: ["Gate 95.7", "Satin taffeta", "Deep purple lace satin set", "Green embroidery, gold N", "Lantana Beach golden"],
  },
{
    id: "brocade-mimic",
    name: "Brocade Mimic",
    img: lookBrocadeMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple and gold floral brocade jacquard mini dress with a mandarin collar, gold buttons, peplum waist, gold N emblem and black heels with gold N hardware, both arms raised beside a glass waterfront pier walkway at sunset",
    pieces: ["Gate 91.9", "Brocade jacquard", "Purple gold floral brocade dress", "Peplum waist, gold N", "Waterfront pier sunset"],
    flaw: "tiny tattoo-like mark on raised right wrist",
  },
{
    id: "brocade-premium",
    name: "Brocade Premium",
    img: lookBrocadePremium,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple and black geometric brocade jacquard mini dress with green circuitry trim, gold piping, gold buttons, gold N emblem and black heels, hands behind her back on a rainy riverside quay at night with green neon light",
    pieces: ["Gate 93.7", "Brocade jacquard", "Purple geometric brocade dress", "Green circuitry trim, gold N", "Rainy quay night"],
    flaw: "mild cooler paler skin shift, hips a touch narrower than canonical",
  },
{
    id: "brocade-swim",
    name: "Brocade Swim",
    img: lookBrocadeSwim,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a blue and gold floral brocade jacquard swim two-piece with gold strap hardware and gold strappy heels, both hands raised to her head on a rooftop terrace with a city skyline and water towers behind her at golden hour",
    pieces: ["Gate 73.6", "Brocade jacquard", "Blue gold brocade swim two-piece", "Gold strap hardware", "Rooftop golden hour"],
    flaw: "tiny tattoo-like mark on left wrist",
  },
{
    id: "brocade-lingerie",
    name: "Brocade Lingerie",
    img: lookBrocadeLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a dark purple brocade jacquard lace two-piece set with green embroidery and gold hardware, sheer black stockings with gold lace bands and black heels, hands behind her head on a lantern-lit cherry blossom street at dusk",
    pieces: ["Gate 85.7", "Brocade jacquard", "Purple brocade lace two-piece", "Green embroidery, gold hardware", "Cherry blossom street dusk"],
    flaw: "small tattoo-like mark on right upper arm",
  },
{
    id: "crop-top-premium-paris",
    name: "Crop Top Premium Paris",
    img: lookCropTopPremiumParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple geometric crop top with green circuitry trim and a gold N emblem, high-waisted olive green trousers with gold hardware and black heels, hands raised to her head under a rainy Paris arcade at night",
    pieces: ["Gate 99.2", "Crop top", "Purple circuitry crop top", "Olive trousers, gold N", "Paris night rain"],
    flaw: "skin tone shift lighter than canonical",
  },
{
    id: "crop-top-swim-palm-beach",
    name: "Crop Top Swim Palm Beach",
    img: lookCropTopSwimPalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy ribbed crop top swim two-piece with gold strap hardware and a gold N emblem and gold strappy heels, walking on a Palm Beach terrace with palm trees and waterfront skyline behind her",
    pieces: ["Gate 82.1", "Crop top", "Burgundy ribbed swim two-piece", "Gold hardware, gold N", "Palm Beach day"],
    flaw: "skin warmer than fair canonical, mild face drift",
  },
{
    id: "crop-top-lingerie-dubai",
    name: "Crop Top Lingerie Dubai",
    img: lookCropTopLingerieDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin lace-trim crop top with a gold N emblem, olive satin shorts with purple lace embroidery and lace hems, sheer black stockings and gold strappy heels, hands behind her head on a Dubai marina dock at night",
    pieces: ["Gate 90.7", "Crop top", "Purple satin lace crop top", "Olive satin shorts, gold N", "Dubai marina night"],
    flaw: "bottom substituted to satin shorts, skin tone shift, small inner arm tattoo-like mark",
  },
{
    id: "velvet-rerender-dress",
    name: "Velvet Rerender Dress",
    img: lookVelvetRerenderDress,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a deep purple draped sculpted velvet strapless gown with a floor-length train, arms raised overhead, against a plain light studio backdrop",
    pieces: ["Visual gate PASS", "Velvet rerender", "Purple draped velvet gown", "Arms overhead", "Studio backdrop"],
  },
{
    id: "velvet-rerender-premium",
    name: "Velvet Rerender Premium",
    img: lookVelvetRerenderPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple and emerald green draped velvet gown with gold buckle hardware and black heels, one arm extended to the side, against a plain light studio backdrop",
    pieces: ["Visual gate PASS", "Velvet rerender", "Purple emerald velvet gown", "Gold buckle hardware", "Black heels"],
  },
{
    id: "velvet-rerender-swim",
    name: "Velvet Rerender Swim",
    img: lookVelvetRerenderSwim,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple and emerald velvet motif swim-style two-piece with gold embroidery, one hand on her hip, against a plain light studio backdrop",
    pieces: ["Visual gate flaw", "Velvet rerender", "Purple emerald velvet two-piece", "Gold embroidery", "Studio backdrop"],
    flaw: "skin bronzed tanned vs fair canonical",
  },
{
    id: "velvet-rerender-lace-satin",
    name: "Velvet Rerender Lace Satin",
    img: lookVelvetRerenderLaceSatin,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin and emerald velvet lace two-piece set with gold leaf embroidery and purple lace stockings, hands clasped in front, against a plain light studio backdrop",
    pieces: ["Visual gate PASS", "Velvet rerender", "Purple satin emerald velvet set", "Gold leaf embroidery", "Purple lace stockings"],
  },
{
    id: "velvet-mimic",
    name: "Velvet Mimic",
    img: lookVelvetMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy draped sculpted velvet gown with gold embroidery and NouGenAI lettering and black patent heels, standing in a rainy Parisian covered arcade at dusk",
    pieces: ["Gate 73.8", "Velvet draped sculpted", "Burgundy velvet gown", "Gold embroidery, NouGenAI", "Black patent heels"],
    flaw: "skin tanned darker than fair canonical",
  },
{
    id: "velvet-premium",
    name: "Velvet Premium",
    img: lookVelvetPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple long-sleeve draped velvet wrap gown with magenta embroidery, green circuitry and NouGenAI lettering and gold heels, waving on a beach boardwalk with palm trees",
    pieces: ["Gate 74.4", "Velvet draped sculpted", "Purple velvet wrap gown", "Green circuitry, NouGenAI", "Gold heels, shelf pass"],
    flaw: "small wrist tattoo-like mark",
  },
{
    id: "velvet-two-piece",
    name: "Velvet Two-Piece",
    img: lookVelvetTwoPiece,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a plum velvet two-piece outfit with black lace trim, gold hardware and NouGenAI lettering and black lace stockings, on stone steps against a night city skyline",
    pieces: ["Gate 99.2", "Velvet draped sculpted", "Plum velvet two-piece", "Black lace trim, NouGenAI", "Black lace stockings"],
    flaw: "skin tanned darker, caption text overlay",
  },
{
    id: "velvet-lingerie",
    name: "Velvet Lingerie",
    img: lookVelvetLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black and purple velvet lace lingerie set with gold N emblems and black stockings with purple velvet lace bands, on a tree-lined city street",
    pieces: ["Gate 71.2", "Velvet draped sculpted", "Black purple velvet lingerie set", "Gold N emblems", "Black stockings, shelf pass"],
    flaw: "skin tanned darker than fair canonical",
  },
{
    id: "tuxedo-mimic",
    name: "Tuxedo Mimic",
    img: lookTuxedoMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black tuxedo suit with satin lapels and gold piping, white dress shirt, black bow tie, gold N emblem, black trousers with satin stripe, black lace stockings and black patent heels, waving in a rainy covered shopping arcade at night",
    pieces: ["Gate 72.5", "Tuxedo dressing", "Black tuxedo suit", "Bow tie, gold N", "Black patent heels"],
  },
{
    id: "tuxedo-two-piece",
    name: "Tuxedo Two-Piece",
    img: lookTuxedoTwoPiece,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black, white and gold tuxedo style swim two-piece outfit with bow detail and gold N emblem, black lace stockings and black strappy heels, one hand behind her head in a lantern-lit stone arcade at dusk",
    pieces: ["Gate 73.0", "Tuxedo dressing", "Black white gold two-piece", "Bow detail, gold N", "Black lace stockings"],
    flaw: "skin tone bronzed shift from fair canonical",
  },
{
    id: "thigh-high-mimic",
    name: "Thigh-High Boots Mimic",
    img: lookThighHighMimic,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a brown double-breasted blazer mini dress with gold piping and gold buttons and black leather thigh-high boots with gold buckles, waving on stone steps on a palm-lined shopping promenade",
    pieces: ["Gate 67.8 review", "Thigh-high boots", "Brown blazer mini dress", "Gold buttons", "Black thigh-high boots"],
    flaw: "gate review face drift risk",
  },
{
    id: "thigh-high-premium",
    name: "Thigh-High Boots Premium",
    img: lookThighHighPremium,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin mini dress with green circuit embroidery, gold trim and NouGenAI lettering and purple leather thigh-high boots with gold zips, standing in a glass tower plaza at night with green accent light",
    pieces: ["Gate 88.2", "Thigh-high boots", "Purple satin mini dress", "Green circuitry, gold trim", "Purple thigh-high boots"],
  },
{
    id: "thigh-high-lingerie",
    name: "Thigh-High Boots Lingerie",
    img: lookThighHighLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a dark purple lace lingerie set with green circuit embroidery and gold hardware and black leather thigh-high boots with gold zips, arms crossed in a rainy lantern-lit stone arcade at night",
    pieces: ["Gate 76.6", "Thigh-high boots", "Dark purple lace lingerie set", "Green circuitry, gold hardware", "Black thigh-high boots"],
  },
{
    id: "cable-knit-mimic-miami",
    name: "Cable Knit Mimic Miami",
    img: lookCableKnitMimicMiami,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a brown and burgundy sculptural cable knit midi dress with cream trim, strong shoulders, a small gold N emblem and dark heels, standing on a Miami Beach balcony with glass railing, palm trees and the bay behind her",
    pieces: ["Miami Beach day", "Gate 91.8", "Sculptural cable knit", "Brown and burgundy midi dress", "Cream trim, gold N"],
  },
{
    id: "cable-knit-premium-dubai",
    name: "Cable Knit Premium Dubai",
    img: lookCableKnitPremiumDubai,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple sculptural cable knit midi dress with green circuit embroidery, gold N emblem, gold buckle detail, black lace hem and purple heels, standing in a lantern-lit arched Dubai arcade at night",
    pieces: ["Dubai night", "Gate 99.5", "Sculptural cable knit", "Purple cable knit midi dress", "Green circuitry, gold N"],
  },
{
    id: "cable-knit-two-piece-london",
    name: "Cable Knit Two-Piece London",
    img: lookCableKnitTwoPieceLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy and teal cable knit swim-style two-piece outfit with gold trim and gold N detail and gold strappy heels, standing in a rainy glass-roofed London arcade with wet reflective stone",
    pieces: ["London blue drizzle", "Gate 90.4", "Sculptural cable knit", "Burgundy and teal two-piece", "Gold trim, gold N"],
  },
{
    id: "plaid-mimic-nyc",
    name: "NYC Plaid Mimic",
    img: lookPlaidMimicNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a navy and red plaid tartan double-breasted belted midi coat dress with gold buttons and black stiletto heels, standing arms crossed on brownstone steps in New York City",
    pieces: ["New York City", "Gate 75.9", "Plaid tartan checks", "Navy and red plaid coat dress", "Gold buttons"],
    flaw: "slimming waist cinched hips narrow, caption text bottom",
  },
{
    id: "plaid-premium-lake-worth",
    name: "Lake Worth Plaid Premium",
    img: lookPlaidPremiumLakeWorth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple plaid tartan double-breasted suit with green circuit embroidery and gold N emblem over a black top and black heels, one arm raised on a covered Lake Worth pier over the water",
    pieces: ["Lake Worth Pier", "Gate 89.4", "Plaid tartan checks", "Purple plaid suit", "Green circuitry, gold N"],
    flaw: "tiny tattoo-like wrist mark",
  },
{
    id: "plaid-two-piece-tokyo",
    name: "Tokyo Plaid Two-Piece",
    img: lookPlaidTwoPieceTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a red plaid tartan swim-style two-piece with gold trim, standing in a rainy covered Tokyo arcade at night with lanterns and wet stone",
    pieces: ["Tokyo night rain", "Gate 99.0", "Plaid tartan checks", "Red plaid two-piece", "Gold trim"],
    flaw: "cropped mid thigh hips exaggerated background signage",
  },
{
    id: "spotlight-skirt-mimic-tokyo",
    name: "Spotlight Skirt Mimic Tokyo",
    img: lookSpotlightSkirtMimicTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black camisole top with a gold N emblem and an ivory layered sweeping statement skirt with burgundy swath panels and gold embroidered trim, standing on a lantern-lit wooden veranda in Tokyo at night in drizzle",
    pieces: ["Tokyo 23:00 night drizzle", "Gate 80.9", "Spotlight Skirts", "Ivory layered statement skirt", "Burgundy swath panels"],
    flaw: "skin warmer tanned vs canonical, faint tattoo-like foot mark",
  },
{
    id: "spotlight-skirt-premium-london",
    name: "Spotlight Skirt Premium London",
    img: lookSpotlightSkirtPremiumLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin top with a gold N emblem and a purple layered statement skirt with green circuitry embroidery and gold chain detail over black lace stockings, standing under a glass-roofed London colonnade in drizzle",
    pieces: ["London 14:00 drizzle", "Gate 95.8", "Spotlight Skirts", "Purple layered statement skirt", "Green circuitry, gold N"],
    flaw: "skin tanned darker vs canonical, small wrist tattoo-like mark",
  },
{
    id: "spotlight-skirt-two-piece-palm-beach",
    name: "Spotlight Skirt Two-Piece Palm Beach",
    img: lookSpotlightSkirtTwoPiecePalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy swim-style two-piece with gold trim and a burgundy layered sheer swath skirt, standing on a sunny cobblestone Palm Beach street with stone storefronts and palm trees behind her",
    pieces: ["Palm Beach 09:00 clear", "Gate 55.1 review", "Spotlight Skirts", "Burgundy two-piece", "Layered sheer swath"],
    flaw: "face drift review, skin tanned vs canonical, cropped below knees",
  },
{
    id: "spotlight-skirt-lingerie-dc",
    name: "Spotlight Skirt Lingerie DC",
    img: lookSpotlightSkirtLingerieDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black lace and satin lingerie set with a purple layered swath skirt with green circuitry embroidery and black lace stockings, waving on a Washington DC street with the Capitol dome behind her",
    pieces: ["Washington DC 09:00 cloudy", "Gate 60.8 review", "Spotlight Skirts", "Black lace lingerie set", "Purple layered swath"],
    flaw: "face drift review, skin tanned vs canonical, small NouGenAI wordmark on band, cropped below knees",
  },
{
    id: "faux-fur-mimic-lake-worth",
    name: "Faux Fur Mimic Lake Worth",
    img: lookFauxFurMimicLakeWorth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a belted brown statement faux fur coat over a cream ribbed dress with gold trim, waving on Lake Worth Pier with water, boats and palm trees behind her",
    pieces: ["Lake Worth Pier", "Gate 64.7 review", "Statement faux fur", "Brown faux fur coat", "Cream dress, gold trim"],
    flaw: "face drift review",
  },
{
    id: "faux-fur-premium-tokyo",
    name: "Faux Fur Premium Tokyo",
    img: lookFauxFurPremiumTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple faux fur cropped jacket with green circuit embroidery and a gold N emblem over a black satin mini dress and black lace stockings, standing on a rainy Tokyo street at night with lanterns and neon signs",
    pieces: ["Tokyo night", "Gate 63.4 review", "Statement faux fur", "Purple faux fur jacket", "Black satin mini dress", "Lace stockings"],
    flaw: "face drift review, skin tone tanned darker than canonical",
  },
{
    id: "faux-fur-two-piece-dc",
    name: "Faux Fur Two-Piece DC",
    img: lookFauxFurTwoPieceDc,
    alt: "Ember, platinum blonde blunt bob with bangs, in side profile wearing a burgundy swim-style two-piece with faux fur trim and gold trim, both arms raised to her hair, standing on a wet Washington DC street with the Capitol dome behind her",
    pieces: ["Washington DC", "Gate 98.7", "Statement faux fur", "Burgundy two-piece, faux fur trim", "Gold trim"],
    flaw: "skin tone tanned darker than canonical, side profile",
  },
{
    id: "two-tone-two-piece",
    name: "Two-Tone Two-Piece",
    img: lookTwoToneTwoPiece,
    alt: "Ember, platinum blonde blunt bob with bangs, in side profile wearing a royal blue and metallic gold two-tone color-blocked two-piece with gold trim, one arm raised overhead, standing in a rainy covered arcade at night with hanging lanterns and wet reflective stone",
    pieces: ["Gate 52.2 review", "Two-tone color blocking", "Blue and gold two-piece", "Rainy covered arcade"],
    flaw: "side profile gate review, skin tone tanned darker than canonical",
  },
{
    id: "balloon-mimic-tokyo",
    name: "Balloon Trousers Mimic Tokyo",
    img: lookBalloonMimicTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black lace bustier top, cream balloon trousers with a gold N waistband and gold heels, standing on a rainy covered waterfront promenade in Tokyo at night with lanterns and city lights",
    pieces: ["Tokyo night", "Gate 90.3", "Balloon trousers winter 2026/27", "Black lace bustier top", "Cream balloon trousers", "Gold heels"],
    flaw: "skin paler than canonical",
  },
{
    id: "balloon-premium-paris",
    name: "Balloon Trousers Premium Paris",
    img: lookBalloonPremiumParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a black lace top, purple satin balloon trousers with geometric embroidery and gold N detail, and black strappy heels, standing on a rainy Paris riverfront colonnade",
    pieces: ["Paris rain", "Gate 92.6", "Balloon trousers winter 2026/27", "Purple balloon trousers", "Black lace top", "Black strappy heels"],
  },
{
    id: "balloon-two-piece-palm-beach",
    name: "Balloon Two-Piece Palm Beach",
    img: lookBalloonTwoPiecePalmBeach,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an antique gold satin two-piece with ruffled balloon hip panels and gold heels, walking an arched palm-lined Palm Beach walkway at night under string lights",
    pieces: ["Palm Beach night", "Gate 99.5", "Balloon trousers winter 2026/27", "Antique gold two-piece", "Ruffled balloon hip panels", "Gold heels"],
  },
{
    id: "balloon-lingerie-dc",
    name: "Balloon Lingerie DC",
    img: lookBalloonLingerieDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple satin lingerie set with lace trim and sheer black lace stockings, standing in a lantern-lit columned arcade in DC at night in the rain",
    pieces: ["DC night", "Gate 97.7", "Balloon trousers winter 2026/27", "Purple satin lingerie set", "Lace trim", "Lace stockings"],
    flaw: "balloon doodle marking on thigh, tattoo-like",
  },
{
    id: "funnel-neck-mimic-paris",
    name: "Funnel-Neck Mimic Paris",
    img: lookFunnelNeckMimicParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a brown double-breasted funnel-neck coat with burgundy trim over a burgundy mini dress, sheer black tights and black heels, standing in Paris day rain before a covered market arcade",
    pieces: ["Paris day rain", "Gate 96.6", "Brown funnel-neck coat", "Burgundy mini dress", "Sheer black tights"],
    flaw: "skin paler than canonical",
  },
{
    id: "funnel-neck-premium-lake-worth",
    name: "Funnel-Neck Premium Lake Worth",
    img: lookFunnelNeckPremiumLakeWorth,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a long purple funnel-neck coat with gold N emblem over a burgundy satin dress with green trim, black lace stockings and black ankle boots, standing on Lake Worth Pier at night",
    pieces: ["Lake Worth Pier night", "Gate 90.4", "Purple funnel-neck coat", "Burgundy satin dress", "Lace stockings"],
    flaw: "skin paler than canonical",
  },
{
    id: "funnel-neck-two-piece-nyc",
    name: "Funnel-Neck Two-Piece NYC",
    img: lookFunnelNeckTwoPieceNyc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy funnel-neck cropped jacket with gold trim over a matching burgundy two-piece and black lace stockings, one hand raised, against a dark NYC night backdrop",
    pieces: ["NYC night", "Gate 96.4", "Burgundy funnel-neck cropped jacket", "Matching two-piece", "Lace stockings"],
  },
{
    id: "funnel-neck-lingerie-tokyo",
    name: "Funnel-Neck Lingerie Tokyo",
    img: lookFunnelNeckLingerieTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a purple lingerie set with gold N detail, a black lace funnel collar shrug, black lace stockings and black heels, standing in profile on a rainy neon Tokyo street at night",
    pieces: ["Tokyo night rain", "Gate 96.6", "Purple lingerie set", "Black lace funnel collar shrug", "Lace stockings", "Weak funnel collar note"],
  },
{
    id: "pistachio-silk-paris",
    name: "Pistachio Silk Paris",
    img: lookPistachioSilkParis,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a pistachio green silk lingerie set with lace trim and gold heels, standing on a rainy stone balcony in Paris with Haussmann rooftops behind her",
    pieces: ["Paris", "Gate 97.6", "Pistachio silk lingerie set", "Lace trim", "Gold heels"],
    flaw: "skin bronzed not fair, deep V not longline, hip asymmetric",
  },
{
    id: "emerald-leavers-lace-dc",
    name: "Emerald Leavers Lace DC",
    img: lookEmeraldLeaversLaceDc,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing an emerald green Leavers lace lingerie set, standing on a lamplit cobblestone plaza in DC at night with columned stone buildings behind her",
    pieces: ["DC", "Gate 64.4 review", "Emerald Leavers lace lingerie set", "Gold hardware"],
    flaw: "weak face, bronzed skin, deep V, feet cropped",
  },
{
    id: "midnight-sheer-panel-lantana",
    name: "Midnight Sheer Panel Lantana",
    img: lookMidnightSheerPanelLantana,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a midnight blue satin lingerie set with sheer lace panels and black lace stockings, walking a lantern-lit palm-lined hotel courtyard in Lantana at night",
    pieces: ["Lantana", "Gate 72.3", "Midnight sheer panel lingerie set", "Lace stockings"],
    flaw: "cropped below knees, bronzed, deep V, stockings added",
  },
{
    id: "burgundy-soft-corset-tokyo",
    name: "Burgundy Soft Corset Tokyo",
    img: lookBurgundySoftCorsetTokyo,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a burgundy satin soft corset lingerie set with lace trim and black lace stockings, standing in a rainy glasshouse above the Tokyo skyline at night",
    pieces: ["Tokyo", "Gate 98.6", "Burgundy soft corset lingerie set", "Lace stockings"],
    flaw: "feet cropped, small arm tattoos, stockings added, plunge",
  },
{
    id: "crimson-black-mixed-london",
    name: "Crimson Black Mixed London",
    img: lookCrimsonBlackMixedLondon,
    alt: "Ember, platinum blonde blunt bob with bangs, wearing a crimson lace lingerie top and a black lingerie bottom, standing on a stone hotel balcony in London at dusk with the skyline behind her",
    pieces: ["London", "Gate 66.2 review", "Crimson lace top", "Black bottom"],
    flaw: "cropped below knees, bronzed, deep V, arm mark",
  },
{
    id: "boa-hancock-cosplay",
    name: "Boa Hancock Cosplay",
    img: lookBoaHancockCosplay,
    alt: "Ember in Boa Hancock cosplay, platinum blonde blunt bob with bangs, wearing a red and purple satin qipao-style gown with snake embroidery, a high slit and gold snake earrings, standing on marble temple steps between snake-carved columns",
    pieces: ["Gate 95.3", "Red and purple satin gown", "Snake embroidery", "Gold snake earrings", "Snake temple"],
    flaw: "skin lighter than canonical, curves softer",
  },
{
    id: "yor-forger-cosplay",
    name: "Yor Forger Cosplay",
    img: lookYorForgerCosplay,
    alt: "Ember in Yor Forger cosplay, platinum blonde blunt bob with bangs and a red rose hair ornament, wearing a black dress with red lining, puff sleeves and black stockings, walking through an elegant living room",
    pieces: ["Gate 83.9", "Black dress, red lining", "Red rose hair ornament", "Black stockings"],
    flaw: "skin paler, curves slimmer",
  },
{
    id: "makima-cosplay",
    name: "Makima Cosplay",
    img: lookMakimaCosplay,
    alt: "Ember in Makima cosplay, platinum blonde blunt bob with bangs, wearing a white button-down shirt, black tie, black trousers and a long black trench coat over her shoulders, walking down a tree-lined city sidewalk",
    pieces: ["Gate 84.9", "White shirt and black tie", "Black trousers", "Long black trench coat"],
    flaw: "skin paler, face softer",
  },
{
    id: "nami-cosplay",
    name: "Nami Cosplay",
    img: lookNamiCosplay,
    alt: "Ember in Nami cosplay, platinum blonde blunt bob with bangs, wearing a green and white striped bikini top, blue jeans with a brown belt and gold bracelets, standing barefoot on a sunny marina dock with sailboats behind her",
    pieces: ["Gate 94.8", "Green striped bikini top", "Blue jeans, brown belt", "Marina dock"],
    flaw: "jeans mid-low, face narrower",
  },
{
    id: "tsunade-cosplay",
    name: "Tsunade Cosplay",
    img: lookTsunadeCosplay,
    alt: "Ember in Tsunade cosplay, platinum blonde bob with a center part and a small purple diamond mark on her forehead, wearing a grey wrap top with a dark sash, navy trousers and a long green haori coat with a red circle, standing in a Japanese garden before a torii gate",
    pieces: ["Gate 99.1", "Grey wrap top, dark sash", "Green haori coat", "Torii gate garden"],
    flaw: "bangs lost, center part, red circle front",
  },
{
    id: "antique-lace-mimic",
    name: "Antique Lace Mimic",
    img: lookAntiqueLaceMimic,
    alt: "Ember, platinum blonde blunt bob with bangs under an ivory lace headscarf, wearing an ivory antique lace mini dress with gold buttons and belt and gold heels, standing at a lantern-lit stone hotel entrance in DC at night",
    pieces: ["DC", "Gate 92.7", "Ivory antique lace mini dress", "Lace headscarf", "Gold heels"],
    flaw: "pointed V neckline",
  },
{
    id: "antique-lace-premium",
    name: "Antique Lace Premium",
    img: lookAntiqueLacePremium,
    alt: "Ember, platinum blonde blunt bob with bangs under a purple lace headscarf, wearing a purple antique lace mini dress with green circuit embroidery and black heels, standing before a palm-lined hotel porte-cochere in Palm Beach at night",
    pieces: ["Palm Beach", "Gate 99.3", "Purple antique lace mini dress", "Lace headscarf", "Black heels"],
    flaw: "sweetheart neckline",
  },
{
    id: "antique-lace-two-piece",
    name: "Antique Lace Two-Piece",
    img: lookAntiqueLaceTwoPiece,
    alt: "Ember, platinum blonde bob with bangs under a purple lace headscarf, wearing a purple antique lace two-piece and lace stockings, standing in a rainy glasshouse above the Tokyo skyline at night",
    pieces: ["Tokyo", "Gate 98.7", "Purple antique lace two-piece", "Lace stockings", "Rainy glasshouse"],
    flaw: "plunge V, feet cropped",
  },
{
    id: "antique-lace-lingerie",
    name: "Antique Lace Lingerie",
    img: lookAntiqueLaceLingerie,
    alt: "Ember, platinum blonde blunt bob with bangs under a purple lace headscarf, wearing a purple antique lace two-piece with green circuit embroidery and lace stockings, walking a wet London street",
    pieces: ["London", "Gate 97.6", "Purple antique lace two-piece", "Lace stockings", "Wet London street"],
    flaw: "plunge V, crop",
  },
{
    id: "garden-doors-branded",
    name: "Garden Doors Branded",
    img: lookGardenDoorsBranded,
    alt: "Ember, platinum blonde blunt bob with bangs, standing between carved garden doors with gold N emblems and a gold and neon green NouGenAI sign overhead, pink and red roses framing the doors, wearing a black lace two-piece and black lace stockings, both hands raised to her temples",
    pieces: ["Canonical identity reference", "Black lace two-piece", "Lace stockings", "Gold N doors", "NouGenAI sign"],
  },
{
    id: "garden-doors-clean",
    name: "Garden Doors Clean",
    img: lookGardenDoorsClean,
    alt: "Ember, platinum blonde blunt bob with bangs, standing between weathered carved garden doors framed by pink and red roses, wearing a black lace two-piece and black lace stockings, both hands raised to her temples",
    pieces: ["Black lace two-piece", "Lace stockings", "Carved garden doors", "Roses"],
  },
];

const COLORWAYS = [
  { id: "signature", label: "Signature black lace" },
  { id: "emerald", label: "Emerald" },
  { id: "crimson", label: "Crimson" },
  { id: "ivory", label: "Ivory" },
  { id: "sapphire", label: "Sapphire" },
] as const;

const BOTTOMS = [
  { id: "keep", label: "As worn" },
  { id: "bikini", label: "Bikini bottom" },
  { id: "sheer-shorts", label: "Sheer shorts" },
  { id: "leather-skirt", label: "Chain leather skirt" },
  { id: "news-skirt", label: "Slit mini skirt" },
] as const;

const LAYERS = [
  { id: "keep", label: "As worn" },
  { id: "none", label: "No layer" },
  { id: "blazer", label: "Cropped blazer" },
  { id: "blazer-tie", label: "Blazer + tie choker" },
  { id: "star-cape", label: "Star cape" },
] as const;

const HOSIERY = [
  { id: "keep", label: "As worn" },
  { id: "none", label: "Bare legs" },
  { id: "thigh-highs", label: "Lace stockings" },
  { id: "sheer-tights", label: "Sheer tights" },
] as const;

const ACCESSORIES = [
  { id: "n-pendant", label: "Gold N pendant" },
  { id: "bracelets", label: "Bracelets + watch" },
  { id: "arm-bands", label: "Arm bands" },
  { id: "hoops", label: "Gold hoops" },
  { id: "belly-jewel", label: "Belly jewel" },
] as const;

const SETTINGS = [
  { id: "keep", label: "As worn" },
  { id: "poolside", label: "Night poolside" },
  { id: "penthouse", label: "Penthouse" },
  { id: "dressing-room", label: "This dressing room" },
  { id: "white-studio", label: "White studio" },
] as const;

const HAIR = [
  { id: "blunt-bob", label: "Platinum blunt bob" },
  { id: "wavy-bob", label: "Wavy bob" },
  { id: "slicked-bob", label: "Slicked bob" },
  { id: "long-waves", label: "Long platinum waves" },
] as const;

const POSES = [
  { id: "keep", label: "As worn" },
  { id: "front", label: "Facing camera" },
  { id: "over-shoulder", label: "Over shoulder" },
  { id: "seated-ledge", label: "Seated" },
  { id: "leaning", label: "Leaning" },
] as const;

type Colorway = (typeof COLORWAYS)[number]["id"];
type Bottom = (typeof BOTTOMS)[number]["id"];
type Layer = (typeof LAYERS)[number]["id"];
type Hosiery = (typeof HOSIERY)[number]["id"];
type Accessory = (typeof ACCESSORIES)[number]["id"];
type Setting = (typeof SETTINGS)[number]["id"];
type Hair = (typeof HAIR)[number]["id"];
type Pose = (typeof POSES)[number]["id"];

const LABELS: Record<string, string> = Object.fromEntries(
  [...COLORWAYS, ...BOTTOMS, ...LAYERS, ...HOSIERY, ...ACCESSORIES, ...SETTINGS, ...HAIR, ...POSES].map(
    (o) => [o.id, o.label],
  ),
);

const ROOM_LABELS = ROOM_CONFIG.labels;

function specSummary(spec: string): string[] {
  try {
    const parsed = JSON.parse(spec) as Record<string, unknown>;
    const out: string[] = [];
    for (const key of ["colorway", "bottom", "layer", "hosiery", "setting", "hair", "pose"]) {
      const value = parsed[key];
      if (typeof value === "string" && value !== "keep" && LABELS[value]) {
        out.push(LABELS[value]);
      }
    }
    if (typeof parsed.twist === "string" && parsed.twist) out.push(`“${parsed.twist}”`);
    return out;
  } catch {
    return [];
  }
}

function pick<T>(items: readonly T[]): T {
  const item = items[Math.floor(Math.random() * items.length)];
  if (item === undefined) throw new Error("Cannot pick from an empty list");
  return item;
}

function ChipGroup<T extends string>(props: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold tracking-[0.14em] text-[var(--dim)] uppercase">
        {props.label}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {props.options.map((option) => {
          const active = option.id === props.value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              aria-label={`${props.label}: ${option.label}`}
              onClick={() => props.onChange(option.id)}
              className={
                active
                  ? "rounded-full bg-[var(--emerald)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                  : "rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type Verdict = "approved" | "disapproved";
type RailFilter = "all" | "approved" | "disapproved" | "unreviewed" | "seedable" | "flaw";

/**
 * Owner verdict buttons for one look. One tap sets the verdict, tapping
 * the same thumb again clears it back to unreviewed, tapping the other
 * thumb switches it. Approval is separate from seedable and flaw state.
 */
function ApprovalButtons(props: {
  lookName: string;
  verdict: Verdict | undefined;
  disabled: boolean;
  size: "card" | "detail" | "fast";
  onVerdict: (verdict: Verdict) => void;
}) {
  const { lookName, verdict, disabled, size, onVerdict } = props;
  const base =
    size === "fast"
      ? "flex flex-1 items-center justify-center gap-2.5 rounded-2xl px-4 py-4 text-lg font-bold disabled:opacity-60"
      : size === "detail"
        ? "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-60"
        : "flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-bold disabled:opacity-60";
  const iconSize = size === "fast" ? 26 : size === "detail" ? 18 : 15;
  const approvedClass =
    verdict === "approved"
      ? "bg-[var(--emerald)] text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]";
  const disapprovedClass =
    verdict === "disapproved"
      ? "bg-red-500 text-white ring-2 ring-red-300"
      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]";
  return (
    <div className={size === "card" ? "flex gap-1.5" : "flex items-center justify-center gap-2.5"}>
      <button
        type="button"
        aria-pressed={verdict === "approved"}
        aria-label={`${ROOM_LABELS.approve} ${lookName}`}
        title={
          verdict === "approved"
            ? `${ROOM_LABELS.approved}. Tap again to clear back to unreviewed.`
            : "Approve this look"
        }
        disabled={disabled}
        onClick={() => onVerdict("approved")}
        className={`${base} ${approvedClass}`}
      >
        <ThumbsUp size={iconSize} aria-hidden />
        {size !== "card" && ROOM_LABELS.approve}
      </button>
      <button
        type="button"
        aria-pressed={verdict === "disapproved"}
        aria-label={`${ROOM_LABELS.disapprove} ${lookName}`}
        title={
          verdict === "disapproved"
            ? `${ROOM_LABELS.disapproved}. Tap again to clear back to unreviewed.`
            : "Disapprove this look"
        }
        disabled={disabled}
        onClick={() => onVerdict("disapproved")}
        className={`${base} ${disapprovedClass}`}
      >
        <ThumbsDown size={iconSize} aria-hidden />
        {size !== "card" && ROOM_LABELS.disapprove}
      </button>
    </div>
  );
}


type InspectTarget =
  | { kind: "look"; id: BaseId; fromFastReview: boolean }
  | { kind: "variation"; id: number; fromFastReview: boolean };

/**
 * Fullscreen inspect view. Fit shows the whole photo, then pinch, double
 * tap, drag, wheel, or the zoom buttons take it closer. At fit, a sideways
 * swipe steps through looks and a downward swipe closes. Verdict thumbs
 * live in the footer so the owner never has to leave the photo to judge it.
 */
function InspectLightbox(props: {
  title: string;
  subtitle: string | null;
  src: string;
  alt: string;
  flaw: string | undefined;
  verdict: Verdict | undefined;
  verdictLookName: string;
  approvalsDisabled: boolean;
  approvalError: string | null;
  onVerdict: (verdict: Verdict) => void;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [animate, setAnimate] = useState(false);
  const transformRef = useRef(transform);
  transformRef.current = transform;
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    pinchDistance: number;
    pinchScale: number;
    wasPinch: boolean;
  } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const fitScale =
    naturalSize && stageSize.width > 0 && stageSize.height > 0
      ? Math.min(stageSize.width / naturalSize.width, stageSize.height / naturalSize.height)
      : 1;
  const displayWidth = naturalSize ? naturalSize.width * fitScale : 0;
  const displayHeight = naturalSize ? naturalSize.height * fitScale : 0;
  const actualSizeScale = fitScale > 0 ? 1 / fitScale : 1;
  const maxScale = Math.min(12, Math.max(6, actualSizeScale));
  const actualPercent = Math.round(fitScale * transform.scale * 100);
  const zoomed = transform.scale > 1.01;

  function clampTransform(next: { scale: number; x: number; y: number }) {
    const scale = Math.min(maxScale, Math.max(1, next.scale));
    const maxX = Math.max(0, (displayWidth * scale - stageSize.width) / 2);
    const maxY = Math.max(0, (displayHeight * scale - stageSize.height) / 2);
    return {
      scale,
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  }

  function applyTransform(next: { scale: number; x: number; y: number }, withAnimation: boolean) {
    setAnimate(withAnimation);
    setTransform(clampTransform(next));
  }

  function zoomAt(clientX: number, clientY: number, nextScale: number, withAnimation: boolean) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pointX = clientX - rect.left - rect.width / 2;
    const pointY = clientY - rect.top - rect.height / 2;
    const current = transformRef.current;
    const scale = Math.min(maxScale, Math.max(1, nextScale));
    const contentX = (pointX - current.x) / current.scale;
    const contentY = (pointY - current.y) / current.scale;
    applyTransform(
      { scale, x: pointX - contentX * scale, y: pointY - contentY * scale },
      withAnimation,
    );
  }

  function zoomFromCenter(nextScale: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, nextScale, true);
  }

  function resetToFit() {
    applyTransform({ scale: 1, x: 0, y: 0 }, true);
  }

  // Measure the stage so fit, 100 percent, and pan limits stay exact when
  // the phone rotates or the window resizes.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      const rect = stage.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Keep the pan inside the photo after a resize.
  useEffect(() => {
    setTransform((current) => clampTransform(current));
    // clampTransform reads the latest measured sizes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageSize.width, stageSize.height, naturalSize]);

  // Lock page scroll behind the lightbox and start focus on Close.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Wheel zoom needs a non-passive listener so the page behind never moves.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0016);
      zoomAt(event.clientX, event.clientY, transformRef.current.scale * factor, false);
    }
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
    // zoomAt reads refs and the latest measured sizes through this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitScale, displayWidth, displayHeight, stageSize.width, stageSize.height, maxScale]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        props.onClose();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        props.onNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        props.onPrevious();
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomFromCenter(transformRef.current.scale * 1.4);
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomFromCenter(transformRef.current.scale / 1.4);
      } else if (event.key === "0") {
        event.preventDefault();
        resetToFit();
      } else if (event.key === "1") {
        event.preventDefault();
        zoomFromCenter(actualSizeScale);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // Handlers read refs plus the current size math.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.onClose, props.onNext, props.onPrevious, fitScale, actualSizeScale, maxScale, displayWidth, displayHeight, stageSize.width, stageSize.height]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setAnimate(false);
    if (pointersRef.current.size === 2) {
      const [first, second] = [...pointersRef.current.values()];
      if (first && second) {
        gestureRef.current = {
          startX: (first.x + second.x) / 2,
          startY: (first.y + second.y) / 2,
          startTime: Date.now(),
          lastX: (first.x + second.x) / 2,
          lastY: (first.y + second.y) / 2,
          moved: true,
          pinchDistance: Math.hypot(second.x - first.x, second.y - first.y),
          pinchScale: transformRef.current.scale,
          wasPinch: true,
        };
      }
      lastTapRef.current = null;
      return;
    }
    gestureRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      startTime: Date.now(),
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
      pinchDistance: 0,
      pinchScale: transformRef.current.scale,
      wasPinch: false,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const gesture = gestureRef.current;
    if (!gesture) return;

    if (pointersRef.current.size >= 2) {
      const [first, second] = [...pointersRef.current.values()];
      if (!first || !second || gesture.pinchDistance <= 0) return;
      const distance = Math.hypot(second.x - first.x, second.y - first.y);
      const midpointX = (first.x + second.x) / 2;
      const midpointY = (first.y + second.y) / 2;
      zoomAt(
        midpointX,
        midpointY,
        gesture.pinchScale * (distance / gesture.pinchDistance),
        false,
      );
      gesture.lastX = midpointX;
      gesture.lastY = midpointY;
      gesture.moved = true;
      return;
    }

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) gesture.moved = true;
    if (!gesture.moved) return;

    if (transformRef.current.scale > 1.01) {
      const current = transformRef.current;
      applyTransform(
        {
          scale: current.scale,
          x: current.x + event.clientX - gesture.lastX,
          y: current.y + event.clientY - gesture.lastY,
        },
        false,
      );
    } else {
      // At fit the photo follows the finger a little, so the swipe that
      // steps to the next look or closes reads as one motion.
      setTransform({ scale: 1, x: dx * 0.55, y: dy * 0.55 });
    }
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    pointersRef.current.delete(event.pointerId);

    if (pointersRef.current.size === 1 && gesture?.wasPinch) {
      const remaining = [...pointersRef.current.values()][0];
      if (remaining) {
        gestureRef.current = {
          startX: remaining.x,
          startY: remaining.y,
          startTime: Date.now(),
          lastX: remaining.x,
          lastY: remaining.y,
          moved: true,
          pinchDistance: 0,
          pinchScale: transformRef.current.scale,
          wasPinch: true,
        };
      }
      return;
    }
    if (pointersRef.current.size > 0) return;
    gestureRef.current = null;
    if (!gesture || gesture.wasPinch) return;

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    const elapsedMs = Date.now() - gesture.startTime;

    if (transformRef.current.scale <= 1.01 && gesture.moved) {
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) props.onNext();
        else props.onPrevious();
        return;
      }
      if (dy > 84 && dy > Math.abs(dx) * 1.15) {
        props.onClose();
        return;
      }
      resetToFit();
      return;
    }

    const isTap = !gesture.moved && elapsedMs < 350 && Math.abs(dx) < 12 && Math.abs(dy) < 12;
    if (!isTap) return;
    const now = Date.now();
    const lastTap = lastTapRef.current;
    if (
      lastTap &&
      now - lastTap.time < 320 &&
      Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 44
    ) {
      lastTapRef.current = null;
      if (transformRef.current.scale > 1.01) resetToFit();
      else zoomAt(event.clientX, event.clientY, Math.min(maxScale, 2.6), true);
    } else {
      lastTapRef.current = { time: now, x: event.clientX, y: event.clientY };
    }
  }

  function onPointerCancel(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      if (transformRef.current.scale <= 1.01) resetToFit();
    }
  }

  const verdictBadge =
    props.verdict === "approved"
      ? ROOM_LABELS.approved
      : props.verdict === "disapproved"
        ? ROOM_LABELS.disapproved
        : ROOM_LABELS.unreviewed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${props.title}`}
      className="fixed inset-0 z-[70] flex flex-col bg-[var(--obsidian)] text-[var(--text)]"
    >
      <div className="mx-auto flex w-full max-w-6xl items-start gap-3 px-4 pt-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-display truncate text-2xl tracking-wide text-[var(--neon)]">
            {props.title}
          </h2>
          {props.subtitle && <p className="truncate text-sm text-[var(--dim)]">{props.subtitle}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold">
            <span
              className={
                props.verdict === "approved"
                  ? "rounded-full bg-[var(--emerald)] px-2.5 py-1 text-[var(--obsidian)]"
                  : props.verdict === "disapproved"
                    ? "rounded-full bg-red-500 px-2.5 py-1 text-white"
                    : "rounded-full border border-[var(--border)] px-2.5 py-1 text-[var(--dim)]"
              }
            >
              {verdictBadge}
            </span>
            {props.flaw ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--gold)] bg-[var(--gold)]/10 px-2.5 py-1 text-[var(--gold)]">
                <Flag size={11} aria-hidden /> {ROOM_LABELS.flaw}: {props.flaw}
              </span>
            ) : (
              <span className="rounded-full border border-[var(--emerald)] px-2.5 py-1 text-[var(--neon)]">
                {ROOM_LABELS.seedable}
              </span>
            )}
            <span className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[var(--dim)]">
              {zoomed ? `${actualPercent}%` : "Fit"}
            </span>
          </div>
        </div>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close inspect view"
          title="Close (Esc)"
          onClick={props.onClose}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
        >
          <X size={20} aria-hidden />
        </button>
      </div>

      <div
        ref={stageRef}
        role="img"
        aria-label={`${props.alt}. Pinch, double tap, or use the zoom buttons to inspect. Drag to pan when zoomed.`}
        className="relative mt-3 min-h-0 flex-1 touch-none overflow-hidden select-none"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <img
          src={props.src}
          alt=""
          draggable={false}
          onLoad={(event) =>
            setNaturalSize({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
          className="pointer-events-none absolute top-1/2 left-1/2 max-h-full max-w-full object-contain"
          style={
            naturalSize
              ? {
                  width: displayWidth,
                  height: displayHeight,
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                  transition: animate ? "transform 220ms ease" : "none",
                }
              : undefined
          }
        />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pt-3 pb-safe">
        <p className="text-center text-xs text-[var(--dim)]">
          Pinch or double tap to zoom. Drag to pan. At fit, swipe sideways for
          the next look or down to close.
        </p>
        {props.approvalError && (
          <p role="alert" className="mt-1 text-center text-sm text-[var(--gold)]">
            {props.approvalError}
          </p>
        )}
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous look"
            title="Previous look (left arrow)"
            onClick={props.onPrevious}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
          <div className="min-w-0 flex-1">
            <ApprovalButtons
              lookName={props.verdictLookName}
              verdict={props.verdict}
              disabled={props.approvalsDisabled}
              size="detail"
              onVerdict={props.onVerdict}
            />
          </div>
          <button
            type="button"
            aria-label="Next look"
            title="Next look (right arrow)"
            onClick={props.onNext}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          >
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 pb-3">
          <button
            type="button"
            aria-label="Zoom out"
            title="Zoom out (-)"
            disabled={!zoomed}
            onClick={() => zoomFromCenter(transform.scale / 1.4)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] disabled:opacity-45"
          >
            <ZoomOut size={17} aria-hidden />
          </button>
          <span className="min-w-16 text-center text-sm font-bold text-[var(--gold)]" aria-live="polite">
            {zoomed ? `${actualPercent}%` : "Fit"}
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            title="Zoom in (+)"
            disabled={transform.scale >= maxScale - 0.01}
            onClick={() => zoomFromCenter(transform.scale * 1.4)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] disabled:opacity-45"
          >
            <ZoomIn size={17} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Fit whole photo"
            title="Fit whole photo (0)"
            onClick={resetToFit}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold"
          >
            Fit
          </button>
          <button
            type="button"
            aria-label="Zoom to 100 percent"
            title="Actual pixels (1)"
            onClick={() => zoomFromCenter(actualSizeScale)}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold"
          >
            100%
          </button>
          <button
            type="button"
            aria-label="Reset zoom"
            title="Reset zoom and pan"
            onClick={resetToFit}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold"
          >
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const mirrorRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number } | null>(null);

  // Latest look first: the mirror opens on the newest railed look.
  const [baseId, setBaseId] = useState<BaseId>(
    () => LOOKS[0]?.id ?? "garden-doors-branded",
  );
  const [colorway, setColorway] = useState<Colorway>("signature");
  const [bottom, setBottom] = useState<Bottom>("keep");
  const [layer, setLayer] = useState<Layer>("keep");
  const [hosiery, setHosiery] = useState<Hosiery>("keep");
  const [accessories, setAccessories] = useState<Accessory[]>(["n-pendant", "bracelets"]);
  const [setting, setSetting] = useState<Setting>("keep");
  const [hair, setHair] = useState<Hair>("blunt-bob");
  const [pose, setPose] = useState<Pose>("keep");
  const [twist, setTwist] = useState("");
  const [mirrorVariationId, setMirrorVariationId] = useState<number | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [flagging, setFlagging] = useState(false);
  const [flawText, setFlawText] = useState("");
  const [flawError, setFlawError] = useState<string | null>(null);
  const [railFilter, setRailFilter] = useState<RailFilter>("all");
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [fastReviewOpen, setFastReviewOpen] = useState(false);
  const [fastLookId, setFastLookId] = useState<BaseId | null>(null);
  const [inspectTarget, setInspectTarget] = useState<InspectTarget | null>(null);

  const variationsQuery = useQuery({
    queryKey: ["variations"],
    queryFn: () => api.listVariations({ limit: 100 }),
  });
  const variations = useMemo(
    () => variationsQuery.data?.variations ?? [],
    [variationsQuery.data],
  );
  const flagsQuery = useQuery({
    queryKey: ["look-flags"],
    queryFn: () => api.listLookFlags({}),
  });
  const flags = useMemo(() => flagsQuery.data?.flags ?? [], [flagsQuery.data]);
  const flawByBase = useMemo(() => {
    const merged = new Map<string, string>();
    for (const look of LOOKS) {
      if (look.flaw) merged.set(look.id, look.flaw);
    }
    for (const flag of flags) {
      if (!merged.has(flag.baseId)) merged.set(flag.baseId, flag.flaw);
    }
    return merged;
  }, [flags]);
  const baseFlaw = flawByBase.get(baseId);
  const seedableCount = LOOKS.filter((look) => !flawByBase.has(look.id)).length;
  const flawCount = LOOKS.length - seedableCount;

  const approvalsQuery = useQuery({
    queryKey: ["look-approvals"],
    queryFn: () => api.listApprovals({}),
  });
  const verdictByBase = useMemo(() => {
    const map = new Map<string, Verdict>();
    for (const approval of approvalsQuery.data?.approvals ?? []) {
      map.set(approval.baseId, approval.verdict);
    }
    return map;
  }, [approvalsQuery.data]);
  // Approval counts cover rail looks only. Seedable and flaw counts above
  // stay independent: approving a flawed look never makes it seedable.
  const approvedCount = LOOKS.filter(
    (look) => verdictByBase.get(look.id) === "approved",
  ).length;
  const disapprovedCount = LOOKS.filter(
    (look) => verdictByBase.get(look.id) === "disapproved",
  ).length;
  const unreviewedCount = LOOKS.length - approvedCount - disapprovedCount;
  const filteredLooks = useMemo(
    () =>
      LOOKS.filter((look) => {
        if (railFilter === "all") return true;
        if (railFilter === "approved") return verdictByBase.get(look.id) === "approved";
        if (railFilter === "disapproved")
          return verdictByBase.get(look.id) === "disapproved";
        if (railFilter === "unreviewed") return !verdictByBase.has(look.id);
        if (railFilter === "seedable") return !flawByBase.has(look.id);
        return flawByBase.has(look.id);
      }),
    [railFilter, verdictByBase, flawByBase],
  );
  const fastLook = fastLookId
    ? (LOOKS.find((look) => look.id === fastLookId) ?? null)
    : null;

  const mirrorVariation =
    mirrorVariationId != null
      ? variations.find((v) => v.id === mirrorVariationId) ?? null
      : null;
  const baseLook = LOOKS.find((l) => l.id === baseId) ?? LOOKS[0]!;
  const shownVariations = favoritesOnly
    ? variations.filter((v) => v.favorite)
    : variations;

  const render = useMutation({
    mutationFn: () =>
      api.renderVariation({
        baseId,
        colorway,
        bottom,
        layer,
        hosiery,
        accessories,
        setting,
        hair,
        pose,
        twist: twist.trim(),
      }),
    onSuccess: (result) => {
      if (result.ok) {
        setRenderError(null);
        setMirrorVariationId(result.variation.id);
        void queryClient.invalidateQueries({ queryKey: ["variations"] });
        mirrorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setRenderError(result.error);
      }
    },
    onError: (error) => {
      setRenderError(error instanceof Error ? error.message : "The render failed. Try again.");
    },
  });

  useEffect(() => {
    if (!render.isPending) {
      setElapsed(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [render.isPending]);

  const favorite = useMutation({
    mutationFn: (args: { id: number; favorite: boolean }) => api.toggleFavorite(args),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["variations"] }),
    onError: (error) => {
      setRenderError(error instanceof Error ? error.message : "Could not update the favorite.");
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.deleteVariation({ id }),
    onSuccess: (_result, id) => {
      setConfirmDeleteId(null);
      if (mirrorVariationId === id) setMirrorVariationId(null);
      void queryClient.invalidateQueries({ queryKey: ["variations"] });
    },
    onError: (error) => {
      setRenderError(error instanceof Error ? error.message : "Could not delete that variation.");
    },
  });

  const setFlaw = useMutation({
    mutationFn: (args: { baseId: BaseId; flaw: string }) => api.setLookFlaw(args),
    onSuccess: () => {
      setFlagging(false);
      setFlawText("");
      setFlawError(null);
      void queryClient.invalidateQueries({ queryKey: ["look-flags"] });
    },
    onError: (error) => {
      setFlawError(error instanceof Error ? error.message : "Could not save the flaw flag.");
    },
  });

  const setApproval = useMutation({
    mutationFn: (args: {
      baseId: BaseId;
      verdict: Verdict | "unreviewed";
      advance: boolean;
    }) => api.setApproval({ baseId: args.baseId, verdict: args.verdict }),
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: ["look-approvals"] });
      const previous = queryClient.getQueryData<{
        approvals: { baseId: string; verdict: Verdict }[];
      }>(["look-approvals"]);
      queryClient.setQueryData<{
        approvals: { baseId: string; verdict: Verdict }[];
      }>(["look-approvals"], (old) => {
        const rest = (old?.approvals ?? []).filter(
          (approval) => approval.baseId !== args.baseId,
        );
        return {
          approvals:
            args.verdict === "unreviewed"
              ? rest
              : [...rest, { baseId: args.baseId, verdict: args.verdict }],
        };
      });
      return { previous };
    },
    onSuccess: (_result, args) => {
      setApprovalError(null);
      if (!args.advance) return;
      const data = queryClient.getQueryData<{
        approvals: { baseId: string; verdict: Verdict }[];
      }>(["look-approvals"]);
      const reviewed = new Set((data?.approvals ?? []).map((a) => a.baseId));
      const next = nextUnreviewedAfter(args.baseId, reviewed);
      if (next) {
        setFastLookId(next.id);
        selectLook(next.id);
      } else {
        setFastLookId(null);
      }
    },
    onError: (error, _args, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["look-approvals"], context.previous);
      }
      setApprovalError(
        error instanceof Error
          ? error.message
          : "Could not save that verdict. Try again.",
      );
    },
    onSettled: () =>
      void queryClient.invalidateQueries({ queryKey: ["look-approvals"] }),
  });

  // Next unreviewed look in rail order (latest first), scanning forward
  // from just after fromId and wrapping to the top of the rail.
  function nextUnreviewedAfter(fromId: BaseId, reviewed: Set<string>): Look | null {
    const start = LOOKS.findIndex((look) => look.id === fromId);
    for (let step = 1; step <= LOOKS.length; step += 1) {
      const look = LOOKS[(start + step) % LOOKS.length];
      if (look && look.id !== fromId && !reviewed.has(look.id)) return look;
    }
    return null;
  }

  function handleVerdict(look: Look, tapped: Verdict, advance = false) {
    const current = verdictByBase.get(look.id);
    setApproval.mutate({
      baseId: look.id,
      verdict: current === tapped ? "unreviewed" : tapped,
      advance,
    });
  }

  function openFastReview() {
    const reviewed = new Set(verdictByBase.keys());
    const start = LOOKS.findIndex((look) => look.id === baseId);
    let first: Look | null = null;
    for (let step = 0; step < LOOKS.length; step += 1) {
      const look = LOOKS[(start + step) % LOOKS.length];
      if (look && !reviewed.has(look.id)) {
        first = look;
        break;
      }
    }
    setFastLookId(first?.id ?? null);
    if (first) selectLook(first.id);
    setFastReviewOpen(true);
  }

  function skipFastLook() {
    if (!fastLook) return;
    const next = nextUnreviewedAfter(fastLook.id, new Set(verdictByBase.keys()));
    if (next) {
      setFastLookId(next.id);
      selectLook(next.id);
    }
  }

  function selectLook(id: BaseId) {
    setBaseId(id);
    setMirrorVariationId(null);
    setBottom("keep");
    setLayer("keep");
    setHosiery("keep");
    setSetting("keep");
    setPose("keep");
    setRenderError(null);
    setFlagging(false);
    setFlawText("");
    setFlawError(null);
  }

  function stepLook(direction: 1 | -1) {
    const index = LOOKS.findIndex((look) => look.id === baseId);
    const next = LOOKS[(index + direction + LOOKS.length) % LOOKS.length];
    if (next) selectLook(next.id);
  }

  function randomLook() {
    const others = LOOKS.filter((look) => look.id !== baseId);
    const next = others[Math.floor(Math.random() * others.length)];
    if (next) selectLook(next.id);
  }

  // Pressing S anywhere (outside a text field) shows a random look.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (fastReviewOpen || inspectTarget) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== "s") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      randomLook();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // randomLook reads the current baseId, so rebind when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseId, fastReviewOpen, inspectTarget]);

  // Fast review keys: right arrow approves, left arrow disapproves,
  // Escape closes. Each verdict auto-advances to the next unreviewed look.
  useEffect(() => {
    if (!fastReviewOpen || inspectTarget) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFastReviewOpen(false);
        return;
      }
      if (!fastLook || setApproval.isPending) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleVerdict(fastLook, "approved", true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleVerdict(fastLook, "disapproved", true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // handleVerdict reads the current verdict map, so rebind when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fastReviewOpen, inspectTarget, fastLook, verdictByBase, setApproval.isPending]);

  // Swipe left for the next look, swipe right for the previous one.
  // Pointer events cover touch and desktop mouse drag alike.
  function onMirrorPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    swipeStartRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function onMirrorPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) >= Math.abs(dy) * 1.2) {
      stepLook(dx < 0 ? 1 : -1);
      return;
    }
    // A plain tap on the photo opens the inspect view. Taps on the mirror
    // buttons keep their own job.
    const target = event.target as HTMLElement | null;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && !target?.closest("button")) {
      openMirrorInspect();
    }
  }

  function openMirrorInspect() {
    if (mirrorVariation) {
      setInspectTarget({ kind: "variation", id: mirrorVariation.id, fromFastReview: false });
    } else {
      setInspectTarget({ kind: "look", id: baseLook.id, fromFastReview: false });
    }
  }

  function openLookInspect(look: Look, fromFastReview = false) {
    selectLook(look.id);
    if (fromFastReview) setFastLookId(look.id);
    setInspectTarget({ kind: "look", id: look.id, fromFastReview });
  }

  function stepInspect(direction: 1 | -1) {
    if (!inspectTarget) return;
    if (inspectTarget.kind === "variation") {
      const index = variations.findIndex((variation) => variation.id === inspectTarget.id);
      const next = variations[(index + direction + variations.length) % variations.length];
      if (next) {
        setInspectTarget({ kind: "variation", id: next.id, fromFastReview: false });
        setMirrorVariationId(next.id);
      }
      return;
    }
    const index = LOOKS.findIndex((look) => look.id === inspectTarget.id);
    const next = LOOKS[(index + direction + LOOKS.length) % LOOKS.length];
    if (!next) return;
    selectLook(next.id);
    if (inspectTarget.fromFastReview) setFastLookId(next.id);
    setInspectTarget({ kind: "look", id: next.id, fromFastReview: inspectTarget.fromFastReview });
  }

  function handleInspectVerdict(tapped: Verdict) {
    if (!inspectLook || !inspectTarget) return;
    const current = verdictByBase.get(inspectLook.id);
    const clearing = current === tapped;
    handleVerdict(inspectLook, tapped);
    // Inspect opened from fast review keeps fast review moving: a fresh
    // verdict advances both views to the next unreviewed look.
    if (inspectTarget.fromFastReview && !clearing) {
      const reviewed = new Set(verdictByBase.keys());
      reviewed.add(inspectLook.id);
      const next = nextUnreviewedAfter(inspectLook.id, reviewed);
      if (next) {
        selectLook(next.id);
        setFastLookId(next.id);
        setInspectTarget({ kind: "look", id: next.id, fromFastReview: true });
      } else {
        setFastLookId(null);
      }
    }
  }

  function shuffle() {
    setColorway(pick(COLORWAYS).id);
    setBottom(pick(BOTTOMS).id);
    setLayer(pick(LAYERS).id);
    setHosiery(pick(HOSIERY).id);
    setSetting(pick(SETTINGS).id);
    setHair(pick(HAIR).id);
    setPose(pick(POSES).id);
    setAccessories(ACCESSORIES.filter(() => Math.random() > 0.45).map((a) => a.id));
    setRenderError(null);
  }

  function resetRemix() {
    setColorway("signature");
    setBottom("keep");
    setLayer("keep");
    setHosiery("keep");
    setSetting("keep");
    setPose("keep");
    setHair("blunt-bob");
    setAccessories(["n-pendant", "bracelets"]);
    setTwist("");
    setRenderError(null);
  }

  function toggleAccessory(id: Accessory) {
    setAccessories((current) =>
      current.includes(id) ? current.filter((a) => a !== id) : [...current, id],
    );
  }

  const mirrorTitle = mirrorVariation ? mirrorVariation.title : baseLook.name;
  const mirrorPieces = mirrorVariation
    ? specSummary(mirrorVariation.spec)
    : baseLook.pieces;
  // The verdict in the mirror belongs to the rail look on show, or to the
  // base look a shown variation was rendered from.
  const mirrorLook = mirrorVariation
    ? (LOOKS.find((look) => look.id === mirrorVariation.baseId) ?? baseLook)
    : baseLook;
  const mirrorVerdict = verdictByBase.get(mirrorLook.id);
  const approvalsDisabled = approvalsQuery.isPending || setApproval.isPending;
  const inspectVariation =
    inspectTarget?.kind === "variation"
      ? (variations.find((variation) => variation.id === inspectTarget.id) ?? null)
      : null;
  const inspectLook =
    inspectTarget?.kind === "look"
      ? (LOOKS.find((look) => look.id === inspectTarget.id) ?? null)
      : inspectVariation
        ? (LOOKS.find((look) => look.id === inspectVariation.baseId) ?? null)
        : null;

  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
      style={paletteCssVars(ROOM_CONFIG) as CSSProperties}
    >
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <main className="mx-auto w-full max-w-6xl px-4 pb-6 lg:px-8">
        {/* Approval header: verdict counts plus fast review entry. */}
        <section aria-label="Approval counts" className="pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <h2 className="font-display text-xl tracking-wide text-[var(--neon)]">
              {ROOM_LABELS.approvalHeading}
            </h2>
            <dl className="flex flex-wrap items-center gap-2 text-sm">
              {(
                [
                  [ROOM_LABELS.approved, approvedCount],
                  [ROOM_LABELS.disapproved, disapprovedCount],
                  [ROOM_LABELS.unreviewed, unreviewedCount],
                  [ROOM_LABELS.total, LOOKS.length],
                  [ROOM_LABELS.seedable, seedableCount],
                  [ROOM_LABELS.flaw, flawCount],
                ] as const
              ).map(([label, count]) => (
                <div
                  key={label}
                  className="inline-flex items-baseline gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5"
                >
                  <dt className="text-[var(--dim)]">{label}</dt>
                  <dd className="font-bold text-[var(--gold)]">
                    {approvalsQuery.isPending && label !== ROOM_LABELS.total && label !== ROOM_LABELS.seedable && label !== ROOM_LABELS.flaw
                      ? "…"
                      : count}
                  </dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={openFastReview}
              disabled={approvalsQuery.isPending}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--emerald)] px-4 py-2.5 text-sm font-bold text-[var(--obsidian)] ring-1 ring-[var(--gold)] disabled:opacity-60"
            >
              <Zap size={16} aria-hidden /> {ROOM_LABELS.fastReview}
              {unreviewedCount > 0 ? ` (${unreviewedCount} unreviewed)` : ""}
            </button>
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Thumbs up approves a look, thumbs down disapproves it, tapping the
            same thumb again clears it back to unreviewed. {ROOM_LABELS.approvalHeading} is the {ROOM_LABELS.ownerVerdict.toLowerCase()} only: approving a flawed look does not make it seedable.
          </p>
          {approvalsQuery.isError && (
            <p role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--gold)]">
              Could not load your verdicts.
              <button
                type="button"
                onClick={() => void approvalsQuery.refetch()}
                className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--text)]"
              >
                Retry
              </button>
            </p>
          )}
          {approvalError && !fastReviewOpen && (
            <p role="alert" className="mt-2 text-sm text-[var(--gold)]">
              {approvalError}
            </p>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-[minmax(340px,460px)_1fr]">
          {/* The mirror */}
          <section ref={mirrorRef} aria-label="Mirror" className="scroll-mt-4 lg:sticky lg:top-4 lg:self-start">
            <div className="flex items-stretch gap-2 pt-4">
              <div aria-hidden className="flex flex-col items-center justify-between py-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="bulb-dot block h-2 w-2 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_2px_rgba(207,175,90,0.55)]"
                    style={{ animation: `bulb-glow 2.6s ease-in-out ${i * 0.22}s infinite` }}
                  />
                ))}
              </div>

              <div
                className="relative flex-1 touch-pan-y overflow-hidden rounded-t-[10rem] rounded-b-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)] shadow-[0_0_32px_rgba(207,175,90,0.35)] ring-1 ring-[var(--gold)] select-none"
                onPointerDown={onMirrorPointerDown}
                onPointerUp={onMirrorPointerUp}
                onPointerCancel={() => {
                  swipeStartRef.current = null;
                }}
              >
                {mirrorVariation ? (
                  <img
                    src={mirrorVariation.imageUrl}
                    alt={`Rendered variation: ${mirrorVariation.title}`}
                    draggable={false}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                ) : (
                  <img
                    src={baseLook.img}
                    alt={baseLook.alt}
                    draggable={false}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                )}

                {render.isPending && (
                  <div className="absolute inset-0 flex flex-col items-center justify-end bg-[var(--obsidian)]/60 pb-8">
                    <div className="h-1 w-40 overflow-hidden rounded-full bg-[var(--text)]/25">
                      <div
                        className="render-shimmer-bar h-full w-16 rounded-full bg-[var(--gold-bright)]"
                        style={{ animation: "render-shimmer 1.4s ease-in-out infinite" }}
                      />
                    </div>
                    <p className="mt-3 text-sm font-medium text-[var(--text)]">
                      Rendering the variation… {elapsed}s
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={openMirrorInspect}
                  aria-label={`Inspect ${mirrorTitle} fullscreen`}
                  title="Inspect and zoom"
                  className="absolute bottom-3 left-3 z-10 inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--emerald)] bg-[var(--obsidian)]/70 px-3.5 text-sm font-bold text-[var(--neon)] backdrop-blur transition hover:bg-[var(--obsidian)]/90"
                >
                  <ZoomIn size={16} aria-hidden /> {ROOM_LABELS.inspect}
                </button>
                <button
                  type="button"
                  onClick={randomLook}
                  aria-label="Show a random look (press S)"
                  title="Random look (S)"
                  className="absolute right-3 bottom-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--emerald)] bg-[var(--obsidian)]/70 text-base font-bold text-[var(--neon)] backdrop-blur transition hover:bg-[var(--obsidian)]/90"
                >
                  S
                </button>
              </div>

              <div aria-hidden className="flex flex-col items-center justify-between py-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="bulb-dot block h-2 w-2 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_2px_rgba(207,175,90,0.55)]"
                    style={{ animation: `bulb-glow 2.6s ease-in-out ${i * 0.22 + 0.4}s infinite` }}
                  />
                ))}
              </div>
            </div>

            <div className="px-6 pt-4 text-center">
              <p className="text-sm text-[var(--dim)]">
                <span className="font-display text-lg tracking-wide text-[var(--neon)]">{ROOM_CONFIG.model.name}</span>
                {ROOM_CONFIG.model.relationLabel ? ` · ${ROOM_CONFIG.model.relationLabel}` : ""}
              </p>
              <h1 className="font-display text-3xl tracking-wide text-[var(--neon)]">
                {mirrorTitle}
              </h1>
              {mirrorPieces.length > 0 && (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  {mirrorPieces.join(" · ")}
                </p>
              )}
              <p className="mt-2 text-xs text-[var(--dim)]">
                Tap the mirror or {ROOM_LABELS.inspect} to zoom in close. Swipe for the previous or next look, or press S for a random look.
              </p>
              <div className="mt-3">
                {mirrorVariation && (
                  <p className="mb-2 text-xs text-[var(--dim)]">
                    Verdict for base look {mirrorLook.name}
                  </p>
                )}
                <ApprovalButtons
                  lookName={mirrorLook.name}
                  verdict={mirrorVerdict}
                  disabled={approvalsDisabled}
                  size="detail"
                  onVerdict={(verdict) => handleVerdict(mirrorLook, verdict)}
                />
                <p className="mt-2 text-xs font-semibold" aria-live="polite">
                  {mirrorVerdict === "approved" ? (
                    <span className="text-[var(--neon)]">
                      {ROOM_LABELS.approved}
                      {flawByBase.has(mirrorLook.id)
                        ? ". Still railed with flaw, not a remix seed."
                        : ""}
                    </span>
                  ) : mirrorVerdict === "disapproved" ? (
                    <span className="text-red-300">{ROOM_LABELS.disapproved}</span>
                  ) : (
                    <span className="text-[var(--dim)]">{ROOM_LABELS.unreviewedStatus}</span>
                  )}
                </p>
              </div>
              {mirrorVariation && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="rounded-full bg-[var(--emerald)] px-3 py-1 text-xs font-semibold text-[var(--obsidian)]">
                    Variation
                  </span>
                  <button
                    type="button"
                    onClick={() => setMirrorVariationId(null)}
                    className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium"
                  >
                    Back to base look
                  </button>
                  <a
                    href={mirrorVariation.imageUrl}
                    download
                    aria-label={`Download ${mirrorVariation.title}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium"
                  >
                    <Download size={13} aria-hidden /> Save image
                  </a>
                </div>
              )}
              {!mirrorVariation && (
                <div className="mt-3">
                  {baseFlaw ? (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)] bg-[var(--gold)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--gold)]">
                        <Flag size={12} aria-hidden /> Railed with flaw: {baseFlaw}
                      </span>
                      {!baseLook.flaw && (
                        <button
                          type="button"
                          disabled={setFlaw.isPending}
                          onClick={() => setFlaw.mutate({ baseId, flaw: "" })}
                          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium disabled:opacity-60"
                        >
                          Clear flaw flag
                        </button>
                      )}
                    </div>
                  ) : flagging ? (
                    <form
                      className="mx-auto flex max-w-sm items-center gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!flawText.trim()) {
                          setFlawError("Name the flaw first, so the guard knows what it is blocking.");
                          return;
                        }
                        setFlaw.mutate({ baseId, flaw: flawText.trim() });
                      }}
                    >
                      <label htmlFor="flaw" className="sr-only">
                        Flaw in {baseLook.name}
                      </label>
                      <input
                        id="flaw"
                        {...FIELDS.setLookFlaw.flaw}
                        value={flawText}
                        onChange={(event) => setFlawText(event.target.value)}
                        placeholder="e.g. neckline pointed, not rounded"
                        className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--dim)]"
                      />
                      <button
                        type="submit"
                        disabled={setFlaw.isPending}
                        className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] disabled:opacity-60"
                      >
                        Flag it
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFlagging(false);
                          setFlawError(null);
                        }}
                        className="rounded-full border border-[var(--border)] px-3.5 py-2 text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFlagging(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--dim)]"
                    >
                      <Flag size={12} aria-hidden /> Flag a flaw in this look
                    </button>
                  )}
                  {flawError && (
                    <p role="alert" className="mt-2 text-xs text-[var(--gold)]">
                      {flawError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Rail + remix */}
          <div className="min-w-0">
            <section aria-label="Wardrobe rail" className="pt-4 lg:pt-8">
              <h2 className="font-display text-xl tracking-wide text-[var(--neon)]">
                {ROOM_LABELS.railHeading}
              </h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                <span className="font-semibold text-[var(--gold)]">{LOOKS.length}</span>{" "}
                looks {ROOM_CONFIG.model.name} has worn, latest first. Showing{" "}
                <span className="font-semibold text-[var(--gold)]">{filteredLooks.length}</span>.
                Pick one, then remix it, or thumb it up or down right on the card.
              </p>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter the rail">
                {(
                  [
                    ["all", "All", LOOKS.length],
                    ["approved", ROOM_LABELS.approved, approvedCount],
                    ["disapproved", ROOM_LABELS.disapproved, disapprovedCount],
                    ["unreviewed", ROOM_LABELS.unreviewed, unreviewedCount],
                    ["seedable", ROOM_LABELS.seedable, seedableCount],
                    ["flaw", ROOM_LABELS.flaw, flawCount],
                  ] as const
                ).map(([filter, label, count]) => (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={railFilter === filter}
                    aria-label={`Filter: ${label}`}
                    onClick={() => setRailFilter(filter)}
                    className={
                      railFilter === filter
                        ? "rounded-full bg-[var(--emerald)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                        : "rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
                    }
                  >
                    {label} {count}
                  </button>
                ))}
              </div>
              {filteredLooks.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-center text-sm text-[var(--dim)]">
                  {railFilter === "approved"
                    ? "No approved looks yet. Thumb one up and it lands here."
                    : railFilter === "disapproved"
                      ? "No disapproved looks yet. Thumb one down and it lands here."
                      : railFilter === "unreviewed"
                        ? "Nothing unreviewed. Every look has an owner verdict."
                        : "No looks match this filter."}
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  {filteredLooks.map((look) => {
                    const active = look.id === baseId && !mirrorVariation;
                    const flaw = flawByBase.get(look.id);
                    const verdict = verdictByBase.get(look.id);
                    return (
                      <article key={look.id} className="relative min-w-0">
                        <button
                          type="button"
                          aria-pressed={look.id === baseId}
                          aria-label={`Try on ${look.name}`}
                          onClick={() => selectLook(look.id)}
                          className="group block w-full text-left"
                        >
                          <span
                            className={
                              active
                                ? "relative block overflow-hidden rounded-xl border-2 border-[var(--gold)] shadow-[0_0_16px_rgba(207,175,90,0.45)] ring-1 ring-[var(--gold)]"
                                : "relative block overflow-hidden rounded-xl border border-[var(--border)]"
                            }
                          >
                            <img
                              src={look.img}
                              alt=""
                              loading="lazy"
                              className="aspect-[3/4] w-full object-cover object-top"
                            />
                            {verdict === "approved" && (
                              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[var(--emerald)] px-2 py-1 text-[11px] font-bold text-[var(--obsidian)]">
                                <ThumbsUp size={11} aria-hidden /> {ROOM_LABELS.approved}
                              </span>
                            )}
                            {verdict === "disapproved" && (
                              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-red-500 px-2 py-1 text-[11px] font-bold text-white">
                                <ThumbsDown size={11} aria-hidden /> {ROOM_LABELS.disapproved}
                              </span>
                            )}
                            {flaw && (
                              <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[var(--obsidian)]/80 px-2 py-1 text-[11px] font-semibold text-[var(--gold)]">
                                <Flag size={11} aria-hidden /> {ROOM_LABELS.flaw}
                              </span>
                            )}
                          </span>
                          <span
                            className={
                              look.id === baseId
                                ? "mt-1.5 block text-xs leading-tight font-semibold text-[var(--neon)]"
                                : "mt-1.5 block text-xs leading-tight text-[var(--dim)]"
                            }
                          >
                            {look.name}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Inspect ${look.name} fullscreen`}
                          title="Inspect and zoom"
                          onClick={() => openLookInspect(look)}
                          className="absolute top-2 right-2 inline-flex h-9 items-center gap-1 rounded-full border border-[var(--emerald)] bg-[var(--obsidian)]/75 px-2.5 text-xs font-bold text-[var(--neon)] backdrop-blur"
                        >
                          <ZoomIn size={13} aria-hidden /> {ROOM_LABELS.inspect}
                        </button>
                        <div className="mt-1.5">
                          <ApprovalButtons
                            lookName={look.name}
                            verdict={verdict}
                            disabled={approvalsDisabled}
                            size="card"
                            onVerdict={(tapped) => handleVerdict(look, tapped)}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section aria-label="Remix the look" className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl tracking-wide text-[var(--neon)]">
                  {ROOM_LABELS.remixHeading}
                </h2>
                <button
                  type="button"
                  onClick={resetRemix}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--dim)]"
                >
                  <RotateCcw size={14} aria-hidden /> Reset
                </button>
              </div>

              <p className="mt-3 flex gap-2 rounded-xl border border-[var(--emerald)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm leading-relaxed">
                <Lock size={16} aria-hidden className="mt-0.5 shrink-0 text-[var(--gold)]" />
                <span>
                  <strong className="font-semibold">Identity lock on.</strong>{" "}
                  {ROOM_CONFIG.model.identityLockText}
                </span>
              </p>

              <div className="mt-4 grid gap-5">
                <ChipGroup label="Colorway" options={COLORWAYS} value={colorway} onChange={setColorway} />
                <ChipGroup label="Bottom" options={BOTTOMS} value={bottom} onChange={setBottom} />
                <ChipGroup label="Layer" options={LAYERS} value={layer} onChange={setLayer} />
                <ChipGroup label="Hosiery" options={HOSIERY} value={hosiery} onChange={setHosiery} />

                <fieldset>
                  <legend className="text-xs font-semibold tracking-[0.14em] text-[var(--dim)] uppercase">
                    Accessories
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ACCESSORIES.map((option) => {
                      const active = accessories.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={`Accessory: ${option.label}`}
                          onClick={() => toggleAccessory(option.id)}
                          className={
                            active
                              ? "rounded-full bg-[var(--emerald)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                              : "rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
                          }
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <ChipGroup label="Setting" options={SETTINGS} value={setting} onChange={setSetting} />
                <ChipGroup label="Hair" options={HAIR} value={hair} onChange={setHair} />
                <ChipGroup label="Pose" options={POSES} value={pose} onChange={setPose} />

                <div>
                  <label
                    htmlFor="twist"
                    className="text-xs font-semibold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    Your twist
                  </label>
                  <input
                    id="twist"
                    {...FIELDS.renderVariation.twist}
                    value={twist}
                    onChange={(event) => setTwist(event.target.value)}
                    placeholder="e.g. holding a gold clutch, rain-slick street behind her"
                    className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
                  />
                </div>
              </div>

              {renderError && (
                <p role="alert" className="mt-4 rounded-xl border border-[var(--gold)] bg-[var(--gold)]/10 px-3.5 py-2.5 text-sm">
                  {renderError}
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Saved variations */}
        <section aria-label="Saved variations" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl tracking-wide text-[var(--neon)]">
              {ROOM_LABELS.savedVariationsHeading}
              {variations.length > 0 && (
                <span className="ml-2 text-base text-[var(--gold)]">{variations.length}</span>
              )}
            </h2>
            {variations.length > 0 && (
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly((value) => !value)}
                className={
                  favoritesOnly
                    ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                    : "inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-sm"
                }
              >
                <Heart size={14} aria-hidden /> Favorites only
              </button>
            )}
          </div>

          {variationsQuery.isPending ? (
            <p className="mt-4 text-sm text-[var(--dim)]">Opening the closet…</p>
          ) : variationsQuery.isError ? (
            <p role="alert" className="mt-4 text-sm">
              The closet did not open.{" "}
              <button
                type="button"
                className="font-semibold text-[var(--gold)] underline"
                onClick={() => void variationsQuery.refetch()}
              >
                Try again
              </button>
            </p>
          ) : shownVariations.length === 0 ? (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--dim)]">
              {favoritesOnly
                ? "No favorites yet. Tap the heart on a variation to keep it here."
                : "Nothing on this rail yet. Pick a look, remix it, and hit Render variation. Every render you make hangs here."}
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {shownVariations.map((variation: Variation) => (
                <article
                  key={variation.id}
                  className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                >
                  <button
                    type="button"
                    aria-label={`View ${variation.title} in the mirror`}
                    onClick={() => {
                      setMirrorVariationId(variation.id);
                      mirrorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="block w-full"
                  >
                    <img
                      src={variation.imageUrl}
                      alt={`Rendered variation: ${variation.title}`}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover object-top"
                    />
                  </button>
                  <button
                    type="button"
                    aria-label={`Inspect ${variation.title} fullscreen`}
                    title="Inspect and zoom"
                    onClick={() =>
                      setInspectTarget({
                        kind: "variation",
                        id: variation.id,
                        fromFastReview: false,
                      })
                    }
                    className="absolute top-2 right-2 inline-flex h-9 items-center gap-1 rounded-full border border-[var(--emerald)] bg-[var(--obsidian)]/75 px-2.5 text-xs font-bold text-[var(--neon)] backdrop-blur"
                  >
                    <ZoomIn size={13} aria-hidden /> {ROOM_LABELS.inspect}
                  </button>
                  <div className="px-3 py-2.5">
                    <h3 className="truncate text-sm font-semibold">{variation.title}</h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--dim)]">
                      {specSummary(variation.spec).join(" · ") || "As worn"}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--dim)]">
                      {new Date(variation.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    {confirmDeleteId === variation.id ? (
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Confirm delete ${variation.title}`}
                          disabled={remove.isPending}
                          onClick={() => remove.mutate(variation.id)}
                          className="rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[var(--obsidian)] disabled:opacity-60"
                        >
                          Delete it
                        </button>
                        <button
                          type="button"
                          aria-label="Cancel delete"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center gap-1">
                        <button
                          type="button"
                          aria-pressed={variation.favorite}
                          aria-label={
                            variation.favorite
                              ? `Remove ${variation.title} from favorites`
                              : `Favorite ${variation.title}`
                          }
                          onClick={() =>
                            favorite.mutate({ id: variation.id, favorite: !variation.favorite })
                          }
                          className="rounded-full p-2"
                        >
                          <Heart
                            size={17}
                            aria-hidden
                            className={
                              variation.favorite
                                ? "fill-[var(--gold)] text-[var(--gold)]"
                                : "text-[var(--dim)]"
                            }
                          />
                        </button>
                        <a
                          href={variation.imageUrl}
                          download
                          aria-label={`Download ${variation.title}`}
                          className="rounded-full p-2 text-[var(--dim)]"
                        >
                          <Download size={17} aria-hidden />
                        </a>
                        <button
                          type="button"
                          aria-label={`Delete ${variation.title}`}
                          onClick={() => setConfirmDeleteId(variation.id)}
                          className="rounded-full p-2 text-[var(--dim)]"
                        >
                          <Trash2 size={17} aria-hidden />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Fast review: big image, big thumbs, auto-advance to next unreviewed. */}
      {fastReviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fast review"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-4 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-[var(--dim)]" aria-live="polite">
                <span className="font-bold text-[var(--gold)]">{unreviewedCount}</span>{" "}
                unreviewed left ·{" "}
                <span className="font-bold text-[var(--neon)]">{approvedCount}</span>{" "}
                approved ·{" "}
                <span className="font-bold text-red-300">{disapprovedCount}</span>{" "}
                disapproved
              </p>
              <button
                type="button"
                aria-label="Close fast review"
                onClick={() => setFastReviewOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              >
                <X size={20} aria-hidden />
              </button>
            </div>

            {fastLook ? (
              <>
                <div
                  className="relative mt-3 min-h-0 flex-1 cursor-zoom-in overflow-hidden rounded-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)]"
                  onClick={() => openLookInspect(fastLook, true)}
                >
                  <img
                    key={fastLook.id}
                    src={fastLook.img}
                    alt={fastLook.alt}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                  {flawByBase.has(fastLook.id) && (
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[var(--obsidian)]/80 px-2.5 py-1 text-xs font-semibold text-[var(--gold)]">
                      <Flag size={12} aria-hidden /> Flaw: {flawByBase.get(fastLook.id)}
                    </span>
                  )}
                </div>
                <h2 className="font-display mt-3 text-center text-2xl tracking-wide text-[var(--neon)]">
                  {fastLook.name}
                </h2>
                {approvalError && (
                  <p role="alert" className="mt-1 text-center text-sm text-[var(--gold)]">
                    {approvalError}
                  </p>
                )}
                <div className="mt-3">
                  <ApprovalButtons
                    lookName={fastLook.name}
                    verdict={verdictByBase.get(fastLook.id)}
                    disabled={approvalsDisabled}
                    size="fast"
                    onVerdict={(verdict) => handleVerdict(fastLook, verdict, true)}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3 pb-2">
                  <p className="text-xs text-[var(--dim)]">
                    Tap the photo or {ROOM_LABELS.inspect} to zoom in close. Verdict saves
                    and jumps to the next unreviewed look. Arrow keys work
                    too: right approves, left disapproves.
                  </p>
                  <button
                    type="button"
                    onClick={() => openLookInspect(fastLook, true)}
                    aria-label={`Inspect ${fastLook.name} fullscreen`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--emerald)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--neon)]"
                  >
                    <ZoomIn size={15} aria-hidden /> {ROOM_LABELS.inspect}
                  </button>
                  <button
                    type="button"
                    onClick={skipFastLook}
                    disabled={unreviewedCount <= 1}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] disabled:opacity-50"
                  >
                    <SkipForward size={15} aria-hidden /> Skip
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <ThumbsUp size={44} aria-hidden className="text-[var(--neon)]" />
                <h2 className="font-display mt-4 text-3xl tracking-wide text-[var(--neon)]">
                  All caught up
                </h2>
                <p className="mt-2 max-w-sm text-sm text-[var(--dim)]">
                  Every look has an owner verdict: {approvedCount} approved,{" "}
                  {disapprovedCount} disapproved, {LOOKS.length} total. New
                  railed looks will show up here as unreviewed.
                </p>
                <button
                  type="button"
                  onClick={() => setFastReviewOpen(false)}
                  className="mt-5 rounded-full bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--obsidian)] ring-1 ring-[var(--gold)]"
                >
                  Back to the rail
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {inspectTarget && inspectLook && (
        <InspectLightbox
          key={
            inspectTarget.kind === "look"
              ? `look-${inspectTarget.id}`
              : `variation-${inspectTarget.id}`
          }
          title={inspectVariation ? inspectVariation.title : inspectLook.name}
          subtitle={
            inspectVariation
              ? `Variation of ${inspectLook.name}`
              : inspectLook.pieces[0] ?? null
          }
          src={inspectVariation ? inspectVariation.imageUrl : inspectLook.img}
          alt={
            inspectVariation
              ? `Rendered variation: ${inspectVariation.title}`
              : inspectLook.alt
          }
          flaw={flawByBase.get(inspectLook.id)}
          verdict={verdictByBase.get(inspectLook.id)}
          verdictLookName={inspectLook.name}
          approvalsDisabled={approvalsDisabled}
          approvalError={approvalError}
          onVerdict={handleInspectVerdict}
          onClose={() => setInspectTarget(null)}
          onPrevious={() => stepInspect(-1)}
          onNext={() => stepInspect(1)}
        />
      )}

      {/* Render bar */}
      <div className="sticky bottom-0 border-t border-[var(--border)] bg-[var(--bg)]/92 pb-safe backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2.5 px-4 py-3 lg:px-8">
          <button
            type="button"
            onClick={shuffle}
            disabled={render.isPending}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--neon)] disabled:opacity-60"
          >
            <Shuffle size={16} aria-hidden /> Shuffle
          </button>
          <button
            type="button"
            onClick={() => {
              if (baseFlaw) return;
              setRenderError(null);
              render.mutate();
            }}
            disabled={render.isPending || Boolean(baseFlaw)}
            className={`inline-flex min-w-0 flex-1 items-center justify-center gap-2 bg-[var(--emerald)] font-bold text-[var(--obsidian)] shadow-[0_8px_24px_rgba(207,175,90,0.35)] ring-1 ring-[var(--gold)] disabled:opacity-70 ${baseFlaw ? "rounded-3xl px-3 py-2.5 text-xs leading-snug sm:text-sm" : "rounded-full px-4 py-3 text-base"}`}
          >
            <Sparkles size={18} aria-hidden />
            {render.isPending
              ? `Rendering… ${elapsed}s`
              : baseFlaw
                ? "Railed with flaw, not a remix seed"
                : `Render variation of ${baseLook.name}`}
          </button>
        </div>
      </div>
    </div>
  );
}
