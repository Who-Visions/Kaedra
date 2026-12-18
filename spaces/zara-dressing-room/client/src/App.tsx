import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Flag,
  Heart,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  SkipForward,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { ROOM_CONFIG, paletteVars } from "./room-config";
import type { Actions } from "../../server/src/actions";

import lookShardsStyle from "./assets/look-shards-style.webp";
import lookShardsTwoPiece from "./assets/look-shards-two-piece.webp";
import lookParisLaceLingerie from "./assets/look-paris-lace-lingerie.webp";
import lookDesertPaisleyMicro from "./assets/look-desert-paisley-micro.webp";
import lookCoastalPaisley from "./assets/look-coastal-paisley.webp";
import lookPeplumMimicDc from "./assets/look-peplum-mimic-dc.webp";
import lookPeplumPremiumLakeworth from "./assets/look-peplum-premium-lakeworth.webp";
import lookPeplumSwimLondon from "./assets/look-peplum-swim-london.webp";
import lookPeplumLingerieDubai from "./assets/look-peplum-lingerie-dubai.webp";
import lookEquestrianMimicLantana from "./assets/look-equestrian-mimic-lantana.webp";
import lookEquestrianPremiumDc from "./assets/look-equestrian-premium-dc.webp";
import lookEquestrianSwimLondon from "./assets/look-equestrian-swim-london.webp";
import lookEquestrianLingerieDubai from "./assets/look-equestrian-lingerie-dubai.webp";
import lookOrnateMimicDubai from "./assets/look-ornate-mimic-dubai.webp";
import lookOrnatePremiumLondon from "./assets/look-ornate-premium-london.webp";
import lookOrnateSwimNyc from "./assets/look-ornate-swim-nyc.webp";
import lookOrnateLingerieLakeworth from "./assets/look-ornate-lingerie-lakeworth.webp";
import lookDesertPaisleyAnime from "./assets/look-desert-paisley-anime.png";
import lookAquaticMimicLondon from "./assets/look-aquatic-mimic-london.webp";
import lookAquaticPremiumDc from "./assets/look-aquatic-premium-dc.webp";
import lookAquaticSwimTokyo from "./assets/look-aquatic-swim-tokyo.webp";
import lookAquaticLingerieLantana from "./assets/look-aquatic-lingerie-lantana.webp";
import lookCrochetMimicLondon from "./assets/look-crochet-mimic-london.webp";
import lookCrochetPremiumDc from "./assets/look-crochet-premium-dc.webp";
import lookCrochetSwimDubai from "./assets/look-crochet-swim-dubai.webp";
import lookCrochetLingerieLakeworth from "./assets/look-crochet-lingerie-lakeworth.webp";
import lookDrapedJerseyMimicPenthouse from "./assets/look-drapedjersey-mimic-penthouse.webp";
import lookDrapedJerseyPremiumPenthouse from "./assets/look-drapedjersey-premium-penthouse.webp";
import lookDrapedJerseySwimPenthouse from "./assets/look-drapedjersey-swim-penthouse.webp";
import lookDrapedJerseyLingeriePenthouse from "./assets/look-drapedjersey-lingerie-penthouse.webp";
import lookPlaidMimicPenthouse from "./assets/look-plaid-mimic-penthouse.webp";
import lookPlaidPremiumPenthouse from "./assets/look-plaid-premium-penthouse.webp";
import lookPlaidLingeriePenthouse from "./assets/look-plaid-lingerie-penthouse.webp";
import lookBoldBrightsMimicPenthouse from "./assets/look-boldbrights-mimic-penthouse.webp";
import lookBoldBrightsPremiumPenthouse from "./assets/look-boldbrights-premium-penthouse.webp";
import lookBoldBrightsSwimPenthouse from "./assets/look-boldbrights-swim-penthouse.webp";
import lookBoldBrightsLingeriePenthouse from "./assets/look-boldbrights-lingerie-penthouse.webp";
import lookStatementSkirtMimicPenthouse from "./assets/look-statementskirt-mimic-penthouse.webp";
import lookStatementSkirtPremiumPenthouse from "./assets/look-statementskirt-premium-penthouse.webp";
import lookStatementSkirtSwimPenthouse from "./assets/look-statementskirt-swim-penthouse.webp";
import lookStatementSkirtLingeriePenthouse from "./assets/look-statementskirt-lingerie-penthouse.webp";
import lookWaftcoreMimicPenthouse from "./assets/look-waftcore-mimic-penthouse.webp";
import lookWaftcorePremiumPenthouse from "./assets/look-waftcore-premium-penthouse.webp";
import lookWaftcoreSwimPenthouse from "./assets/look-waftcore-swim-penthouse.webp";
import lookClashMimicDc from "./assets/look-clash-mimic-dc.webp";
import lookClashPremiumPalmBeach from "./assets/look-clash-premium-palmbeach.webp";
import lookClashSwim from "./assets/look-clash-swim.webp";
import lookClashLingerieLondon from "./assets/look-clash-lingerie-london.webp";
import lookYouthquakeMimicMiami from "./assets/look-youthquake-mimic-miami.webp";
import lookYouthquakePremiumDubai from "./assets/look-youthquake-premium-dubai.webp";
import lookYouthquakeSwimLondon from "./assets/look-youthquake-swim-london.webp";
import lookYouthquakeLingerieDc from "./assets/look-youthquake-lingerie-dc.webp";
import lookTrimmingsMimicTokyo from "./assets/look-trimmings-mimic-tokyo.webp";
import lookTrimmingsPremiumNyc from "./assets/look-trimmings-premium-nyc.webp";
import lookTrimmingsSwimLantana from "./assets/look-trimmings-swim-lantana.webp";
import lookTrimmingsLingerieLondon from "./assets/look-trimmings-lingerie-london.webp";
import lookTuxedoMimicTokyo from "./assets/look-tuxedo-mimic-tokyo.webp";
import lookTuxedoPremiumLondon from "./assets/look-tuxedo-premium-london.webp";
import lookTuxedoSwimMiami from "./assets/look-tuxedo-swim-miami.webp";
import lookTuxedoLingerieNyc from "./assets/look-tuxedo-lingerie-nyc.webp";
import lookAlohaMimicNyc from "./assets/look-aloha-mimic-nyc.webp";
import lookAlohaPremiumParis from "./assets/look-aloha-premium-paris.webp";
import lookAlohaSwimPalmBeach from "./assets/look-aloha-swim-palmbeach.webp";
import lookAlohaLingerieTokyo from "./assets/look-aloha-lingerie-tokyo.webp";
import lookPlasticsMimic from "./assets/look-plastics-mimic.webp";
import lookPlasticsPremium from "./assets/look-plastics-premium.webp";
import lookPlasticsSwim from "./assets/look-plastics-swim.webp";
import lookPlasticsLingerie from "./assets/look-plastics-lingerie.webp";
import lookGoldMimic from "./assets/look-gold-mimic.webp";
import lookGoldPremium from "./assets/look-gold-premium.webp";
import lookGoldSwim from "./assets/look-gold-swim.webp";
import lookGoldLingerie from "./assets/look-gold-lingerie.webp";
import lookCapriMimic from "./assets/look-capri-mimic.webp";
import lookCapriPremium from "./assets/look-capri-premium.webp";
import lookCapriSwim from "./assets/look-capri-swim.webp";
import lookCapriLingerie from "./assets/look-capri-lingerie.webp";
import lookWaistChainMimicPalmBeach from "./assets/look-waistchain-mimic-palmbeach.webp";
import lookWaistChainPremiumDc from "./assets/look-waistchain-premium-dc.webp";
import lookWaistChainSwimParis from "./assets/look-waistchain-swim-paris.webp";
import lookWaistChainLingerieTokyo from "./assets/look-waistchain-lingerie-tokyo.webp";
import lookBalloonMimicPalmBeach from "./assets/look-balloon-mimic-palmbeach.webp";
import lookBalloonPremiumParis from "./assets/look-balloon-premium-paris.webp";
import lookBalloonSwimNyc from "./assets/look-balloon-swim-nyc.webp";
import lookBalloonLingerieTokyo from "./assets/look-balloon-lingerie-tokyo.webp";
import lookFringeMimicParis from "./assets/look-fringe-mimic-paris.webp";
import lookFringePremiumMarina from "./assets/look-fringe-premium-marina.webp";
import lookFringeSwimNyc from "./assets/look-fringe-swim-nyc.webp";
import lookFringeLingerieLantana from "./assets/look-fringe-lingerie-lantana.webp";
import lookTailoredJacketMimicTokyo from "./assets/look-tailoredjacket-mimic-tokyo.webp";
import lookTailoredJacketPremiumNyc from "./assets/look-tailoredjacket-premium-nyc.webp";
import lookTailoredJacketSwimLondon from "./assets/look-tailoredjacket-swim-london.webp";
import lookTailoredJacketLingeriePalmBeach from "./assets/look-tailoredjacket-lingerie-palmbeach.webp";
import lookRoyalberryMimicTokyo from "./assets/look-royalberry-mimic-tokyo.webp";
import lookRoyalberryPremiumParis from "./assets/look-royalberry-premium-paris.webp";
import lookRoyalberrySwimDc from "./assets/look-royalberry-swim-dc.webp";
import lookRoyalberryLingerieLakeWorth from "./assets/look-royalberry-lingerie-lakeworth.webp";
import lookStatementSkirtMimicParis from "./assets/look-statementskirt-mimic-paris.webp";
import lookStatementSkirtPremiumNyc from "./assets/look-statementskirt-premium-nyc.webp";
import lookStatementSkirtSwimTokyo from "./assets/look-statementskirt-swim-tokyo.webp";
import lookStatementSkirtLingeriePalmBeach from "./assets/look-statementskirt-lingerie-palmbeach.webp";
import lookPolkaDotsMimicDc from "./assets/look-polkadots-mimic-dc.webp";
import lookPolkaDotsPremiumLondon from "./assets/look-polkadots-premium-london.webp";
import lookPolkaDotsSwimMiami from "./assets/look-polkadots-swim-miami.webp";
import lookPolkaDotsLingerieTokyo from "./assets/look-polkadots-lingerie-tokyo.webp";
import lookLaceCrochetMimicTokyo from "./assets/look-lacecrochet-mimic-tokyo.webp";
import lookLaceCrochetPremiumParis from "./assets/look-lacecrochet-premium-paris.webp";
import lookLaceCrochetSwimNyc from "./assets/look-lacecrochet-swim-nyc.webp";
import lookLaceCrochetLingeriePalmBeach from "./assets/look-lacecrochet-lingerie-palmbeach.webp";
import lookModularMimicParis from "./assets/look-modular-mimic-paris.webp";
import lookModularPremiumSteps from "./assets/look-modular-premium-steps.webp";
import lookModularSwimColonnade from "./assets/look-modular-swim-colonnade.webp";
import lookModularLingerieTokyo from "./assets/look-modular-lingerie-tokyo.webp";
import lookOceanMimic from "./assets/look-ocean-mimic.webp";
import lookOceanPremium from "./assets/look-ocean-premium.webp";
import lookOceanSwim from "./assets/look-ocean-swim.webp";
import lookOceanLingerie from "./assets/look-ocean-lingerie.webp";
import lookDalmatianMimic from "./assets/look-dalmatian-mimic.webp";
import lookDalmatianPremium from "./assets/look-dalmatian-premium.webp";
import lookDalmatianSwim from "./assets/look-dalmatian-swim.webp";
import lookDalmatianLingerie from "./assets/look-dalmatian-lingerie.webp";
import lookRegencyMimic from "./assets/look-regency-mimic.webp";
import lookRegencyPremium from "./assets/look-regency-premium.webp";
import lookRegencySwim from "./assets/look-regency-swim.webp";
import lookRegencyLingerie from "./assets/look-regency-lingerie.webp";
import lookShellMimic from "./assets/look-shell-mimic.webp";
import lookShellPremium from "./assets/look-shell-premium.webp";
import lookShellSwim from "./assets/look-shell-swim.webp";
import lookShellLingerie from "./assets/look-shell-lingerie.webp";
import lookFancyFootworkMimic from "./assets/look-fancyfootwork-mimic.webp";
import lookFancyFootworkPremium from "./assets/look-fancyfootwork-premium.webp";
import lookFancyFootworkSwim from "./assets/look-fancyfootwork-swim.webp";
import lookFancyFootworkLingerie from "./assets/look-fancyfootwork-lingerie.webp";
import lookSoftServeMimic from "./assets/look-softserve-mimic.webp";
import lookSoftServePremium from "./assets/look-softserve-premium.webp";
import lookSoftServeSwim from "./assets/look-softserve-swim.webp";
import lookSoftServeLingerie from "./assets/look-softserve-lingerie.webp";
import lookGinghamMimic from "./assets/look-gingham-mimic.webp";
import lookGinghamPremium from "./assets/look-gingham-premium.webp";
import lookGinghamSwim from "./assets/look-gingham-swim.webp";
import lookGinghamLingerie from "./assets/look-gingham-lingerie.webp";
import lookSnazzyJeansMimic from "./assets/look-snazzyjeans-mimic.webp";
import lookSnazzyJeansPremium from "./assets/look-snazzyjeans-premium.webp";
import lookSnazzyJeansSwim from "./assets/look-snazzyjeans-swim.webp";
import lookSnazzyJeansLingerie from "./assets/look-snazzyjeans-lingerie.webp";
import lookPinStripesMimic from "./assets/look-pinstripes-mimic.webp";
import lookPinStripesPremium from "./assets/look-pinstripes-premium.webp";
import lookPinStripesSwim from "./assets/look-pinstripes-swim.webp";
import lookPinStripesLingerie from "./assets/look-pinstripes-lingerie.webp";
import lookEveningJacketMimic from "./assets/look-eveningjacket-mimic.webp";
import lookEveningJacketPremium from "./assets/look-eveningjacket-premium.webp";
import lookEveningJacketSwim from "./assets/look-eveningjacket-swim.webp";
import lookEveningJacketLingerie from "./assets/look-eveningjacket-lingerie.webp";
import lookModernRomanticismMimic from "./assets/look-modernromanticism-mimic.webp";
import lookModernRomanticismPremium from "./assets/look-modernromanticism-premium.webp";
import lookCoatedCoordMimic from "./assets/look-coatedcoord-mimic.webp";
import lookCoatedCoordPremium from "./assets/look-coatedcoord-premium.webp";
import lookShortCutsMimic from "./assets/look-shortcuts-mimic.webp";
import lookShortCutsPremium from "./assets/look-shortcuts-premium.webp";
import lookAlohaAttireMimicNyc from "./assets/look-alohaattire-mimic-nyc.webp";
import lookAlohaAttirePremiumLondon from "./assets/look-alohaattire-premium-london.webp";
import lookSkinnyScarvesPremiumMiamiBeach from "./assets/look-skinnyscarves-premium-miamibeach.webp";
import lookUnexpectedPeplumMimic from "./assets/look-unexpectedpeplum-mimic.webp";
import lookUnexpectedPeplumPremium from "./assets/look-unexpectedpeplum-premium.webp";
import lookAntiRomanceVinylMimicLondon from "./assets/look-antiromancevinyl-mimic-london.webp";
import lookAntiRomanceVinylPremiumNyc from "./assets/look-antiromancevinyl-premium-nyc.webp";
import lookScalesSequinsMimicDc from "./assets/look-scalessequins-mimic-dc.webp";
import lookScalesSequinsPremiumDubai from "./assets/look-scalessequins-premium-dubai.webp";
import refParisSatinShorts from "./assets/ref-paris-satin-shorts.webp";
import refDesertPaisley from "./assets/ref-desert-paisley.webp";
import refParisLaceBottom from "./assets/ref-paris-lace-bottom.webp";

const FIELDS = actionFields<typeof Actions>();

type Variation = ApiResponse<typeof api, "listVariations">["variations"][number];

type BaseId =
  | "shards-style"
  | "shards-two-piece"
  | "paris-lace-lingerie"
  | "desert-paisley-micro"
  | "coastal-paisley"
  | "peplum-mimic-dc"
  | "peplum-premium-lakeworth"
  | "peplum-swim-london"
  | "peplum-lingerie-dubai"
  | "equestrian-mimic-lantana"
  | "equestrian-premium-dc"
  | "equestrian-swim-london"
  | "equestrian-lingerie-dubai"
  | "ornate-mimic-dubai"
  | "ornate-premium-london"
  | "ornate-swim-nyc"
  | "ornate-lingerie-lakeworth"
  | "desert-paisley-anime"
  | "aquatic-mimic-london"
  | "aquatic-premium-dc"
  | "aquatic-swim-tokyo"
  | "aquatic-lingerie-lantana"
  | "crochet-mimic-london"
  | "crochet-premium-dc"
  | "crochet-swim-dubai"
  | "crochet-lingerie-lakeworth"
  | "drapedjersey-mimic-penthouse"
  | "drapedjersey-premium-penthouse"
  | "drapedjersey-swim-penthouse"
  | "drapedjersey-lingerie-penthouse"
  | "plaid-mimic-penthouse"
  | "plaid-premium-penthouse"
  | "plaid-lingerie-penthouse"
  | "boldbrights-mimic-penthouse"
  | "boldbrights-premium-penthouse"
  | "boldbrights-swim-penthouse"
  | "boldbrights-lingerie-penthouse"
  | "statementskirt-mimic-penthouse"
  | "statementskirt-premium-penthouse"
  | "statementskirt-swim-penthouse"
  | "statementskirt-lingerie-penthouse"
  | "waftcore-mimic-penthouse"
  | "waftcore-premium-penthouse"
  | "waftcore-swim-penthouse"
  | "clash-mimic-dc"
  | "clash-premium-palmbeach"
  | "clash-swim"
  | "clash-lingerie-london"
  | "youthquake-mimic-miami"
  | "youthquake-premium-dubai"
  | "youthquake-swim-london"
  | "youthquake-lingerie-dc"
  | "trimmings-mimic-tokyo"
  | "trimmings-premium-nyc"
  | "trimmings-swim-lantana"
  | "trimmings-lingerie-london"
  | "tuxedo-mimic-tokyo"
  | "tuxedo-premium-london"
  | "tuxedo-swim-miami"
  | "tuxedo-lingerie-nyc"
  | "aloha-mimic-nyc"
  | "aloha-premium-paris"
  | "aloha-swim-palmbeach"
  | "aloha-lingerie-tokyo"
  | "plastics-mimic"
  | "plastics-premium"
  | "plastics-swim"
  | "plastics-lingerie"
  | "gold-mimic"
  | "gold-premium"
  | "gold-swim"
  | "gold-lingerie"
  | "capri-mimic"
  | "capri-premium"
  | "capri-swim"
  | "capri-lingerie"
  | "waistchain-mimic-palmbeach"
  | "waistchain-premium-dc"
  | "waistchain-swim-paris"
  | "waistchain-lingerie-tokyo"
  | "balloon-mimic-palmbeach"
  | "balloon-premium-paris"
  | "balloon-swim-nyc"
  | "balloon-lingerie-tokyo"
  | "fringe-mimic-paris"
  | "fringe-premium-marina"
  | "fringe-swim-nyc"
  | "fringe-lingerie-lantana"
  | "tailoredjacket-mimic-tokyo"
  | "tailoredjacket-premium-nyc"
  | "tailoredjacket-swim-london"
  | "tailoredjacket-lingerie-palmbeach"
  | "royalberry-mimic-tokyo"
  | "royalberry-premium-paris"
  | "royalberry-swim-dc"
  | "royalberry-lingerie-lakeworth"
  | "statementskirt-mimic-paris"
  | "statementskirt-premium-nyc"
  | "statementskirt-swim-tokyo"
  | "statementskirt-lingerie-palmbeach"
  | "polkadots-mimic-dc"
  | "polkadots-premium-london"
  | "polkadots-swim-miami"
  | "polkadots-lingerie-tokyo"
  | "lacecrochet-mimic-tokyo"
  | "lacecrochet-premium-paris"
  | "lacecrochet-swim-nyc"
  | "lacecrochet-lingerie-palmbeach"
  | "modular-mimic-paris"
  | "modular-premium-steps"
  | "modular-swim-colonnade"
  | "modular-lingerie-tokyo"
  | "ocean-mimic"
  | "ocean-premium"
  | "ocean-swim"
  | "ocean-lingerie"
  | "dalmatian-mimic"
  | "dalmatian-premium"
  | "dalmatian-swim"
  | "dalmatian-lingerie"
  | "regency-mimic"
  | "regency-premium"
  | "regency-swim"
  | "regency-lingerie"
  | "shell-mimic"
  | "shell-premium"
  | "shell-swim"
  | "shell-lingerie"
  | "fancyfootwork-mimic"
  | "fancyfootwork-premium"
  | "fancyfootwork-swim"
  | "fancyfootwork-lingerie"
  | "softserve-mimic"
  | "softserve-premium"
  | "softserve-swim"
  | "softserve-lingerie"
  | "gingham-mimic"
  | "gingham-premium"
  | "gingham-swim"
  | "gingham-lingerie"
  | "snazzyjeans-mimic"
  | "snazzyjeans-premium"
  | "snazzyjeans-swim"
  | "snazzyjeans-lingerie"
  | "pinstripes-mimic"
  | "pinstripes-premium"
  | "pinstripes-swim"
  | "pinstripes-lingerie"
  | "eveningjacket-mimic"
  | "eveningjacket-premium"
  | "eveningjacket-swim"
  | "eveningjacket-lingerie"
  | "modernromanticism-mimic"
  | "modernromanticism-premium"
  | "coatedcoord-mimic"
  | "coatedcoord-premium"
  | "shortcuts-mimic"
  | "shortcuts-premium"
  | "alohaattire-mimic-nyc"
  | "alohaattire-premium-london"
  | "skinnyscarves-premium-miamibeach"
  | "unexpectedpeplum-mimic"
  | "unexpectedpeplum-premium"
  | "antiromancevinyl-mimic-london"
  | "antiromancevinyl-premium-nyc"
  | "scalessequins-mimic-dc"
  | "scalessequins-premium-dubai";

interface Look {
  id: BaseId;
  name: string;
  img: string;
  alt: string;
  pieces: string[];
  /**
   * Rail sequence, higher is newer. House rule (Dec 11 2026): latest
   * to top, in every space. The rail renders sorted by this descending,
   * so a newly railed look only needs the next number to land first,
   * wherever it is added in the list below.
   */
  railedOrder: number;
  /** Railed-with-flaw at rail time: try-on only, never a remix seed. */
  flaw?: string;
}

const IDENTITY_PIECE =
  "Identity lock: exact same face as her canonical photos, long dark wavy hair, warm tan skin, full curves at 36 to 25 to 38, gold hoops, no skin tone shift, no slimming, no tattoo, no shard earrings, no gold N, no rose pendant";

/** Fill the model name token in catalog copy from the room config. */
function fillModel(text: string): string {
  return text.replaceAll("{model}", ROOM_CONFIG.model.name);
}

const RAIL_LOOKS: Look[] = [
  {
    id: "shards-style",
    railedOrder: 1,
    name: "Shards Style",
    img: lookShardsStyle,
    alt: "{model}, long dark wavy hair and warm tan skin, in a faceted purple shard corset and shorts under a long blush pink satin coat with gold hardware, gold hoop earrings, standing in a marble Paris salon with floating purple crystal shards and green circuitry light",
    pieces: [
      "Dec 11 2026, shards style",
      "Purple shard corset and shorts, gold trim",
      "Blush pink satin coat, gold hoops",
      "Marble Paris salon, floating shards",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "shards-two-piece",
    railedOrder: 2,
    name: "Shards Two-Piece Desert",
    img: lookShardsTwoPiece,
    alt: "{model}, long dark wavy hair and warm tan skin, walking barefoot on desert sand in a faceted purple shard two-piece set with gold straps and green circuitry lines, gold hoop earrings, red rock canyon behind her",
    pieces: [
      "Dec 11 2026, shards two-piece",
      "Purple shard two-piece, gold straps",
      "Gold hoops, barefoot on sand",
      "Desert canyon, red rock",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "paris-lace-lingerie",
    railedOrder: 3,
    name: "Paris Lace Lingerie",
    img: lookParisLaceLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink floral lace bra and matching lace and satin bottom with a long blush satin robe draped off her shoulders, gold hoop earrings, standing in a bright Paris apartment with tall French windows and herringbone floors",
    pieces: [
      "Dec 11 2026, real lingerie render",
      "Blush pink floral lace set, gold hardware",
      "Blush satin robe, gold hoops",
      "Paris apartment, French windows",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "desert-paisley-micro",
    railedOrder: 4,
    name: "Desert Paisley Micro",
    img: lookDesertPaisleyMicro,
    alt: "{model}, long dark wavy hair and warm tan skin, walking barefoot on a sandy trail in a pink paisley and floral micro two-piece set with thin pink straps, gold hoop earrings, red rock desert canyon with cactus behind her",
    pieces: [
      "Dec 11 2026, micro thong, desert location",
      "Pink paisley micro two-piece",
      "Gold hoops, barefoot on the trail",
      "Red rock canyon, cactus and scrub",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "coastal-paisley",
    railedOrder: 5,
    name: "Coastal Paisley Terrace",
    img: lookCoastalPaisley,
    alt: "{model}, long dark wavy hair and warm tan skin, walking toward the camera on a coastal stone terrace in a pink paisley swim-style two-piece set with thin pink straps, gold hoop earrings and gold strappy heeled sandals, bougainvillea and a stone villa wall beside her, blue sea and rocky coast behind her",
    pieces: [
      "Dec 11 2026, fourth canonical photo, railed as a look",
      "Pink paisley two-piece, thin pink straps",
      "Gold hoops, gold strappy heels",
      "Coastal stone terrace, bougainvillea, blue sea",
      IDENTITY_PIECE,
    ],
  },
  {
    // Unexpected Peplums, Dec 11 2026 20:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    id: "peplum-mimic-dc",
    railedOrder: 9,
    name: "Peplum Mimic DC",
    img: lookPeplumMimicDc,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink paisley-embroidered peplum blouse with a flared waist hem and terracotta straight-leg trousers with gold hardware, gold hoop earrings and bronze pointed heels, standing beside a glass facade in Washington DC at night with city lights behind her",
    pieces: [
      "Dec 11 2026 20:00, Unexpected Peplums mimic",
      "Blush paisley peplum blouse, flared waist hem",
      "Terracotta trousers, gold hoops",
      "Washington DC glass facade at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "peplum-premium-lakeworth",
    railedOrder: 8,
    name: "Peplum Premium Lake Worth",
    img: lookPeplumPremiumLakeworth,
    alt: "{model}, long dark wavy hair and warm tan skin, in a purple paisley brocade peplum jacket with gold clasps worn open over a blush pink lace bralette and blush satin shorts, gold hoop earrings and black strappy heels, one hand in her hair on a rooftop terrace above the water at Lake Worth Pier at night",
    pieces: [
      "Dec 11 2026 20:00, Unexpected Peplums premium",
      "Purple paisley peplum jacket per compiled hex, not the blush pink brief",
      "Blush lace bralette and satin shorts, gold hoops",
      "Lake Worth Pier rooftop terrace at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "peplum-swim-london",
    railedOrder: 7,
    name: "Peplum Swim London",
    img: lookPeplumSwimLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, waist-up in a blush pink paisley swim-style two-piece top with gold trim and a flared peplum waist hem, gold hoop earrings, looking off camera on a London rooftop terrace at night with the lit skyline behind her",
    flaw: "waist-up portrait framing, two-piece bottom not visible in frame",
    pieces: [
      "Dec 11 2026 20:00, Unexpected Peplums swim",
      "Blush paisley peplum two-piece top, gold trim",
      "Gold hoops, waist-up framing",
      "London rooftop terrace at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "peplum-lingerie-dubai",
    railedOrder: 6,
    name: "Peplum Lingerie Dubai",
    img: lookPeplumLingerieDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, waist-up in a blush pink lace and satin peplum corset top with paisley embroidery and gold hardware, gold hoop earrings, looking off camera in a Dubai hotel porte-cochere at night with gold lantern light and the lit skyline behind her",
    flaw: "waist-up portrait framing, two-piece bottom not visible in frame",
    pieces: [
      "Dec 11 2026 20:00, Unexpected Peplums lingerie",
      "Blush lace and satin peplum corset, gold hardware",
      "Gold hoops, waist-up framing",
      "Dubai hotel porte-cochere at night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Equestrian coded, Dec 11 2026 22:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    id: "equestrian-mimic-lantana",
    railedOrder: 13,
    name: "Equestrian Mimic Lantana",
    img: lookEquestrianMimicLantana,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed in a terracotta tailored equestrian riding jacket with gold buttons over a blush pink paisley shirt, warm desert riding trousers tucked into tall polished brown leather boots, gold hoop earrings, standing on a rain-wet beach street in Lantana at night with lit shopfronts, palm trees and a lit pier behind her",
    pieces: [
      "Dec 11 2026 22:00, equestrian coded mimic",
      "Terracotta riding jacket, blush paisley shirt",
      "Desert trousers, tall brown boots, gold hoops",
      "Lantana beach street at night, wet pavement",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "equestrian-premium-dc",
    railedOrder: 12,
    name: "Equestrian Premium DC",
    img: lookEquestrianPremiumDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip and one hand in her hair, in a deep purple velvet paisley embroidered riding jacket with gold bit hardware over blush pink satin lace shorts and tall polished brown boots, gold hoop earrings, standing on a rain-wet Washington DC street at night with colored reflections on the pavement",
    flaw: "deep purple dominant base with green piping, palette drift from locked blush terracotta desert tones",
    pieces: [
      "Dec 11 2026 22:00, equestrian coded premium",
      "Deep purple paisley riding jacket, gold bit hardware",
      "Blush satin lace shorts, tall boots, gold hoops",
      "Washington DC street at night, wet pavement",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "equestrian-swim-london",
    railedOrder: 11,
    name: "Equestrian Swim London",
    img: lookEquestrianSwimLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, walking toward the camera in a terracotta and blush pink paisley swim-style two-piece set with thin straps and gold equestrian bit hardware, gold hoop earrings and gold strappy heels, on a London pavement at night beside a glass facade with lit stone buildings behind her",
    pieces: [
      "Dec 11 2026 22:00, equestrian coded swim",
      "Terracotta and blush paisley two-piece, gold bit hardware",
      "Gold hoops, gold strappy heels",
      "London glass facade pavement at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "equestrian-lingerie-dubai",
    railedOrder: 10,
    name: "Equestrian Lingerie Dubai",
    img: lookEquestrianLingerieDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands raised behind her head, in a deep purple lace and satin set with paisley embroidery, satin shorts and gold bit hardware under a long blush pink satin robe worn open, gold hoop earrings, standing on a palm-lined Dubai boulevard at sunrise",
    flaw: "deep purple dominant set instead of blush pink, palette drift",
    pieces: [
      "Dec 11 2026 22:00, equestrian coded lingerie",
      "Deep purple lace and satin set, gold bit hardware",
      "Blush satin robe, gold hoops",
      "Dubai palm boulevard at sunrise",
      IDENTITY_PIECE,
    ],
  },
  {
    // Ornate embellished, Dec 12 2026 00:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    id: "ornate-mimic-dubai",
    railedOrder: 17,
    name: "Ornate Mimic Dubai",
    img: lookOrnateMimicDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, in a terracotta tailored satin dress with blush pink and magenta paisley embroidery, beaded floral applique, gold buttons and gold braided waist trim, gold hoop earrings and gold strappy heels, standing on wide sunlit stone steps in Dubai with palm trees and city towers behind her",
    pieces: [
      "Dec 12 2026 00:00, ornate embellished mimic",
      "Terracotta satin dress, paisley embroidery, beaded applique",
      "Gold buttons and trim, gold hoops, gold strappy heels",
      "Dubai stone steps in daylight, palms and towers",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "ornate-premium-london",
    railedOrder: 16,
    name: "Ornate Premium London",
    img: lookOrnatePremiumLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, both arms extended to her sides, in a deep purple satin long wrap dress with ornate paisley embroidery, teal green floral embellishment and gold trim, gold hoop earrings and black strappy heels, standing on a rain-wet London street at night with lit shopfronts, a bus and a taxi behind her",
    flaw: "purple and green palette drift dominant, background signage lettering",
    pieces: [
      "Dec 12 2026 00:00, ornate embellished premium",
      "Deep purple satin long dress, teal green floral embellishment",
      "Gold trim and buttons, gold hoops, black strappy heels",
      "London street at night, wet pavement, signage in frame",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "ornate-swim-nyc",
    railedOrder: 15,
    name: "Ornate Swim NYC",
    img: lookOrnateSwimNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised to her hair, in a magenta pink swim-style two-piece set with ornate paisley and floral embellishment, gold trim and gold hardware, gold hoop earrings and black strappy heels, standing on a rain-wet New York City street at night with lit shopfronts and fire escapes behind her",
    pieces: [
      "Dec 12 2026 00:00, ornate embellished swim",
      "Magenta pink two-piece, paisley and floral embellishment",
      "Gold trim and hardware, gold hoops, black strappy heels",
      "New York City street at night, wet pavement",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "ornate-lingerie-lakeworth",
    railedOrder: 14,
    name: "Ornate Lingerie Lake Worth",
    img: lookOrnateLingerieLakeworth,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone and one leg crossed in front, in a purple and magenta satin and lace set with gold paisley embroidery and satin shorts under a long purple satin robe worn open, gold hoop earrings and purple heels, standing under a stone porte-cochere at Lake Worth Pier at night with lantern light and dark water behind her",
    flaw: "purple palette drift dominant, background sign lettering",
    pieces: [
      "Dec 12 2026 00:00, ornate embellished lingerie",
      "Purple and magenta satin and lace set, gold paisley embroidery",
      "Purple satin robe, gold hoops, purple heels",
      "Lake Worth Pier porte-cochere at night, sign in frame",
      IDENTITY_PIECE,
    ],
  },
  {
    // Owner upload Dec 12 2026, railed the same night:
    // anime style model look in the desert canyon. Visual gate against her
    // canonical photos: long dark wavy hair, warm tan skin, pink
    // paisley two-piece, gold studs and a belly piercing, no crossed
    // identity, so no flaw tag and the look is remix-seedable. The
    // uploaded image is railed exact, byte for byte.
    id: "desert-paisley-anime",
    railedOrder: 18,
    name: "Desert Paisley Anime",
    img: lookDesertPaisleyAnime,
    alt: "Anime style {model}, long dark wavy hair and warm tan skin, in a pink paisley swim-style two-piece set with thin pink straps, gold stud earrings and a belly piercing, standing in a sunlit desert canyon with red rock formations and desert scrub behind her",
    pieces: [
      "Dec 12 2026, anime style, owner upload",
      "Pink paisley swim-style two-piece, thin pink straps",
      "Gold studs, belly piercing",
      "Desert canyon, red rock formations",
      IDENTITY_PIECE,
    ],
  },
  {
    // Aquatic blue-green, Dec 12 2026 02:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    // Identity PASS, railed with flaw, never a remix seed.
    id: "aquatic-mimic-london",
    railedOrder: 22,
    name: "Aquatic Mimic London",
    img: lookAquaticMimicLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collar, in a terracotta tailored long coat dress with blush pink and pearl aqua paisley panels, gold buckles and gold strappy heels, gold hoop earrings, standing on a rain-wet London street at dusk with lit shopfronts and signage behind her",
    flaw: "background signage text, coat obscures hip line, silhouette slimmer",
    pieces: [
      "Dec 12 2026 02:00, aquatic blue-green mimic",
      "Terracotta coat dress, blush and pearl aqua paisley panels",
      "Gold buckles, gold hoops, gold strappy heels",
      "London street at dusk, wet pavement, signage in frame",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "aquatic-premium-dc",
    railedOrder: 21,
    name: "Aquatic Premium DC",
    img: lookAquaticPremiumDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair, in a deep purple satin long dress with blush pink lace, an aqua paisley panel, a gold belt and gold hardware, gold hoop earrings and gold heels, walking under a stone arcade in Washington DC at night",
    flaw: "deep purple palette drift, not {model} base palette",
    pieces: [
      "Dec 12 2026 02:00, aquatic blue-green premium",
      "Deep purple satin long dress, blush lace, aqua paisley panel",
      "Gold belt and hardware, gold hoops, gold heels",
      "Washington DC stone arcade at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "aquatic-swim-tokyo",
    railedOrder: 20,
    name: "Aquatic Swim Tokyo",
    img: lookAquaticSwimTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised overhead, in a blue and lilac paisley swim-style two-piece set with thin straps, a high-cut leg and gold hardware, gold hoop earrings and gold heels, standing on a tree-lined Tokyo street at sunset with signage behind her",
    flaw: "background signage text, blush pink displaced by blue and lilac",
    pieces: [
      "Dec 12 2026 02:00, aquatic blue-green swim",
      "Blue and lilac paisley two-piece, gold hardware",
      "Gold hoops, gold heels",
      "Tokyo tree-lined street at sunset, signage in frame",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "aquatic-lingerie-lantana",
    railedOrder: 19,
    name: "Aquatic Lingerie Lantana",
    img: lookAquaticLingerieLantana,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head, in a dark navy purple satin bra and shorts set with aqua and blush paisley lace trim and gold hardware, gold hoop earrings and black and gold heels, standing on a glass-fronted promenade in Lantana at night with palm trees behind her",
    flaw: "dark navy purple palette drift, faint background signage",
    pieces: [
      "Dec 12 2026 02:00, aquatic blue-green lingerie",
      "Dark navy purple satin set, aqua and blush paisley lace",
      "Gold hardware, gold hoops, black and gold heels",
      "Lantana glass promenade at night, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // Crochet textures, Dec 12 2026 04:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    // Visual gate PASS against her canonical photos, clean, seedable.
    id: "crochet-mimic-london",
    railedOrder: 26,
    name: "Crochet Mimic London",
    img: lookCrochetMimicLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised, in a blush pink fine crochet lace midi dress with terracotta granny square panels, chunky loop trim, gold buttons and blush pointed heels with gold ankle chains, gold hoop earrings, standing on a London waterfront boardwalk with the river and Tower Bridge behind her",
    pieces: [
      "Dec 12 2026 04:00, crochet textures mimic",
      "Blush pink crochet lace dress, terracotta granny squares",
      "Chunky loop trim, gold buttons, gold hoops",
      "London waterfront boardwalk, daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "crochet-premium-dc",
    railedOrder: 25,
    name: "Crochet Premium DC",
    img: lookCrochetPremiumDc,
    alt: "{model}, long dark wavy hair and warm tan skin, hands behind her back, in a long purple crochet dress with green and terracotta granny square panels, gold buttons, a gold belt and gold heeled mules, gold hoop earrings, standing beside a glass facade in Washington DC at night with the lit Capitol dome behind her",
    flaw: "purple dominant with green accents off blush terracotta boho base",
    pieces: [
      "Dec 12 2026 04:00, crochet textures premium",
      "Purple crochet long dress, green granny square accents",
      "Gold buttons and belt, gold hoops, gold mules",
      "Washington DC glass facade at night",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "crochet-swim-dubai",
    railedOrder: 24,
    name: "Crochet Swim Dubai",
    img: lookCrochetSwimDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands raised to her hair and straps, in a peach, yellow and soft green crochet granny square swim-style two-piece set with thin straps, a high-cut leg and gold hardware, gold hoop earrings and gold heeled sandals, standing in a sunlit Dubai plaza with palm trees and towers behind her",
    pieces: [
      "Dec 12 2026 04:00, crochet textures swim",
      "Peach and yellow crochet two-piece, granny square texture",
      "Gold hardware, gold hoops, gold heeled sandals",
      "Dubai plaza, daylight, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "crochet-lingerie-lakeworth",
    railedOrder: 23,
    name: "Crochet Lingerie Lake Worth",
    img: lookCrochetLingerieLakeworth,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair, in a blush pink floral lace and satin set with purple and green lace trim, satin shorts, a long blush satin robe with purple lace edging draped off one shoulder and blush heeled sandals, gold hoop earrings and a belly piercing, standing on a Lake Worth marina boardwalk at night with moored boats behind her",
    flaw: "purple and green lace trim palette drift, crochet motif weak",
    pieces: [
      "Dec 12 2026 04:00, crochet textures lingerie",
      "Blush lace and satin set, purple and green lace trim",
      "Satin shorts, blush satin robe, gold hoops",
      "Lake Worth marina boardwalk at night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Draped jersey soft drapery SS27, Dec 12 2026 06:00, mimic slot.
    // Railed at the head of the rail in run order: mimic, premium,
    // swim, lingerie. Visual gate PASS against her canonical photos,
    // clean, seedable.
    id: "drapedjersey-mimic-penthouse",
    railedOrder: 30,
    name: "Draped Jersey Mimic Penthouse",
    img: lookDrapedJerseyMimicPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair, in a terracotta one-shoulder draped jersey dress with blush pink paisley draped panels, asymmetric pleating, a wrap waist and gold shoulder hardware, gold hoop earrings and gold strappy heels, standing on uplight stone steps on a penthouse terrace at night with city lights behind her",
    pieces: [
      "Dec 12 2026 06:00, draped jersey soft drapery mimic",
      "Terracotta one-shoulder draped jersey dress, blush paisley panels",
      "Asymmetric pleating, gold shoulder hardware, gold hoops",
      "Penthouse terrace stone steps at night, uplights",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "drapedjersey-premium-penthouse",
    railedOrder: 29,
    name: "Draped Jersey Premium Penthouse",
    img: lookDrapedJerseyPremiumPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides, in a purple one-shoulder draped jersey gown with green floral embroidery, paisley panels, blush lace edging, a terracotta pleated panel and gold shoulder hardware, gold hoop earrings and gold heels, standing on a rooftop penthouse terrace at night with string lights and city lights behind her",
    flaw: "purple dominant palette drift against {model} lock, green floral embroidery",
    pieces: [
      "Dec 12 2026 06:00, draped jersey soft drapery premium",
      "Purple draped jersey gown, green floral embroidery, paisley panels",
      "Blush lace edging, terracotta pleated panel, gold hardware, gold hoops",
      "Rooftop penthouse terrace at night, string lights",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "drapedjersey-swim-penthouse",
    railedOrder: 28,
    name: "Draped Jersey Swim Penthouse",
    img: lookDrapedJerseySwimPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, hands at her waist, in a blush pink and brown draped paisley swim-style two-piece set with a wrap top, thin strap, high-cut leg and gold hardware, gold hoop earrings, a belly piercing and gold heeled sandals, standing before a penthouse window at night with city lights behind her",
    pieces: [
      "Dec 12 2026 06:00, draped jersey soft drapery swim",
      "Blush and brown draped paisley two-piece, wrap top",
      "Gold hardware, gold hoops, gold heeled sandals",
      "Penthouse window at night, city lights",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "drapedjersey-lingerie-penthouse",
    railedOrder: 27,
    name: "Draped Jersey Lingerie Penthouse",
    img: lookDrapedJerseyLingeriePenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand holding her wrap, in a navy and burgundy satin set with paisley draped detail, lace trim, satin shorts, a burgundy paisley wrap and gold hardware, gold hoop earrings, a belly piercing and navy heeled sandals, standing under a hotel porte-cochere at night with gold lanterns behind her",
    flaw: "navy burgundy palette drift, reads as satin sleep set",
    pieces: [
      "Dec 12 2026 06:00, draped jersey soft drapery lingerie",
      "Navy and burgundy satin set, paisley drape, lace trim",
      "Satin shorts, burgundy paisley wrap, gold hardware, gold hoops",
      "Hotel porte-cochere at night, gold lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Mad for Plaid SS27, Dec 12 2026 08:00, mimic slot. Railed at
    // the head of the rail in run order: mimic, premium, lingerie.
    // The swim slot could not generate this run, so three looks rail.
    // Visual gate PASS against her canonical photos, clean, seedable.
    id: "plaid-mimic-penthouse",
    railedOrder: 33,
    name: "Plaid Mimic Penthouse",
    img: lookPlaidMimicPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised in a wave, in a soft cream silk blouse with gold buttons tucked into a knee-length blush and red plaid skirt with a slim belt and gold hardware, small gold hoop earrings and gold heels, standing on a penthouse terrace at night with string lights and city lights behind her",
    pieces: [
      "Dec 12 2026 08:00, mad for plaid mimic",
      "Cream silk blouse, knee-length blush and red plaid skirt",
      "Slim belt, gold hardware, gold hoops, gold heels",
      "Penthouse terrace at night, string lights",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "plaid-premium-penthouse",
    railedOrder: 32,
    name: "Plaid Premium Penthouse",
    img: lookPlaidPremiumPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms raised overhead, in a blush pink lace paisley bodice with floral embroidery and a long terracotta plaid silk skirt with gold embroidery, gold buckles and gold hardware, gold hoop earrings and gold heeled sandals, standing under a hotel porte-cochere at night with gold lanterns behind her",
    pieces: [
      "Dec 12 2026 08:00, mad for plaid premium",
      "Blush lace paisley bodice, terracotta plaid silk skirt",
      "Gold embroidery, gold buckles, gold hoops, gold heels",
      "Hotel porte-cochere at night, gold lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "plaid-lingerie-penthouse",
    railedOrder: 31,
    name: "Plaid Lingerie Penthouse",
    img: lookPlaidLingeriePenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair, in a blush pink lace and satin set with terracotta plaid silk panels, lace trim, satin shorts, gold hardware and a matching long satin robe with plaid trim, a gold hoop earring, a belly piercing and gold heeled sandals, standing in a covered stone arcade at night with lanterns behind her",
    pieces: [
      "Dec 12 2026 08:00, mad for plaid lingerie",
      "Blush lace and satin set, terracotta plaid silk panels",
      "Satin shorts, matching satin robe, gold hardware, gold hoops",
      "Covered stone arcade at night, lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Bold brights, Dec 12 2026 10:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    // Visual gate PASS against her canonical photos, clean, seedable.
    id: "boldbrights-mimic-penthouse",
    railedOrder: 37,
    name: "Bold Brights Mimic Penthouse",
    img: lookBoldBrightsMimicPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms folded low, in a terracotta, blush pink and marigold orange color block silk wrap dress with a collar, gold piping, a belt with a gold buckle and gold hardware, small gold hoop earrings and gold heeled sandals, standing on a marina boardwalk terrace at night with string lights, olive trees and boats behind her",
    pieces: [
      "Dec 12 2026 10:00, bold brights mimic",
      "Terracotta, blush and marigold color block silk wrap dress",
      "Gold piping, belt, gold hardware, gold hoops, gold heels",
      "Marina boardwalk terrace at night, string lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Bold brights premium: purple satin panels as a base color,
    // outside her blush and terracotta palette. Railed with flaw,
    // try-on only, remix disabled, never a seed.
    id: "boldbrights-premium-penthouse",
    railedOrder: 36,
    name: "Bold Brights Premium Penthouse",
    img: lookBoldBrightsPremiumPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip, in a blush pink lace bodice dress with purple satin side panels, terracotta paisley panels, gold buckles and gold hardware, gold hoop earrings and gold heeled sandals, standing on a penthouse rooftop terrace at night with string lights, potted olive trees and city lights behind her",
    pieces: [
      "Dec 12 2026 10:00, bold brights premium",
      "Blush lace bodice, purple satin panels, terracotta paisley",
      "Gold buckles, gold hardware, gold hoops, gold heels",
      "Penthouse rooftop terrace at night, string lights",
      IDENTITY_PIECE,
    ],
    flaw: "purple satin panels as base outside blush and terracotta palette",
  },
  {
    id: "boldbrights-swim-penthouse",
    railedOrder: 35,
    name: "Bold Brights Swim Penthouse",
    img: lookBoldBrightsSwimPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised behind her head, in a bold pink, magenta and orange color block swim-style two-piece with gold hardware, gold hoop earrings, a belly piercing and gold heeled sandals, standing on lit stone steps at a penthouse terrace at night with city lights behind her",
    pieces: [
      "Dec 12 2026 10:00, bold brights swim",
      "Bold pink, magenta and orange color block two-piece",
      "Gold hardware, gold hoops, gold heels",
      "Penthouse stone steps at night, warm step lights",
      IDENTITY_PIECE,
    ],
  },
  {
    id: "boldbrights-lingerie-penthouse",
    railedOrder: 34,
    name: "Bold Brights Lingerie Penthouse",
    img: lookBoldBrightsLingeriePenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides, in a blush pink satin set with terracotta and marigold gold floral lace, satin shorts, a long matching satin robe with lace trim, gold earrings and gold heeled pumps, standing on the stone steps of a hotel entrance at night with a brass revolving door and lanterns behind her",
    pieces: [
      "Dec 12 2026 10:00, bold brights lingerie",
      "Blush satin set, terracotta and marigold gold lace",
      "Satin shorts, long satin robe, gold earrings, gold heels",
      "Hotel entrance at night, brass revolving door",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt, Dec 12 2026 12:00, mimic slot. Railed at the
    // head of the rail in run order: mimic, premium, swim, lingerie.
    // Visual gate PASS against her canonical photos, clean, seedable.
    id: "statementskirt-mimic-penthouse",
    railedOrder: 41,
    name: "Statement Skirt Mimic Penthouse",
    img: lookStatementSkirtMimicPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair, in a fitted terracotta ribbed knit top and a blush pink pleated knee-length A-line skirt with lace floral overlay, gold buckles and gold hardware, gold hoop earrings, standing on a rain-wet city street at night with lit shopfronts behind her",
    pieces: [
      "Dec 12 2026 12:00, statement skirt mimic",
      "Terracotta knit top, blush pleated lace floral skirt",
      "Gold buckles, gold hardware, gold hoops",
      "Rain-wet city street at night, lit shopfronts",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt premium: purple flowers and green embroidery at
    // the hem, outside her blush terracotta boho palette. Railed with
    // flaw, try-on only, remix disabled, never a seed.
    id: "statementskirt-premium-penthouse",
    railedOrder: 40,
    name: "Statement Skirt Premium Penthouse",
    img: lookStatementSkirtPremiumPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms extended to her sides with legs apart on stone steps, in a terracotta ribbed knit top with gold buttons and a blush pink pleated satin knee-length skirt with gold hardware and purple flower and green embroidery at the hem, gold hoop earrings and gold heeled sandals, standing on lit stone steps at night with city buildings behind her",
    pieces: [
      "Dec 12 2026 12:00, statement skirt premium",
      "Terracotta knit top, blush pleated satin skirt",
      "Gold buttons, gold hardware, gold hoops, gold heels",
      "Lit stone steps at night, city buildings",
      IDENTITY_PIECE,
    ],
    flaw: "purple flowers and green embroidery at hem outside blush terracotta boho palette",
  },
  {
    id: "statementskirt-swim-penthouse",
    railedOrder: 39,
    name: "Statement Skirt Swim Penthouse",
    img: lookStatementSkirtSwimPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised behind her head, in a blush pink and terracotta color block swim-style two-piece with thin straps, floral trim, gold trim and gold hardware, gold hoop earrings and gold heeled sandals, walking on a brick city sidewalk at night with globe lights and shopfronts behind her",
    pieces: [
      "Dec 12 2026 12:00, statement skirt swim",
      "Blush and terracotta color block two-piece",
      "Gold trim, gold hardware, gold hoops, gold heels",
      "Brick city sidewalk at night, globe lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt lingerie: garment substitution, a lace bra top
    // with a purple cardigan and purple pleated skirt instead of a
    // lace satin lingerie set, purple and green outside her palette.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "statementskirt-lingerie-penthouse",
    railedOrder: 38,
    name: "Statement Skirt Lingerie Penthouse",
    img: lookStatementSkirtLingeriePenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms folded low, in a blush and terracotta lace bra top with a purple knit cardigan slipped off one shoulder and a purple pleated knee-length skirt with terracotta lace and green beadwork, gold hoop earrings and blush heeled sandals, standing on a marina boardwalk at night with boats and string lights behind her",
    pieces: [
      "Dec 12 2026 12:00, statement skirt lingerie",
      "Blush terracotta lace bra top, purple cardigan and skirt",
      "Gold hardware, gold hoops, blush heels",
      "Marina boardwalk at night, boats, string lights",
      IDENTITY_PIECE,
    ],
    flaw: "garment substitution lace bra top with purple cardigan and purple pleated skirt not lace satin lingerie set, purple and green outside palette",
  },
  {
    // Waftcore, Dec 12 2026 14:00, mimic slot. Railed at the head
    // of the rail in run order: mimic, premium, swim. The lingerie
    // slot could not generate, so no placeholder stands in for it.
    // Visual gate PASS against her canonical photos, clean, seedable.
    id: "waftcore-mimic-penthouse",
    railedOrder: 44,
    name: "Waftcore Mimic Penthouse",
    img: lookWaftcoreMimicPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair, in a blush pink layered chiffon and organza dress with billowing sheer sleeves, paisley floral embroidery, gold buttons and gold hardware over an opaque pink underlayer, gold hoop earrings and gold heeled sandals, standing on a marina boardwalk at night with boats, lanterns and city lights behind her",
    pieces: [
      "Dec 12 2026 14:00, waftcore mimic",
      "Blush layered chiffon organza dress, paisley floral embroidery",
      "Gold buttons, gold hardware, gold hoops, gold heels",
      "Marina boardwalk at night, boats, lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Waftcore premium v2: purple dominant base, blush not
    // dominant, drift from her locked blush and terracotta palette.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "waftcore-premium-penthouse",
    railedOrder: 43,
    name: "Waftcore Premium Penthouse",
    img: lookWaftcorePremiumPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed in front of her, in a purple dominant layered chiffon waftcore dress with blush lace panels, terracotta paisley panels, paisley floral embroidery, a gold hardware belt, gold hoop earrings and purple heeled sandals, standing under a hotel porte-cochere at night with hanging lanterns and a cobblestone street behind her",
    pieces: [
      "Dec 12 2026 14:00, waftcore premium",
      "Purple layered chiffon dress, blush lace, terracotta paisley",
      "Gold hardware belt, gold hoops, purple heels",
      "Hotel porte-cochere at night, hanging lanterns",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant base drift from locked blush and terracotta palette",
  },
  {
    id: "waftcore-swim-penthouse",
    railedOrder: 42,
    name: "Waftcore Swim Penthouse",
    img: lookWaftcoreSwimPenthouse,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised overhead with a floaty chiffon wrap panel draped from it, in a blush and terracotta swim-style two-piece with aqua paisley floral panels, gold trim and gold hardware, a gold hoop earring, a belly piercing and gold heeled sandals, standing on lit stone steps at night with city lights behind her",
    pieces: [
      "Dec 12 2026 14:00, waftcore swim",
      "Blush terracotta two-piece, aqua paisley panels, chiffon wrap",
      "Gold trim, gold hardware, gold hoops, gold heels",
      "Lit stone steps at night, city lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Clash-conscious mixed patterns, Dec 12 2026 16:00, mimic
    // slot. Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate PASS against her
    // canonical photos, clean, seedable.
    id: "clash-mimic-dc",
    railedOrder: 48,
    name: "Clash Mimic DC",
    img: lookClashMimicDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and the other arm folded across her waist, in a tailored clash coat dress of blush pink floral, red plaid and navy paisley panels with gold trim and gold buttons, gold hoop earrings and nude pointed heels with gold buckles, standing on marble steps in Washington DC in golden daylight with the Capitol dome behind her",
    pieces: [
      "Dec 12 2026 16:00, clash mimic",
      "Blush floral, red plaid, navy paisley clash coat dress",
      "Gold trim, gold buttons, gold hoops, nude heels",
      "Washington DC marble steps, golden daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Clash premium: readable background sign text in frame.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "clash-premium-palmbeach",
    railedOrder: 47,
    name: "Clash Premium Palm Beach",
    img: lookClashPremiumPalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand resting on her skirt, in a blush pink lace and satin floral dress with terracotta plaid panels, paisley embroidery, a gold buckle belt and gold buttons, gold hoop earrings, standing on a Palm Beach waterfront boardwalk at sunset with yachts, palm trees and a readable background sign behind her",
    pieces: [
      "Dec 12 2026 16:00, clash premium",
      "Blush lace satin floral dress, terracotta plaid panels",
      "Gold buckle belt, gold buttons, gold hoops",
      "Palm Beach waterfront boardwalk at sunset",
      IDENTITY_PIECE,
    ],
    flaw: "readable background sign text",
  },
  {
    id: "clash-swim",
    railedOrder: 46,
    name: "Clash Swim",
    img: lookClashSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands raised to her shoulders, in a blush floral and red plaid color block swim-style two-piece with paisley panels, thin straps, high-cut leg, gold trim and gold hardware, gold hoop earrings and gold strappy heeled sandals, standing on a lit waterfront promenade at night with palm trees and city lights behind her",
    pieces: [
      "Dec 12 2026 16:00, clash swim",
      "Blush floral, red plaid two-piece, paisley panels",
      "Gold trim, gold hardware, gold hoops, gold heels",
      "Waterfront promenade at night, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // Clash lingerie v2: satin shorts and a long open robe over
    // the lace set instead of a plain brief set alone. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "clash-lingerie-london",
    railedOrder: 45,
    name: "Clash Lingerie London",
    img: lookClashLingerieLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair, in a blush pink floral lace set with terracotta plaid ribbon detail, satin shorts and a long open blush satin robe with plaid trim, gold hardware, gold hoop earrings, a belly piercing and blush heeled pumps, standing under a covered London marina walkway at dusk with boats and wet cobblestones behind her",
    pieces: [
      "Dec 12 2026 16:00, clash lingerie",
      "Blush floral lace set, terracotta plaid ribbon, satin shorts",
      "Long open satin robe, gold hardware, gold hoops",
      "Covered London marina walkway at dusk",
      IDENTITY_PIECE,
    ],
    flaw: "satin shorts and long open robe instead of plain brief set alone",
  },
  {
    // Youthquake SS27 A-line, Dec 12 2026 18:00, mimic slot.
    // Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate PASS against her
    // canonical photos, clean, seedable.
    id: "youthquake-mimic-miami",
    railedOrder: 52,
    name: "Youthquake Mimic Miami",
    img: lookYouthquakeMimicMiami,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm folded across her waist and the other hand resting on her thigh, in a sleeveless blush cream A-line mini dress with a red paisley side panel, black piping and gold buttons, gold hoop earrings, standing under a Miami hotel porte-cochere at night with hanging lanterns, palm trees and wet stone paving behind her",
    pieces: [
      "Dec 12 2026 18:00, youthquake mimic",
      "Blush cream A-line mini dress, red paisley side panel",
      "Black piping, gold buttons, gold hoops",
      "Miami hotel porte-cochere at night, lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Youthquake premium: vivid purple dominant off her blush
    // and terracotta base. Railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "youthquake-premium-dubai",
    railedOrder: 51,
    name: "Youthquake Premium Dubai",
    img: lookYouthquakePremiumDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised in a wave, in a vivid purple A-line dress with blush pink lace, terracotta satin panels, paisley and green floral embroidery and gold buttons, gold hoop earrings and gold heeled sandals, standing under a Dubai covered stone arcade at night with hanging lanterns and a lit skyline behind her",
    pieces: [
      "Dec 12 2026 18:00, youthquake premium",
      "Vivid purple A-line dress, blush lace, terracotta panels",
      "Paisley and green floral embroidery, gold buttons, gold hoops",
      "Dubai covered arcade at night, lanterns",
      IDENTITY_PIECE,
    ],
    flaw: "vivid purple dominant off blush terracotta base",
  },
  {
    // Youthquake swim: background signage text in frame.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "youthquake-swim-london",
    railedOrder: 50,
    name: "Youthquake Swim London",
    img: lookYouthquakeSwimLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm folded across her waist and legs crossed, in a pink and red paisley color block swim-style two-piece with thin straps, a high-cut leg, gold trim and gold hardware, gold hoop earrings and gold heeled sandals, standing on a rain-wet London street at night with legible pub and bar signage behind her",
    pieces: [
      "Dec 12 2026 18:00, youthquake swim",
      "Pink and red paisley color block two-piece",
      "Gold trim, gold hardware, gold hoops, gold heels",
      "London wet pavement at night, pub signage",
      IDENTITY_PIECE,
    ],
    flaw: "background signage text",
  },
  {
    // Youthquake lingerie: purple satin dominant off her
    // palette. Railed with flaw, try-on only, remix disabled,
    // never a seed.
    id: "youthquake-lingerie-dc",
    railedOrder: 49,
    name: "Youthquake Lingerie DC",
    img: lookYouthquakeLingerieDc,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head and legs crossed, in a purple satin lace set with floral lace, thin straps, satin shorts and gold hardware, gold hoop earrings, a belly piercing and purple heeled sandals, standing on Washington DC stone steps at dusk with lit columns behind her",
    pieces: [
      "Dec 12 2026 18:00, youthquake lingerie",
      "Purple satin lace set, floral lace, satin shorts",
      "Gold hardware, gold hoops, purple heels",
      "Washington DC stone steps at dusk",
      IDENTITY_PIECE,
    ],
    flaw: "purple satin dominant off palette",
  },
  {
    // All the trimmings embellished SS27, Dec 12 2026 20:00,
    // mimic slot. Railed at the head of the rail in run order:
    // mimic, premium, swim, lingerie. Visual gate PASS against
    // her canonical photos, clean, seedable.
    id: "trimmings-mimic-tokyo",
    railedOrder: 56,
    name: "Trimmings Mimic Tokyo",
    img: lookTrimmingsMimicTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair and legs crossed, in an open terracotta embellished jacket with blush floral applique, feather fringe and gold buttons over a blush lace corset top and blush satin lace shorts, gold hoop earrings and blush heeled mules, standing on Tokyo stone steps in daylight with trees and city buildings behind her",
    pieces: [
      "Dec 12 2026 20:00, all the trimmings mimic",
      "Terracotta embellished jacket, blush floral applique, fringe",
      "Blush lace corset, satin lace shorts, gold buttons, gold hoops",
      "Tokyo stone steps in daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Trimmings premium: purple dominant jacket off her blush
    // and terracotta base. Railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "trimmings-premium-nyc",
    railedOrder: 55,
    name: "Trimmings Premium NYC",
    img: lookTrimmingsPremiumNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip and the other arm extended to the side in a wide stance, in an open purple satin embellished jacket with floral beadwork, gold trim and fringe over a blush lace corset top and blush satin lace shorts, gold hoop earrings and purple heeled sandals, standing on a New York City marina boardwalk at night with moored boats and a lit skyline behind her",
    pieces: [
      "Dec 12 2026 20:00, all the trimmings premium",
      "Purple embellished satin jacket, floral beadwork, fringe",
      "Blush lace corset, satin lace shorts, gold trim, gold hoops",
      "NYC marina boardwalk at night",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant jacket off blush terracotta base",
  },
  {
    // Trimmings swim: background signage text in frame.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "trimmings-swim-lantana",
    railedOrder: 54,
    name: "Trimmings Swim Lantana",
    img: lookTrimmingsSwimLantana,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised into her hair and legs crossed, in a blush pink swim-style two-piece with floral applique, paisley embroidery, feather fringe and gold hardware, gold hoop earrings and gold strappy heeled sandals, standing under a Lantana hotel porte-cochere at night with columns, lanterns, palm trees and readable hotel signage behind her",
    pieces: [
      "Dec 12 2026 20:00, all the trimmings swim",
      "Blush pink floral applique two-piece, paisley, feather fringe",
      "Gold hardware, gold hoops, gold strappy heels",
      "Lantana porte-cochere at night, hotel signage",
      IDENTITY_PIECE,
    ],
    flaw: "background signage text",
  },
  {
    // Trimmings lingerie: garment drift, satin shorts plus a
    // robe layer instead of a plain brief set alone. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "trimmings-lingerie-london",
    railedOrder: 53,
    name: "Trimmings Lingerie London",
    img: lookTrimmingsLingerieLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and legs crossed, in a blush lace and satin set with floral embroidery, feather fringe and terracotta trim, satin shorts and a long open satin robe, gold hoop earrings and black heeled sandals, standing under a covered London terrace in the rain at night with stone columns, lanterns and a black cab behind her",
    pieces: [
      "Dec 12 2026 20:00, all the trimmings lingerie",
      "Blush lace and satin set, floral embroidery, feather fringe",
      "Satin shorts, long open satin robe, terracotta trim, gold hoops",
      "London covered terrace, rain at night",
      IDENTITY_PIECE,
    ],
    flaw: "garment drift satin shorts plus robe layer",
  },
  {
    // Tuxedo dressing SS27, Dec 12 2026 22:00, mimic slot.
    // Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate PASS against her
    // canonical photos, clean, seedable.
    id: "tuxedo-mimic-tokyo",
    railedOrder: 60,
    name: "Tuxedo Mimic Tokyo",
    img: lookTuxedoMimicTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed and legs crossed, in a blush pink tuxedo jacket with black satin lapels and gold buttons, a terracotta cummerbund and black tailored trousers, gold hoop earrings and black opera pumps with gold hardware, standing on a Tokyo waterfront boardwalk in daylight with a river and city skyline behind her",
    pieces: [
      "Dec 12 2026 22:00, tuxedo dressing mimic",
      "Blush pink tuxedo jacket, black satin lapels, gold buttons",
      "Terracotta cummerbund, black tailored trousers, gold hoops",
      "Tokyo waterfront boardwalk in daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tuxedo premium: purple dominant over her blush Paris
    // boho palette. Railed with flaw, try-on only, remix
    // disabled, never a seed.
    id: "tuxedo-premium-london",
    railedOrder: 59,
    name: "Tuxedo Premium London",
    img: lookTuxedoPremiumLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, hands behind her back and legs crossed, in a blush paisley tuxedo jacket with purple paisley print and satin lapels, a wide terracotta waist sash with gold hardware and solid purple tailored trousers, gold hoop earrings and black pumps with gold hardware, standing in a covered London arcade at night with stone columns, lanterns and wet paving behind her",
    pieces: [
      "Dec 12 2026 22:00, tuxedo dressing premium",
      "Blush paisley tuxedo jacket, purple paisley print, satin lapels",
      "Terracotta waist sash, purple trousers, gold hardware, gold hoops",
      "London covered arcade at night, wet stone",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant over her blush Paris boho palette",
  },
  {
    // Tuxedo swim: visual gate PASS against her canonical
    // photos, clean, seedable.
    id: "tuxedo-swim-miami",
    railedOrder: 58,
    name: "Tuxedo Swim Miami",
    img: lookTuxedoSwimMiami,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collar and one arm across her waist with legs crossed, in a blush pink and terracotta paisley swim-style two-piece with a teal satin lapel collar, teal belt, gold trim and gold hardware, gold hoop earrings and black pumps, standing on a Miami waterfront promenade at night with palm trees, street lamps and city lights behind her",
    pieces: [
      "Dec 12 2026 22:00, tuxedo dressing swim",
      "Blush pink and terracotta paisley swim-style two-piece",
      "Teal satin lapel collar, teal belt, gold trim, gold hoops",
      "Miami waterfront promenade at night, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tuxedo lingerie: purple dominant, no blush in set.
    // Railed with flaw, try-on only, remix disabled, never
    // a seed.
    id: "tuxedo-lingerie-nyc",
    railedOrder: 57,
    name: "Tuxedo Lingerie NYC",
    img: lookTuxedoLingerieNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, walking with legs crossed and arms at her sides, in a purple lace and satin set with a satin lapel collar and gold embroidery, a terracotta waist sash with gold hardware and purple satin shorts with a lace hem, gold hoop earrings and purple pumps with gold hardware, standing outside a New York City hotel entrance at night with stone columns, lanterns and a wet cobblestone street behind her",
    pieces: [
      "Dec 12 2026 22:00, tuxedo dressing lingerie",
      "Purple lace and satin set, satin lapel collar, gold embroidery",
      "Terracotta waist sash, purple satin shorts, lace hem, gold hoops",
      "NYC hotel entrance at night, wet cobblestone street",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant, no blush in set",
  },
  {
    // Aloha attire SS27, Dec 13 2026 00:00, mimic slot.
    // Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate clean, seedable.
    id: "aloha-mimic-nyc",
    railedOrder: 64,
    name: "Aloha Mimic NYC",
    img: lookAlohaMimicNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, legs crossed with hands behind her back, in a terracotta aloha shirt with pink hibiscus and teal palm print worn open over a blush pink lace bralette, ivory tailored shorts with gold buttons, gold hoop earrings and gold buckle sandals, standing on a marina dock at night with moored boats and string lights behind her",
    pieces: [
      "Dec 13 2026 00:00, aloha attire mimic",
      "Terracotta aloha shirt, pink hibiscus and teal palm print, worn open",
      "Blush pink lace bralette, ivory tailored shorts, gold hoops",
      "NYC marina dock at night, moored boats",
      IDENTITY_PIECE,
    ],
  },
  {
    // Aloha premium: purple dominant palette drift. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "aloha-premium-paris",
    railedOrder: 63,
    name: "Aloha Premium Paris",
    img: lookAlohaPremiumParis,
    alt: "{model}, long dark wavy hair and warm tan skin, arms at her sides, in a purple satin aloha shirt with magenta hibiscus and green palm embroidery and gold buttons worn open over a blush pink lace bustier, blush satin shorts with a lace hem, gold hoop earrings, standing on a wet cobblestone Paris street at night beside a stone arcade in the rain",
    pieces: [
      "Dec 13 2026 00:00, aloha attire premium",
      "Purple satin aloha shirt, magenta hibiscus and green palm embroidery",
      "Blush pink lace bustier, blush satin shorts, lace hem, gold hoops",
      "Paris stone arcade, wet cobblestone street in the rain at night",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant palette drift",
  },
  {
    // Aloha swim: legible background signage text. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "aloha-swim-palmbeach",
    railedOrder: 62,
    name: "Aloha Swim Palm Beach",
    img: lookAlohaSwimPalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone and one arm across her waist with legs crossed, in a blush pink and terracotta hibiscus paisley swim-style two-piece with gold hardware and chain straps, gold hoop earrings and gold strappy heeled sandals, standing on a palm lined shopping street at night with lit storefronts behind her",
    pieces: [
      "Dec 13 2026 00:00, aloha attire swim",
      "Blush pink and terracotta hibiscus paisley swim-style two-piece",
      "Gold hardware, chain straps, gold hoops, gold strappy heels",
      "Palm Beach palm lined shopping street at night",
      IDENTITY_PIECE,
    ],
    flaw: "legible background signage text",
  },
  {
    // Aloha lingerie: garment drift, satin shorts plus an
    // aloha shirt layer instead of a lingerie set. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "aloha-lingerie-tokyo",
    railedOrder: 61,
    name: "Aloha Lingerie Tokyo",
    img: lookAlohaLingerieTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands in her hair with legs crossed, in a navy aloha shirt with green palm and rust hibiscus print and gold buttons worn open over a blush pink lace bustier, blush satin shorts with lace side panels, gold hoop earrings and black strappy sandals, standing on a Tokyo waterfront boardwalk in daylight with a bridge and skyline behind her",
    pieces: [
      "Dec 13 2026 00:00, aloha attire lingerie",
      "Navy aloha shirt, green palm and rust hibiscus print, worn open",
      "Blush pink lace bustier, blush satin shorts, lace panels, gold hoops",
      "Tokyo waterfront boardwalk in daylight, bridge and skyline",
      IDENTITY_PIECE,
    ],
    flaw: "garment drift satin shorts plus aloha shirt layer instead of lingerie set",
  },
  {
    // Plastics glossy SS27, Dec 13 2026 02:00, mimic slot.
    // Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate clean, seedable.
    id: "plastics-mimic",
    railedOrder: 68,
    name: "Plastics Mimic",
    img: lookPlasticsMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her waist with legs crossed, in a glossy blush pink trench coat with gold buttons worn open over an ivory lace corset top and a glossy blush pink sculptural skirt with terracotta and pink floral applique, gold hoop earrings and blush pink pointed heels with gold hardware, standing on a rain wet city street at night with lit storefronts behind her",
    pieces: [
      "Dec 13 2026 02:00, plastics glossy mimic",
      "Glossy blush pink trench coat, gold buttons, worn open",
      "Ivory lace corset top, glossy blush sculptural skirt, floral applique",
      "Rain wet city street at night, lit storefronts",
      IDENTITY_PIECE,
    ],
  },
  {
    // Plastics premium: purple dominant skirt with green
    // embroidery. Railed with flaw, try-on only, remix
    // disabled, never a seed.
    id: "plastics-premium",
    railedOrder: 67,
    name: "Plastics Premium",
    img: lookPlasticsPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair and one hand holding her coat lapel with legs crossed, in a glossy blush pink trench coat with gold buttons worn open over a blush pink lace corset top and a glossy purple sculptural skirt with green and terracotta floral and paisley embroidery and gold buckle hardware, gold hoop earrings and black ankle strap heels, standing on a wet cobblestone street at night with lanterns behind her",
    pieces: [
      "Dec 13 2026 02:00, plastics glossy premium",
      "Glossy blush pink trench coat, gold buttons, worn open",
      "Blush lace corset top, glossy purple sculptural skirt, green embroidery",
      "Wet cobblestone street at night, lanterns",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant skirt with green embroidery",
  },
  {
    // Plastics swim: visual gate clean, seedable.
    id: "plastics-swim",
    railedOrder: 66,
    name: "Plastics Swim",
    img: lookPlasticsSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, arms at her sides walking toward the camera, in a glossy deep blush pink swim-style two-piece with terracotta panels, pink floral and paisley print and gold buckle hardware, worn under an open glossy deep blush pink trench coat with floral and paisley panels, gold hoop earrings and pink and terracotta strappy heeled sandals, standing under a stone arcade at night with palm trees behind her",
    pieces: [
      "Dec 13 2026 02:00, plastics glossy swim",
      "Glossy deep blush pink two-piece, terracotta panels, floral paisley",
      "Gold buckle hardware, open glossy trench coat, gold hoops",
      "Stone arcade at night, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // Plastics lingerie: purple dominant set with a black
    // and green apron panel. Railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "plastics-lingerie",
    railedOrder: 65,
    name: "Plastics Lingerie",
    img: lookPlasticsLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a deep purple lace set with floral embroidery and gold hardware, a black and green glossy floral apron panel with gold buttons over the bottom, worn under an open clear glossy trench coat, gold hoop earrings and purple ankle strap heeled sandals, standing on a covered marina boardwalk at sunset with moored boats behind her",
    pieces: [
      "Dec 13 2026 02:00, plastics glossy lingerie",
      "Deep purple lace set, floral embroidery, gold hardware",
      "Black and green glossy floral apron panel, clear glossy trench",
      "Covered marina boardwalk at sunset, moored boats",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant set with black and green apron panel",
  },
  {
    // Going for Gold gilded SS27, Dec 13 2026 04:00, mimic slot.
    // Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate clean, seedable.
    id: "gold-mimic",
    railedOrder: 72,
    name: "Going for Gold Mimic",
    img: lookGoldMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head with one leg bent on a higher step, in a liquid gold lace corset top and flowing gold jacquard wide leg trousers with terracotta floral accents and gold buckle hardware, gold hoop earrings and gold strappy sandals, standing on Paris stone steps in daylight with a stone facade and pink flowers behind her",
    pieces: [
      "Dec 13 2026 04:00, going for gold gilded mimic",
      "Liquid gold lace corset top, thin straps",
      "Gold jacquard wide leg trousers, terracotta floral accents, gold hoops",
      "Paris stone steps in daylight, stone facade, pink flowers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Going for Gold premium: purple contamination dominant
    // in the paisley trousers. Railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "gold-premium",
    railedOrder: 71,
    name: "Going for Gold Premium",
    img: lookGoldPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and one hand resting on her thigh with legs apart, in a blush pink lace and liquid gold satin corset top with paisley embroidery and gold hardware, dominant purple paisley trousers with gold chain and tassel hardware, gold hoop earrings and gold strappy heeled sandals, standing on a New York rooftop at night with the lit skyline behind her",
    pieces: [
      "Dec 13 2026 04:00, going for gold gilded premium",
      "Blush pink lace and liquid gold satin corset top, paisley embroidery",
      "Dominant purple paisley trousers, gold chain hardware, gold hoops",
      "New York rooftop at night, lit skyline",
      IDENTITY_PIECE,
    ],
    flaw: "purple contamination dominant in paisley trousers",
  },
  {
    // Going for Gold swim: green contamination in the side
    // panels. Railed with flaw, try-on only, remix disabled,
    // never a seed.
    id: "gold-swim",
    railedOrder: 70,
    name: "Going for Gold Swim",
    img: lookGoldSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised overhead and one hand on her hip with legs crossed, in a blush pink swim-style two-piece with emerald green side panels, terracotta floral embroidery and gold trim and buckle hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a covered Tokyo marina walkway in drizzle at dusk with moored boats behind her",
    pieces: [
      "Dec 13 2026 04:00, going for gold gilded swim",
      "Blush pink swim-style two-piece, emerald green side panels",
      "Terracotta floral embroidery, gold trim and hardware, gold hoops",
      "Tokyo covered marina walkway in drizzle at dusk, moored boats",
      IDENTITY_PIECE,
    ],
    flaw: "green contamination in side panels",
  },
  {
    // Going for Gold lingerie: visual gate clean, seedable.
    id: "gold-lingerie",
    railedOrder: 69,
    name: "Going for Gold Lingerie",
    img: lookGoldLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm across her waist holding her robe with legs crossed, in a blush pink and liquid gold lace and satin lingerie set with terracotta floral lace embroidery and gold hardware, blush satin shorts with lace trim under a long liquid gold satin robe with floral lace cuffs worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, standing on a Palm Beach wet pavement street at night with palm trees and lit storefronts behind her",
    pieces: [
      "Dec 13 2026 04:00, going for gold gilded lingerie",
      "Blush pink and liquid gold lace and satin lingerie set, floral embroidery",
      "Blush satin shorts, lace trim, long liquid gold satin robe, gold hoops",
      "Palm Beach wet pavement street at night, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // New Capri SS27, Dec 13 2026 06:00, mimic slot. Railed at
    // the head of the rail in run order: mimic, premium, swim,
    // lingerie. Visual gate clean, seedable.
    id: "capri-mimic",
    railedOrder: 76,
    name: "New Capri Mimic",
    img: lookCapriMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, both arms crossed overhead with legs apart in a wide stance, in a blush pink lace fitted corset top and terracotta capri trousers ending below the knee with a slim tapered leg and gold hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a marina dock at dusk with moored boats and palm trees behind her",
    pieces: [
      "Dec 13 2026 06:00, new capri mimic",
      "Blush pink lace fitted corset top, thin straps",
      "Terracotta capri trousers below the knee, slim tapered leg, gold hoops",
      "Marina dock at dusk, moored boats, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // New Capri premium: small magenta purple and green floral
    // embroidery accents and blurred background signage. Railed
    // with flaw, try-on only, remix disabled, never a seed.
    id: "capri-premium",
    railedOrder: 75,
    name: "New Capri Premium",
    img: lookCapriPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand resting on her thigh with legs apart, in a blush pink lace fitted corset top and terracotta capri trousers ending below the knee with magenta purple and green floral embroidery and gold buttons, a blush satin robe worn off her shoulders, gold hoop earrings and gold pointed heeled pumps, standing on a wet city street at night with blurred lit signage behind her",
    pieces: [
      "Dec 13 2026 06:00, new capri premium",
      "Blush pink lace fitted corset top, blush satin robe off shoulders",
      "Terracotta capri trousers, floral embroidery, gold buttons, gold hoops",
      "Wet city street at night, blurred lit signage",
      IDENTITY_PIECE,
    ],
    flaw: "small magenta purple and green floral embroidery accents and blurred background signage",
  },
  {
    // New Capri swim: garment substitution, capri trousers not
    // a swim-style two-piece. Railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "capri-swim",
    railedOrder: 74,
    name: "New Capri Swim",
    img: lookCapriSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head with legs crossed, in a pink paisley fitted corset top with floral embroidery and gold zip hardware and terracotta capri trousers ending below the knee with paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, standing on a cobblestone plaza in daylight with stone buildings and cafe chairs behind her",
    pieces: [
      "Dec 13 2026 06:00, new capri swim",
      "Pink paisley fitted corset top, floral embroidery, gold zip",
      "Terracotta capri trousers, paisley embroidery, gold hardware, gold hoops",
      "Cobblestone plaza in daylight, stone buildings, cafe chairs",
      IDENTITY_PIECE,
    ],
    flaw: "garment substitution capri trousers not swim-style two-piece",
  },
  {
    // New Capri lingerie: garment substitution, satin capri
    // trousers plus robe not a lingerie set bottom. Railed with
    // flaw, try-on only, remix disabled, never a seed.
    id: "capri-lingerie",
    railedOrder: 73,
    name: "New Capri Lingerie",
    img: lookCapriLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink lace and satin corset top with floral embroidery and gold hardware and blush pink satin capri trousers ending below the knee with floral lace embroidery, a long blush satin robe worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, standing in a covered arcade in the rain at night with lanterns behind her",
    pieces: [
      "Dec 13 2026 06:00, new capri lingerie",
      "Blush pink lace and satin corset top, floral embroidery",
      "Blush satin capri trousers, long blush satin robe, gold hoops",
      "Covered arcade in the rain at night, lanterns",
      IDENTITY_PIECE,
    ],
    flaw: "garment substitution satin capri trousers plus robe not lingerie set bottom",
  },
  {
    // Waist chains low belts SS27, Dec 13 2026 08:00, mimic
    // slot. Railed at the head of the rail in run order: mimic,
    // premium, swim, lingerie. Visual gate clean, seedable.
    id: "waistchain-mimic-palmbeach",
    railedOrder: 80,
    name: "Waist Chains Mimic Palm Beach",
    img: lookWaistChainMimicPalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her back with legs crossed, in a blush pink satin slip dress with floral lace trim, terracotta hem accents and a layered gold waist chain slung low, gold hoop earrings and gold heeled mules, standing on stone steps in Palm Beach with palm trees behind her",
    pieces: [
      "Dec 13 2026 08:00, waist chains low belts mimic",
      "Blush pink satin slip dress, floral lace trim, terracotta hem",
      "Layered gold waist chain slung low, gold hoops",
      "Palm Beach stone steps, palm trees in daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Waist chains premium: purple dominant garment and green
    // embroidery outside her blush and terracotta palette.
    // Railed with flaw, try-on only, remix disabled, never a seed.
    id: "waistchain-premium-dc",
    railedOrder: 79,
    name: "Waist Chains Premium DC",
    img: lookWaistChainPremiumDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone, in a purple satin slip dress with paisley and green floral embroidery and layered gold waist chains slung low, gold hoop earrings, standing on a tree lined Washington DC street at sunset with brownstone houses behind her",
    pieces: [
      "Dec 13 2026 08:00, waist chains low belts premium",
      "Purple satin slip dress, paisley and green floral embroidery",
      "Layered gold waist chains slung low, gold hoops",
      "Washington DC tree lined street at sunset, brownstones",
      IDENTITY_PIECE,
    ],
    flaw: "purple dominant garment and green embroidery outside her blush and terracotta palette",
  },
  {
    // Waist chains swim: visual gate clean, seedable.
    id: "waistchain-swim-paris",
    railedOrder: 78,
    name: "Waist Chains Swim Paris",
    img: lookWaistChainSwimParis,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed with legs apart in a wide stance, in a terracotta and blush pink paisley swim-style two-piece with gold trim and delicate gold waist chains, gold hoop earrings and gold ankle strap heeled sandals, standing on a Paris cobblestone street with Haussmann buildings and palm trees behind her",
    pieces: [
      "Dec 13 2026 08:00, waist chains low belts swim",
      "Terracotta and blush pink paisley swim-style two-piece, gold trim",
      "Delicate gold waist chains, gold hoops",
      "Paris cobblestone street, Haussmann buildings, palm trees",
      IDENTITY_PIECE,
    ],
  },
  {
    // Waist chains lingerie: visual gate clean, seedable.
    id: "waistchain-lingerie-tokyo",
    railedOrder: 77,
    name: "Waist Chains Lingerie Tokyo",
    img: lookWaistChainLingerieTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands in her hair with legs crossed, in a blush pink lace and satin set with terracotta floral embroidery, blush satin shorts and a long blush satin robe, layered gold waist chains, gold hoop earrings and black ankle strap heeled sandals, standing on a rain wet Tokyo street at night with lit storefronts behind her",
    pieces: [
      "Dec 13 2026 08:00, waist chains low belts lingerie",
      "Blush pink lace and satin set, terracotta floral embroidery",
      "Blush satin shorts, long blush satin robe, layered gold waist chains, gold hoops",
      "Rain wet Tokyo street at night, lit storefronts",
      IDENTITY_PIECE,
    ],
  },
  {
    // Balloon silhouettes mimic: visual gate clean, seedable.
    id: "balloon-mimic-palmbeach",
    railedOrder: 84,
    name: "Balloon Mimic Palm Beach",
    img: lookBalloonMimicPalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, both arms raised wide with legs crossed, in a blush pink lace top and blush pink balloon bubble mini skirt with floral lace trim under a terracotta balloon coat with gold hardware, gold hoop earrings and blush heeled pumps, standing on a palm lined Palm Beach shopping street in daylight",
    pieces: [
      "Dec 13 2026 10:00, balloon silhouettes SS27 mimic",
      "Blush pink lace top, blush balloon bubble mini skirt, floral lace trim",
      "Terracotta balloon coat, gold hardware, gold hoops",
      "Palm Beach shopping street, palm trees in daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Balloon silhouettes premium: visual gate clean, seedable.
    id: "balloon-premium-paris",
    railedOrder: 83,
    name: "Balloon Premium Paris",
    img: lookBalloonPremiumParis,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand resting on her skirt with legs crossed, in a blush pink lace fitted top with bronze paisley embroidery and a terracotta balloon bubble skirt with bronze paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, standing on a Paris stone terrace at golden hour with the Eiffel Tower behind her",
    pieces: [
      "Dec 13 2026 10:00, balloon silhouettes SS27 premium",
      "Blush pink lace fitted top, bronze paisley embroidery",
      "Terracotta balloon bubble skirt, gold hardware, gold hoops",
      "Paris stone terrace at golden hour, Eiffel Tower",
      IDENTITY_PIECE,
    ],
  },
  {
    // Balloon silhouettes swim: visual gate clean, seedable.
    id: "balloon-swim-nyc",
    railedOrder: 82,
    name: "Balloon Swim NYC",
    img: lookBalloonSwimNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands in her hair with legs crossed, in a terracotta and blush pink paisley swim-style two-piece with thin straps, high-cut leg, gold hardware and a soft balloon bubble overskirt panel at the hip, gold hoop earrings and gold ankle strap heeled sandals, standing on a New York City stone street in daylight",
    pieces: [
      "Dec 13 2026 10:00, balloon silhouettes SS27 swim",
      "Terracotta and blush pink paisley swim-style two-piece, thin straps, high-cut leg",
      "Balloon bubble overskirt panel at the hip, gold hardware, gold hoops",
      "New York City stone street in daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Balloon silhouettes lingerie: visual gate clean, seedable.
    id: "balloon-lingerie-tokyo",
    railedOrder: 81,
    name: "Balloon Lingerie Tokyo",
    img: lookBalloonLingerieTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, arms down with legs crossed in a stride, in a blush pink lace and satin lingerie set with thin straps, lace trim and a blush balloon bubble lace overskirt panel with terracotta floral embroidery, gold hardware, gold hoop earrings and blush heeled pumps, standing under a covered Tokyo terrace in night rain with warm lantern light",
    pieces: [
      "Dec 13 2026 10:00, balloon silhouettes SS27 lingerie",
      "Blush pink lace and satin lingerie set, thin straps, lace trim",
      "Blush balloon bubble lace overskirt panel, terracotta floral embroidery, gold hoops",
      "Tokyo covered terrace in night rain, warm lantern light",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fringe benefits mimic: visual gate clean, seedable.
    id: "fringe-mimic-paris",
    railedOrder: 88,
    name: "Fringe Benefits Mimic Paris",
    img: lookFringeMimicParis,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised in a wave with one leg bent on the step, in a blush pink lace top and a blush and terracotta layered fringe elliptical skirt with white floral lace panels, gold chain trim and gold tassels, gold hoop earrings and gold heeled sandals, standing on Paris stone steps at dusk with Haussmann buildings and lit street lamps behind her",
    pieces: [
      "Dec 13 2026 12:00, fringe benefits SS27 mimic",
      "Blush pink lace top, thin straps",
      "Blush and terracotta layered fringe elliptical skirt, white floral lace, gold chain trim, gold tassels, gold hoops",
      "Paris stone steps at dusk, Haussmann buildings, lit street lamps",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fringe benefits premium v2: visual gate clean, seedable.
    id: "fringe-premium-marina",
    railedOrder: 87,
    name: "Fringe Benefits Premium Marina",
    img: lookFringePremiumMarina,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink lace top and a blush and terracotta layered fringe tier skirt with paisley embroidery and gold hardware, gold hoop earrings and gold heeled sandals, standing on a covered marina walkway in rain at night with boats and warm hanging lights behind her",
    pieces: [
      "Dec 13 2026 12:00, fringe benefits SS27 premium",
      "Blush pink lace top, floral embroidery",
      "Blush and terracotta layered fringe tiers, paisley embroidery, gold hardware, gold hoops",
      "Covered marina walkway in rain at night, boats, warm hanging lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fringe benefits swim: visual gate clean, seedable.
    id: "fringe-swim-nyc",
    railedOrder: 86,
    name: "Fringe Benefits Swim NYC",
    img: lookFringeSwimNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides with legs apart in a wide stance, in a blush and terracotta paisley swim-style two-piece with thin straps, high-cut leg, gold trim and a layered blush and terracotta fringe overskirt panel at the hip with tassels, gold hoop earrings and gold heeled sandals, standing on a New York City plaza in daylight with stone buildings behind her",
    pieces: [
      "Dec 13 2026 12:00, fringe benefits SS27 swim",
      "Blush and terracotta paisley swim-style two-piece, thin straps, high-cut leg, gold trim",
      "Layered fringe overskirt panel at the hip, tassels, gold hoops",
      "New York City plaza in daylight, stone buildings",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fringe benefits lingerie v2: visual gate clean, seedable.
    id: "fringe-lingerie-lantana",
    railedOrder: 85,
    name: "Fringe Benefits Lingerie Lantana",
    img: lookFringeLingerieLantana,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush satin and terracotta lace lingerie set with thin straps and gold hardware and a layered blush and terracotta fringe lace overskirt panel with tassels, gold hoop earrings and blush heeled sandals, standing on Lantana Beach in daylight beside reflective glass with sand dunes and the ocean behind her",
    pieces: [
      "Dec 13 2026 12:00, fringe benefits SS27 lingerie",
      "Blush satin and terracotta lace lingerie set, thin straps, gold hardware",
      "Layered blush and terracotta fringe lace overskirt panel, tassels, gold hoops",
      "Lantana Beach in daylight, reflective glass, sand dunes, ocean",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tailored jackets mimic: visual gate clean, seedable.
    id: "tailoredjacket-mimic-tokyo",
    railedOrder: 92,
    name: "Tailored Jacket Mimic Tokyo",
    img: lookTailoredJacketMimicTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised in a wave with legs crossed in a stride, in a blush pink cropped tailored jacket with neat lapels and gold statement buttons over a blush pink lace top and a terracotta mini skirt with blush floral lace trim, gold hoop earrings and black ankle strap heeled sandals, standing on a rain wet Tokyo night arcade street with warm lantern light",
    pieces: [
      "Dec 13 2026 14:00, tailored jackets SS27 mimic",
      "Blush pink cropped tailored jacket, neat lapels, gold statement buttons",
      "Blush pink lace top, terracotta mini skirt, blush floral lace trim, gold hoops",
      "Tokyo night arcade, wet pavement, warm lantern light",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tailored jackets premium: visual gate clean, seedable, shelf pass.
    id: "tailoredjacket-premium-nyc",
    railedOrder: 91,
    name: "Tailored Jacket Premium NYC",
    img: lookTailoredJacketPremiumNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs apart in a wide stance, in a blush pink cropped tailored jacket with bronze paisley and floral embroidery, neat lapels and gold statement buttons over a blush pink lace top and a terracotta mini skirt with bronze paisley embroidery and gold chain hardware, gold hoop earrings and brown ankle strap heeled sandals, standing on a New York City daylight plaza with stone buildings behind her",
    pieces: [
      "Dec 13 2026 14:00, tailored jackets SS27 premium",
      "Blush pink cropped tailored jacket, bronze paisley and floral embroidery, gold statement buttons",
      "Blush pink lace top, terracotta mini skirt, gold chain hardware, gold hoops",
      "New York City daylight plaza, stone buildings",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tailored jackets swim: visual gate clean, seedable.
    id: "tailoredjacket-swim-london",
    railedOrder: 90,
    name: "Tailored Jacket Swim London",
    img: lookTailoredJacketSwimLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a terracotta swim-style two-piece with blush and floral paisley embroidery and gold trim under a blush pink cropped tailored jacket worn open with gold statement buttons and gold trim, gold hoop earrings and gold ankle strap heeled sandals, standing in a London night arcade with arched glass and warm lamps",
    pieces: [
      "Dec 13 2026 14:00, tailored jackets SS27 swim",
      "Terracotta swim-style two-piece, blush and floral paisley embroidery, gold trim",
      "Blush pink cropped tailored jacket worn open, gold statement buttons, gold hoops",
      "London night arcade, arched glass, warm lamps",
      IDENTITY_PIECE,
    ],
  },
  {
    // Tailored jackets lingerie v2: visual gate clean, seedable, shelf pass.
    id: "tailoredjacket-lingerie-palmbeach",
    railedOrder: 89,
    name: "Tailored Jacket Lingerie Palm Beach",
    img: lookTailoredJacketLingeriePalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink lace and satin lingerie set with floral lace and blush satin lace shorts under a blush pink cropped tailored jacket with terracotta lapel trim and gold statement buttons, gold hoop earrings and blush heeled sandals, standing on a Palm Beach daylight plaza with palm trees and cafe tables",
    pieces: [
      "Dec 13 2026 14:00, tailored jackets SS27 lingerie",
      "Blush pink lace and satin lingerie set, floral lace, blush satin lace shorts",
      "Blush pink cropped tailored jacket, terracotta lapel trim, gold statement buttons, gold hoops",
      "Palm Beach daylight plaza, palm trees, cafe tables",
      IDENTITY_PIECE,
    ],
  },
  {
    // Royalberry mimic: visual gate clean, seedable.
    id: "royalberry-mimic-tokyo",
    railedOrder: 96,
    name: "Royalberry Mimic Tokyo",
    img: lookRoyalberryMimicTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands raised above her head with legs crossed in a stride, in a blush pink floral lace corset top and a berry red floral mini skirt with terracotta floral accents, gold buttons and a gold zip, gold hoop earrings and tan ankle strap heeled sandals, standing in a rain wet Tokyo glass tower lobby at night with globe pendant lights and city lights behind her",
    pieces: [
      "Dec 13 2026 16:00, royalberry purple with berry red SS27 mimic",
      "Blush pink floral lace corset top, thin straps",
      "Berry red floral mini skirt, terracotta floral accents, gold buttons and zip, gold hoops",
      "Tokyo glass tower lobby at night, rain on glass, globe pendant lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Royalberry premium: visual gate clean, seedable, shelf pass.
    id: "royalberry-premium-paris",
    railedOrder: 95,
    name: "Royalberry Premium Paris",
    img: lookRoyalberryPremiumParis,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her back with legs crossed, in a blush pink paisley and floral lace corset top with berry red floral embroidery and gold front clasps and a berry red paisley floral mini skirt with gold zip hardware, gold hoop earrings and black ankle strap heeled sandals, standing on a rain wet Paris cobblestone street at night with lit cafes behind her",
    pieces: [
      "Dec 13 2026 16:00, royalberry purple with berry red SS27 premium",
      "Blush pink paisley and floral lace corset top, berry red floral embroidery, gold clasps",
      "Berry red paisley floral mini skirt, gold zip hardware, gold hoops",
      "Paris cobblestone street at night, wet pavement, lit cafes",
      IDENTITY_PIECE,
    ],
  },
  {
    // Royalberry swim: visual gate clean, seedable.
    id: "royalberry-swim-dc",
    railedOrder: 94,
    name: "Royalberry Swim DC",
    img: lookRoyalberrySwimDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair and one arm across her waist with legs crossed, in a blush pink paisley swim-style two-piece top with berry red trim and gold hardware and a berry red high-cut bottom with floral paisley embroidery, blush lace side panels and gold chain hardware, gold hoop earrings and blush pink ankle strap heeled sandals, standing on Washington DC stone steps in daylight",
    pieces: [
      "Dec 13 2026 16:00, royalberry purple with berry red SS27 swim",
      "Blush pink paisley swim-style two-piece top, berry red trim, gold hardware",
      "Berry red high-cut bottom, floral paisley embroidery, blush lace panels, gold hoops",
      "Washington DC stone steps in daylight, classical columns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Royalberry lingerie: visual gate clean, seedable, shelf pass.
    id: "royalberry-lingerie-lakeworth",
    railedOrder: 93,
    name: "Royalberry Lingerie Lake Worth",
    img: lookRoyalberryLingerieLakeWorth,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair and one arm across her waist with legs crossed, in a blush pink lace and satin lingerie set with berry red floral embroidery, blush satin lace shorts and a long blush satin robe with berry red floral lace trim worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, standing on a Lake Worth palm lined boardwalk at sunset with the pier and ocean behind her",
    pieces: [
      "Dec 13 2026 16:00, royalberry purple with berry red SS27 lingerie",
      "Blush pink lace and satin lingerie set, berry red floral embroidery, gold hardware",
      "Blush satin lace shorts, long blush satin robe with berry red floral lace trim, gold hoops",
      "Lake Worth palm lined boardwalk at sunset, pier and ocean",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt mimic: visual gate clean, seedable.
    id: "statementskirt-mimic-paris",
    railedOrder: 100,
    name: "Statement Skirt Mimic Paris",
    img: lookStatementSkirtMimicParis,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip with legs crossed, in a blush pink floral lace corset top and a pink pleated statement midi skirt with scarlet floral panels, terracotta inserts and gold lace-up hardware, gold hoop earrings and blush pointed heeled pumps, standing in a Paris covered arcade at night with stone arches and warm lantern light",
    pieces: [
      "Dec 13 2026 18:00, statement skirt SS27 mimic",
      "Blush pink floral lace corset top, thin straps",
      "Pink pleated statement midi skirt, scarlet floral panels, terracotta inserts, gold lace-up hardware, gold hoops",
      "Paris covered arcade at night, stone arches, warm lantern light",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt premium: visual gate clean, seedable, shelf pass.
    id: "statementskirt-premium-nyc",
    railedOrder: 99,
    name: "Statement Skirt Premium NYC",
    img: lookStatementSkirtPremiumNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone and one arm across her waist, in a blush pink paisley and floral lace corset top with scarlet embroidery and gold clasps and a blush pink pleated statement midi skirt with scarlet floral and paisley embroidery, terracotta satin accents and gold trim, gold hoop earrings and blush ankle strap heeled sandals, standing on a New York City rooftop terrace at dusk with the lit skyline behind her",
    pieces: [
      "Dec 13 2026 18:00, statement skirt SS27 premium",
      "Blush pink paisley and floral lace corset top, scarlet embroidery, gold clasps",
      "Blush pink pleated statement midi skirt, scarlet floral and paisley embroidery, gold trim, gold hoops",
      "New York City rooftop terrace at dusk, lit skyline",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt swim: visual gate clean, seedable.
    id: "statementskirt-swim-tokyo",
    railedOrder: 98,
    name: "Statement Skirt Swim Tokyo",
    img: lookStatementSkirtSwimTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and one arm across her waist with legs crossed, in a blush pink paisley and floral swim-style two-piece with scarlet and terracotta tones, gold hardware and pleated terracotta side panels at the hip, gold hoop earrings and gold heeled sandals, standing on a rain wet Tokyo covered shopping street in daylight",
    pieces: [
      "Dec 13 2026 18:00, statement skirt SS27 swim",
      "Blush pink paisley and floral swim-style two-piece, gold hardware",
      "Pleated terracotta side panels at the hip, gold hoops",
      "Tokyo covered shopping street in rain, daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Statement skirt lingerie: railed with flaw, try-on only, never a remix seed.
    id: "statementskirt-lingerie-palmbeach",
    railedOrder: 97,
    name: "Statement Skirt Lingerie Palm Beach",
    img: lookStatementSkirtLingeriePalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink lace and satin lingerie set with scarlet floral embroidery and blush satin shorts with a pleated hem under a long blush satin robe with scarlet floral trim worn off her shoulders, gold hoop earrings and gold ankle strap heeled sandals, standing on a Palm Beach shopping street at dusk with palm trees and warm string lights",
    flaw: "added blush satin robe layer over the set, satin shorts style bottom",
    pieces: [
      "Dec 13 2026 18:00, statement skirt SS27 lingerie",
      "Blush pink lace and satin lingerie set, scarlet floral embroidery, gold hardware",
      "Blush satin shorts with pleated hem, long blush satin robe with scarlet floral trim, gold hoops",
      "Palm Beach shopping street at dusk, palm trees, string lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Polka dots mimic: visual gate clean, seedable.
    id: "polkadots-mimic-dc",
    railedOrder: 104,
    name: "Polka Dots Mimic DC",
    img: lookPolkaDotsMimicDc,
    alt: "{model}, long dark wavy hair and warm tan skin, both arms raised overhead with legs crossed, in a blush pink fitted lace midi dress with white polka dots, terracotta floral accents and gold zip hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a rooftop terrace at night with string lights and a lit city skyline behind her",
    pieces: [
      "Dec 13 2026 20:00, polka dots SS27 mimic",
      "Blush pink fitted lace midi dress, white polka dots, terracotta floral accents",
      "Gold zip hardware, gold hoops, gold ankle strap heeled sandals",
      "Rooftop terrace at night, string lights, lit city skyline",
      IDENTITY_PIECE,
    ],
  },
  {
    // Polka dots premium: visual gate clean, seedable, shelf pass.
    id: "polkadots-premium-london",
    railedOrder: 103,
    name: "Polka Dots Premium London",
    img: lookPolkaDotsPremiumLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, arms extended to her sides, in a blush pink lace and satin fitted midi dress with white polka dots, scarlet floral and paisley embroidery, lace sleeves and gold buttons and hardware, gold hoop earrings, standing on a London rooftop terrace at night with string lights and the lit skyline behind her",
    pieces: [
      "Dec 13 2026 20:00, polka dots SS27 premium",
      "Blush pink lace and satin fitted midi dress, white polka dots",
      "Scarlet floral and paisley embroidery, lace sleeves, gold buttons and hardware, gold hoops",
      "London rooftop terrace at night, string lights, lit skyline",
      IDENTITY_PIECE,
    ],
  },
  {
    // Polka dots swim: visual gate clean on v2, seedable.
    id: "polkadots-swim-miami",
    railedOrder: 102,
    name: "Polka Dots Swim Miami",
    img: lookPolkaDotsSwimMiami,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink swim-style two-piece with large white polka dots, scarlet floral trim and gold hardware under an open blush pink satin robe, gold hoop earrings and blush heeled sandals, standing before a Miami Beach glass facade at night with palm trees and city lights",
    pieces: [
      "Dec 13 2026 20:00, polka dots SS27 swim",
      "Blush pink swim-style two-piece, large white polka dots, scarlet floral trim, gold hardware",
      "Open blush pink satin robe, gold hoops, blush heeled sandals",
      "Miami Beach glass facade at night, palm trees, city lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Polka dots lingerie: visual gate clean on v2, seedable, shelf pass.
    id: "polkadots-lingerie-tokyo",
    railedOrder: 101,
    name: "Polka Dots Lingerie Tokyo",
    img: lookPolkaDotsLingerieTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone and one arm across her waist with legs crossed, in a blush pink lace and satin lingerie set with white polka dots, blush pink lace trim, scarlet floral lace embroidery and blush satin shorts, gold hoop earrings and gold heeled sandals, standing on a covered Tokyo marina walkway in daylight drizzle with boats and water behind her",
    pieces: [
      "Dec 13 2026 20:00, polka dots SS27 lingerie",
      "Blush pink lace and satin lingerie set, white polka dots, scarlet floral lace embroidery",
      "Blush satin shorts, gold hardware, gold hoops, gold heeled sandals",
      "Covered Tokyo marina walkway in daylight drizzle, boats and water",
      IDENTITY_PIECE,
    ],
  },
  {
    // Lace crochet mimic: visual gate clean, seedable, shelf pass.
    id: "lacecrochet-mimic-tokyo",
    railedOrder: 108,
    name: "Lace Crochet Mimic Tokyo",
    img: lookLaceCrochetMimicTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands in her hair behind her head with legs crossed, in a blush pink fitted lace mini dress with ivory crochet openwork panels, terracotta floral embroidery, gold trim and gold strap hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a Tokyo waterfront boardwalk in daylight with the skyline and a suspension bridge behind her",
    pieces: [
      "Dec 13 2026 22:00, lace crochet openwork SS27 mimic",
      "Blush pink fitted lace mini dress, ivory crochet openwork panels",
      "Terracotta floral embroidery, gold trim and strap hardware, gold hoops",
      "Tokyo waterfront boardwalk in daylight, skyline and suspension bridge",
      IDENTITY_PIECE,
    ],
  },
  {
    // Lace crochet premium v2: visual gate clean, seedable, shelf pass.
    id: "lacecrochet-premium-paris",
    railedOrder: 107,
    name: "Lace Crochet Premium Paris",
    img: lookLaceCrochetPremiumParis,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides with legs crossed, in a blush pink satin fitted midi dress with ivory crochet openwork front panels, scarlet and terracotta floral embroidery, pink lace straps and gold hardware closures, gold hoop earrings and blush ankle strap heeled sandals, standing on a Paris rooftop terrace at night with the lit skyline and the Eiffel Tower behind her",
    pieces: [
      "Dec 13 2026 22:00, lace crochet openwork SS27 premium",
      "Blush pink satin fitted midi dress, ivory crochet openwork front panels",
      "Scarlet and terracotta floral embroidery, gold hardware closures, gold hoops",
      "Paris rooftop terrace at night, lit skyline and Eiffel Tower",
      IDENTITY_PIECE,
    ],
  },
  {
    // Lace crochet swim v2: railed with flaw, try-on only, remix
    // disabled, never a seed.
    id: "lacecrochet-swim-nyc",
    railedOrder: 106,
    name: "Lace Crochet Swim NYC",
    img: lookLaceCrochetSwimNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink and coral crochet lace swim-style two-piece with ivory openwork, scarlet and terracotta floral embroidery, thin straps, high-cut leg and gold hardware, gold hoop earrings and blush heeled sandals, standing under a New York hotel porte-cochere at night with warm lanterns and wet stone paving",
    flaw: "green floral leaf embroidery and green rim outside her palette",
    pieces: [
      "Dec 13 2026 22:00, lace crochet openwork SS27 swim",
      "Blush pink and coral crochet lace swim-style two-piece, ivory openwork",
      "Scarlet and terracotta floral embroidery, gold hardware, gold hoops",
      "New York hotel porte-cochere at night, warm lanterns, wet stone",
      IDENTITY_PIECE,
    ],
  },
  {
    // Lace crochet lingerie v2: railed with flaw, try-on only, remix
    // disabled, never a seed.
    id: "lacecrochet-lingerie-palmbeach",
    railedOrder: 105,
    name: "Lace Crochet Lingerie Palm Beach",
    img: lookLaceCrochetLingeriePalmBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip and one arm extended with legs crossed, in a blush pink lace and satin lingerie set with ivory crochet openwork, scarlet and terracotta floral embroidery, blush satin shorts and a long blush satin robe with ivory crochet trim, gold hoop earrings and blush heeled sandals, standing before a Palm Beach glass facade at night with palm trees and warm street lights",
    flaw: "small green floral leaf embroidery outside her palette",
    pieces: [
      "Dec 13 2026 22:00, lace crochet openwork SS27 lingerie",
      "Blush pink lace and satin lingerie set, ivory crochet openwork",
      "Scarlet and terracotta floral embroidery, satin shorts, long satin robe, gold hoops",
      "Palm Beach glass facade at night, palm trees, warm street lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Asymmetrical modular mimic: visual gate clean, seedable.
    id: "modular-mimic-paris",
    railedOrder: 112,
    name: "Modular Mimic Paris",
    img: lookModularMimicParis,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides with legs crossed, in a blush pink asymmetrical modular fitted dress with diagonal gold zips, terracotta floral embroidery, lace hem and side lace-up tie panel, gold hoop earrings and gold pointed heels, standing in a covered Paris stone arcade at dusk with cobblestones and warm globe lights",
    pieces: [
      "Dec 14 2026 00:00, asymmetrical modular construction SS27 mimic",
      "Blush pink asymmetrical modular fitted dress, diagonal gold zips",
      "Terracotta floral embroidery, lace hem, side lace-up tie panel, gold hoops",
      "Covered Paris stone arcade at dusk, cobblestones, warm globe lights",
      IDENTITY_PIECE,
    ],
  },
  {
    // Asymmetrical modular premium: railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "modular-premium-steps",
    railedOrder: 111,
    name: "Modular Premium Steps",
    img: lookModularPremiumSteps,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair and one arm across her waist, in a purple and gold asymmetrical modular satin dress with diagonal gold zips, terracotta floral and paisley embroidery and green floral accents, gold hoop earrings, standing on carved stone steps before brownstone facades at night",
    flaw: "purple base and green floral accents outside her palette",
    pieces: [
      "Dec 14 2026 00:00, asymmetrical modular construction SS27 premium",
      "Purple and gold asymmetrical modular satin dress, diagonal gold zips",
      "Terracotta floral and paisley embroidery, green floral accents, gold hoops",
      "Carved stone steps and brownstone facades at night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Asymmetrical modular swim: visual gate clean, seedable.
    id: "modular-swim-colonnade",
    railedOrder: 110,
    name: "Modular Swim Colonnade",
    img: lookModularSwimColonnade,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip and one hand at her collarbone with legs crossed, in a terracotta, blush pink and sky blue asymmetrical modular swim-style two-piece with floral lace panels, diagonal gold zip, side ties and gold hardware, gold hoop earrings and gold heeled sandals, standing under a palm lined stone colonnade at night with warm lanterns",
    pieces: [
      "Dec 14 2026 00:00, asymmetrical modular construction SS27 swim",
      "Terracotta, blush pink and sky blue modular swim-style two-piece",
      "Floral lace panels, diagonal gold zip, side ties, gold hardware, gold hoops",
      "Palm lined stone colonnade at night, warm lanterns",
      IDENTITY_PIECE,
    ],
  },
  {
    // Asymmetrical modular lingerie: railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "modular-lingerie-tokyo",
    railedOrder: 109,
    name: "Modular Lingerie Tokyo",
    img: lookModularLingerieTokyo,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and one hand on her thigh with one knee bent, in a purple asymmetrical modular lace and satin lingerie set with terracotta floral embroidery, diagonal gold zip, side ties and satin shorts, gold hoop earrings and gold heeled sandals, standing on a Tokyo waterfront boardwalk at sunset with the skyline and a suspension bridge behind her",
    flaw: "purple base outside her palette",
    pieces: [
      "Dec 14 2026 00:00, asymmetrical modular construction SS27 lingerie",
      "Purple asymmetrical modular lace and satin lingerie set, satin shorts",
      "Terracotta floral embroidery, diagonal gold zip, side ties, gold hoops",
      "Tokyo waterfront boardwalk at sunset, skyline and suspension bridge",
      IDENTITY_PIECE,
    ],
  },
  {
    // A drop in the ocean mimic: visual gate clean, seedable.
    id: "ocean-mimic",
    railedOrder: 116,
    name: "Ocean Mimic",
    img: lookOceanMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, arms behind her back with one leg forward through a thigh slit, in a blush pink liquid drape fitted gown with terracotta coral and seafoam embroidery, shell detail, gold chain strap and gold belt hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a Paris riverside promenade at dusk with lit street lamps behind her",
    pieces: [
      "Dec 14 2026 02:00, a drop in the ocean SS27 mimic",
      "Blush pink liquid drape fitted gown, thigh slit",
      "Terracotta coral and seafoam embroidery, shell detail, gold hardware, gold hoops",
      "Paris riverside promenade at dusk, lit street lamps",
      IDENTITY_PIECE,
    ],
  },
  {
    // A drop in the ocean premium: visual gate clean, seedable, shelf pass.
    id: "ocean-premium",
    railedOrder: 115,
    name: "Ocean Premium",
    img: lookOceanPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head with one leg forward through a thigh slit, in a blush pink satin fitted gown with scarlet floral and paisley embroidery, teal seaweed embroidery, coral bead trim, shell detail and gold hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a rooftop terrace at night with the ocean and lit city skyline behind her",
    pieces: [
      "Dec 14 2026 02:00, a drop in the ocean SS27 premium",
      "Blush pink satin fitted gown, thigh slit, coral bead trim",
      "Scarlet floral and paisley embroidery, teal seaweed embroidery, shell detail, gold hardware, gold hoops",
      "Rooftop terrace at night, ocean and lit city skyline",
      IDENTITY_PIECE,
    ],
  },
  {
    // A drop in the ocean swim: visual gate clean, seedable.
    id: "ocean-swim",
    railedOrder: 114,
    name: "Ocean Swim",
    img: lookOceanSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone with legs crossed mid stride, in a blush pink swim-style two-piece with terracotta panels, turquoise floral embroidery, coral bead trim, shell detail at the center and gold hardware, gold hoop earrings and gold ankle strap heeled sandals, standing on a waterfront promenade at night with lit street lamps and a city skyline behind her",
    pieces: [
      "Dec 14 2026 02:00, a drop in the ocean SS27 swim",
      "Blush pink swim-style two-piece, terracotta panels, coral bead trim",
      "Turquoise floral embroidery, shell detail, gold hardware, gold hoops",
      "Waterfront promenade at night, lit street lamps, city skyline",
      IDENTITY_PIECE,
    ],
  },
  {
    // A drop in the ocean lingerie v2: visual gate clean, seedable.
    id: "ocean-lingerie",
    railedOrder: 113,
    name: "Ocean Lingerie",
    img: lookOceanLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm extended and one arm across her waist with legs crossed, in a blush pink lace and satin lingerie set with scarlet floral lace, blush satin shorts and a long blush satin robe with teal shell and seaweed embroidery and coral bead trim, gold hoop earrings and blush heeled sandals, standing on a palm lined waterfront terrace at sunset",
    pieces: [
      "Dec 14 2026 02:00, a drop in the ocean SS27 lingerie",
      "Blush pink lace and satin lingerie set, scarlet floral lace, satin shorts",
      "Long blush satin robe, teal shell and seaweed embroidery, coral bead trim, gold hoops",
      "Palm lined waterfront terrace at sunset",
      IDENTITY_PIECE,
    ],
  },
  {
    // Dalmatian print mimic: visual gate clean, seedable.
    id: "dalmatian-mimic",
    railedOrder: 120,
    name: "Dalmatian Mimic",
    img: lookDalmatianMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides holding a spotted clutch in one hand, in a blush pink fitted knee length dress with black and terracotta dalmatian spots, floral embroidery, a pony hair texture waist panel and gold hardware, gold hoop earrings and black loafers, standing on a palm lined avenue in daylight",
    pieces: [
      "Dec 14 2026 04:00, dalmatian print SS27 mimic",
      "Blush pink fitted knee length dress, black and terracotta dalmatian spots",
      "Floral embroidery, pony hair texture waist panel, gold hardware, spotted clutch, gold hoops",
      "Palm lined avenue in daylight, black loafers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Dalmatian print premium: visual gate clean, seedable.
    id: "dalmatian-premium",
    railedOrder: 119,
    name: "Dalmatian Premium",
    img: lookDalmatianPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, arms behind her back with legs crossed, in a blush pink lace and satin fitted dress with terracotta and scarlet floral and paisley embroidery, a dalmatian pony hair panel and gold hardware, gold hoop earrings, a spotted bag and gold loafers with spotted vamps, standing on a covered stone terrace in golden drizzle",
    pieces: [
      "Dec 14 2026 04:00, dalmatian print SS27 premium",
      "Blush pink lace and satin fitted dress, dalmatian pony hair panel",
      "Terracotta and scarlet floral and paisley embroidery, gold hardware, spotted bag, gold hoops",
      "Covered stone terrace in golden drizzle, gold loafers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Dalmatian print swim v2: railed with flaw, try-on only, remix
    // disabled, never a seed.
    id: "dalmatian-swim",
    railedOrder: 118,
    name: "Dalmatian Swim",
    img: lookDalmatianSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her collarbone and one hand on her hip with legs crossed, in a blush pink and terracotta swim-style two-piece with black dalmatian spot panels, terracotta floral embroidery, bright green color block side panels and gold hardware, gold hoop earrings, a spotted bag and brown loafers, standing in a rain streaked glass atrium at night with water behind her",
    flaw: "bright green color block side panels, palette drift",
    pieces: [
      "Dec 14 2026 04:00, dalmatian print SS27 swim",
      "Blush pink and terracotta swim-style two-piece, black dalmatian spot panels",
      "Terracotta floral embroidery, bright green color block side panels, gold hardware, gold hoops",
      "Rain streaked glass atrium at night, water behind her, brown loafers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Dalmatian print lingerie v2: visual gate clean, seedable.
    id: "dalmatian-lingerie",
    railedOrder: 117,
    name: "Dalmatian Lingerie",
    img: lookDalmatianLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised and one hand holding a spotted bag with legs crossed, in a blush pink lace and satin lingerie set with scarlet and terracotta floral lace, dalmatian spot panels, blush satin shorts and a long blush satin robe with dalmatian trim, gold hoop earrings and spotted loafers, standing on night stone steps",
    pieces: [
      "Dec 14 2026 04:00, dalmatian print SS27 lingerie",
      "Blush pink lace and satin lingerie set, dalmatian spot panels, satin shorts",
      "Scarlet and terracotta floral lace, long blush satin robe, gold hardware, gold hoops",
      "Night stone steps, spotted bag and spotted loafers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Regency costume drama mimic v2: visual gate clean, seedable.
    id: "regency-mimic",
    railedOrder: 124,
    name: "Regency Mimic",
    img: lookRegencyMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her coat collar with legs crossed, in a blush pink corseted puffball dress with floral embroidery under a terracotta frock coat style jacket with gold buckles, gold hoop earrings and buckled blush satin slippers, standing before a Miami Beach night glass facade with palm trees behind her",
    pieces: [
      "Dec 14 2026 06:00, regency costume drama SS27 mimic",
      "Blush pink corseted puffball dress, floral embroidery",
      "Terracotta frock coat style jacket, gold buckles, gold hoops",
      "Miami Beach night glass facade, palm trees, buckled satin slippers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Regency costume drama premium v2: railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "regency-premium",
    railedOrder: 123,
    name: "Regency Premium",
    img: lookRegencyPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair and one arm across her waist with legs apart, in a purple satin puffball overskirt and puff sleeves over a blush pink lace center panel and hem with terracotta floral and paisley embroidery and gold buckles, gold hoop earrings and blush buckled slippers, standing under a New York City porte-cochere at night",
    flaw: "purple base garment palette drift",
    pieces: [
      "Dec 14 2026 06:00, regency costume drama SS27 premium",
      "Purple satin puffball overskirt and puff sleeves, blush pink lace panel and hem",
      "Terracotta floral and paisley embroidery, gold buckles, gold hoops",
      "New York City porte-cochere at night, blush buckled slippers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Regency costume drama swim: visual gate clean, seedable, actual
    // two-piece.
    id: "regency-swim",
    railedOrder: 122,
    name: "Regency Swim",
    img: lookRegencySwim,
    alt: "{model}, long dark wavy hair and warm tan skin, arms behind her back with legs crossed, in a blush pink and terracotta floral swim-style two-piece with green floral side panels, gold buckle trim and a high-cut leg, gold hoop earrings and blush buckled slippers, standing on a Paris terrace in daylight with rooftops and the Eiffel Tower behind her",
    pieces: [
      "Dec 14 2026 06:00, regency costume drama SS27 swim",
      "Blush pink and terracotta floral swim-style two-piece, actual two-piece",
      "Green floral side panels, gold buckle trim, high-cut leg, gold hoops",
      "Paris terrace in daylight, rooftops and Eiffel Tower, blush buckled slippers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Regency costume drama lingerie v2: railed with flaw, try-on only,
    // remix disabled, never a seed.
    id: "regency-lingerie",
    railedOrder: 121,
    name: "Regency Lingerie",
    img: lookRegencyLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised with legs crossed, in a deep navy lace and satin two-piece set with a corset style lace top, scarlet floral lace, terracotta ribbon detail, matching satin lace-trim shorts and gold hardware, gold hoop earrings and navy buckled slippers, standing on Tokyo stone steps at night",
    flaw: "navy palette drift instead of blush pink",
    pieces: [
      "Dec 14 2026 06:00, regency costume drama SS27 lingerie",
      "Deep navy lace and satin two-piece set, corset style lace top, satin lace-trim shorts",
      "Scarlet floral lace, terracotta ribbon detail, gold hardware, gold hoops",
      "Tokyo stone steps at night, navy buckled slippers",
      IDENTITY_PIECE,
    ],
  },
  {
    // Practical matters shell windbreaker mimic v2: visual gate clean,
    // seedable.
    id: "shell-mimic",
    railedOrder: 128,
    name: "Shell Windbreaker Mimic",
    img: lookShellMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink and terracotta color block hooded shell windbreaker with a clear glossy hem panel and gold zip hardware over a blush pink floral satin midi slip dress, gold hoop earrings and gold ankle strap heels, standing on a waterfront pier boardwalk in daylight",
    pieces: [
      "Dec 14 2026 08:00, practical matters SS27 shell windbreaker mimic",
      "Blush pink and terracotta color block hooded shell windbreaker, clear glossy hem panel",
      "Blush pink floral satin midi slip dress, gold zip hardware, gold hoops",
      "Waterfront pier boardwalk in daylight, gold ankle strap heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Practical matters shell windbreaker premium: visual gate clean,
    // seedable.
    id: "shell-premium",
    railedOrder: 127,
    name: "Shell Windbreaker Premium",
    img: lookShellPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed in front of her with legs crossed, in a blush pink lace and satin dress with terracotta floral and paisley embroidery and a lace hem under a clear glossy blush shell hooded layer with gold hardware, gold hoop earrings and gold ankle strap heels, standing on a cobblestone city street at golden hour",
    pieces: [
      "Dec 14 2026 08:00, practical matters SS27 shell windbreaker premium",
      "Blush pink lace and satin dress, terracotta floral and paisley embroidery, lace hem",
      "Clear glossy blush shell hooded layer, gold hardware, gold hoops",
      "Cobblestone city street at golden hour, gold ankle strap heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Practical matters shell windbreaker swim: visual gate clean,
    // seedable, actual two-piece.
    id: "shell-swim",
    railedOrder: 126,
    name: "Shell Windbreaker Swim",
    img: lookShellSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, both arms raised overhead with legs crossed, in a blush pink swim-style two-piece with terracotta floral panels, a teal color block and gold zipper trim under a cropped clear shell jacket with blush, teal and gold panels worn open, gold hoop earrings and gold strap heels, standing on brownstone steps at sunset",
    pieces: [
      "Dec 14 2026 08:00, practical matters SS27 shell windbreaker swim",
      "Blush pink swim-style two-piece, actual two-piece, terracotta floral panels",
      "Teal color block, gold zipper trim, cropped clear shell jacket worn open, gold hoops",
      "Brownstone steps at sunset, gold strap heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Practical matters shell windbreaker lingerie v2: visual gate
    // clean, seedable.
    id: "shell-lingerie",
    railedOrder: 125,
    name: "Shell Windbreaker Lingerie",
    img: lookShellLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip with legs crossed, in a blush pink lace and satin two-piece set with scarlet floral embroidery and matching satin shorts under a blush glossy shell hooded jacket worn open, gold hoop earrings and blush pumps, standing in a rainy lantern lit covered arcade at night",
    pieces: [
      "Dec 14 2026 08:00, practical matters SS27 shell windbreaker lingerie",
      "Blush pink lace and satin two-piece set, scarlet floral embroidery, satin shorts",
      "Blush glossy shell hooded jacket worn open, gold hardware, gold hoops",
      "Rainy lantern lit covered arcade at night, blush pumps",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fancy footwork mimic: visual gate pass, clean, seedable.
    id: "fancyfootwork-mimic",
    railedOrder: 132,
    name: "Fancy Footwork Mimic",
    img: lookFancyFootworkMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand near her collarbone with legs crossed, in a blush pink floral satin wrap mini dress with a terracotta sash bow, blush ankle socks, gold hoop earrings and blush satin mules with terracotta rosettes, jeweled cabochons and gold bead charms, standing on a sunlit palm lined plaza",
    pieces: [
      "Dec 14 2026 10:00, fancy footwork SS27 mimic",
      "Blush pink floral satin wrap mini dress, terracotta sash bow",
      "Blush ankle socks, gold hoops, embellished satin mules with rosettes and jeweled cabochons",
      "Sunlit palm lined plaza in golden daylight",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fancy footwork premium: visual gate pass, clean, seedable,
    // shelf pass.
    id: "fancyfootwork-premium",
    railedOrder: 131,
    name: "Fancy Footwork Premium",
    img: lookFancyFootworkPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised overhead with legs crossed, in a blush pink lace and satin mini dress with terracotta paisley and floral embroidery, gold hardware and trim, green ankle socks, gold hoop earrings and blush satin mules with terracotta rosettes, jeweled cabochons and dangling charms, standing on a rooftop terrace at golden hour",
    pieces: [
      "Dec 14 2026 10:00, fancy footwork SS27 premium",
      "Blush pink lace and satin mini dress, terracotta paisley and floral embroidery",
      "Gold hardware and trim, green ankle socks, gold hoops, embellished satin mules",
      "Rooftop terrace at golden hour, city skyline behind her",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fancy footwork swim: visual gate pass, clean, seedable,
    // actual two-piece.
    id: "fancyfootwork-swim",
    railedOrder: 130,
    name: "Fancy Footwork Swim",
    img: lookFancyFootworkSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair, in a blush pink swim-style two-piece with terracotta rosette trim, teal color block panels, thin straps, high-cut leg and gold hardware, mismatched ankle socks, gold hoop earrings and blush satin mules with rosettes and jeweled cabochons, standing in a rainy glass atrium at night",
    pieces: [
      "Dec 14 2026 10:00, fancy footwork SS27 swim",
      "Blush pink swim-style two-piece, actual two-piece, terracotta rosette trim",
      "Teal color block panels, gold hardware, mismatched ankle socks, gold hoops",
      "Rainy glass atrium at night, embellished satin mules",
      IDENTITY_PIECE,
    ],
  },
  {
    // Fancy footwork lingerie v2: identity pass, railed with flaw,
    // never a seed, remix disabled.
    id: "fancyfootwork-lingerie",
    railedOrder: 129,
    name: "Fancy Footwork Lingerie",
    img: lookFancyFootworkLingerie,
    flaw: "bottom reads as blush satin shorts rather than clear lingerie brief, hips 38 against 25 waist not verified cleanly",
    alt: "{model}, long dark wavy hair and warm tan skin, hands behind her back with legs crossed, in a blush pink lace and satin top with scarlet floral rosette embroidery and gold hardware over blush satin shorts, green ankle socks, gold hoop earrings and blush satin mules with rosettes and jeweled cabochons, standing on a Paris cobblestone plaza at golden hour",
    pieces: [
      "Dec 14 2026 10:00, fancy footwork SS27 lingerie v2",
      "Blush pink lace and satin top, scarlet floral rosette embroidery, gold hardware",
      "Blush satin shorts, green ankle socks, gold hoops, embellished satin mules",
      "Paris cobblestone plaza at golden hour",
      IDENTITY_PIECE,
    ],
  },
  {
    // Soft serve pastels mimic: visual gate pass, clean, seedable.
    id: "softserve-mimic",
    railedOrder: 136,
    name: "Soft Serve Pastels Mimic",
    img: lookSoftServeMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with one arm across her body and a step forward, in a blush pink and lilac floral satin mini dress with a butter yellow sash and terracotta trim, gold hoop earrings, standing in a rain-streaked glass atrium",
    pieces: [
      "Dec 14 2026 12:00, soft serve pastels SS27 mimic",
      "Blush pink and lilac floral satin mini dress, butter yellow sash",
      "Terracotta trim, gold hoops",
      "Rain-streaked glass atrium",
      IDENTITY_PIECE,
    ],
  },
  {
    // Soft serve pastels premium: identity pass, shelf pass, railed
    // with flaw for legible background signage, never a seed, remix
    // disabled.
    id: "softserve-premium",
    railedOrder: 135,
    name: "Soft Serve Pastels Premium",
    img: lookSoftServePremium,
    flaw: "legible background signage text",
    alt: "{model}, long dark wavy hair windblown and warm tan skin, one hand on her hip and one hand behind her back with a bent knee, in a blush pink lace and satin mini dress with lilac and butter yellow floral and paisley embroidery, terracotta trim and gold hardware, gold hoop earrings, standing on a covered marina walkway at Palm Beach",
    pieces: [
      "Dec 14 2026 12:00, soft serve pastels SS27 premium",
      "Blush pink lace and satin mini dress, lilac and butter yellow floral and paisley embroidery",
      "Terracotta trim, gold hardware, gold hoops",
      "Covered marina walkway at Palm Beach",
      IDENTITY_PIECE,
    ],
  },
  {
    // Soft serve pastels swim: visual gate pass, clean, seedable,
    // actual two-piece, blurred background signage noted.
    id: "softserve-swim",
    railedOrder: 134,
    name: "Soft Serve Pastels Swim",
    img: lookSoftServeSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, arms down with a wide stance, in a blush pink and lilac swim-style two-piece with butter yellow floral trim, gold hardware and a high-cut leg, gold hoop earrings, standing on wet London pavement at night",
    pieces: [
      "Dec 14 2026 12:00, soft serve pastels SS27 swim",
      "Blush pink and lilac swim-style two-piece, actual two-piece, butter yellow floral trim",
      "Gold hardware, high-cut leg, gold hoops",
      "Wet London pavement at night, blurred background signage noted",
      IDENTITY_PIECE,
    ],
  },
  {
    // Soft serve pastels lingerie v2: visual gate pass, clean,
    // seedable, shelf pass.
    id: "softserve-lingerie",
    railedOrder: 133,
    name: "Soft Serve Pastels Lingerie",
    img: lookSoftServeLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, hands behind her head with legs in contrapposto, in a blush pink lace and satin set with lilac floral embroidery, butter yellow panels, gold hardware and trim and a blush satin robe, gold hoop earrings, standing in a rain-streaked glass atrium in Tokyo at night",
    pieces: [
      "Dec 14 2026 12:00, soft serve pastels SS27 lingerie v2",
      "Blush pink lace and satin set, lilac floral embroidery, butter yellow panels",
      "Gold hardware and trim, blush satin robe, gold hoops",
      "Rain-streaked glass atrium in Tokyo at night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Gingham mimic: visual gate clean, seedable.
    id: "gingham-mimic",
    railedOrder: 140,
    name: "Gingham Mimic",
    img: lookGinghamMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand at her dress strap with legs crossed, in a blush pink and ivory gingham floral satin mini dress with a terracotta sash bow and gold hardware, gold hoop earrings and black strappy heels, standing on a wet city street at dusk",
    pieces: [
      "Dec 14 2026 18:00, gingham SS27 mimic",
      "Blush pink and ivory gingham floral satin mini dress, terracotta sash bow",
      "Gold hardware, gold hoops, black strappy heels",
      "Wet city street at dusk, background street signage only",
      IDENTITY_PIECE,
    ],
  },
  {
    // Gingham premium: visual gate clean, seedable, shelf pass.
    id: "gingham-premium",
    railedOrder: 139,
    name: "Gingham Premium",
    img: lookGinghamPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised to a glass facade with legs crossed, in a blush pink lace and satin mini dress with red and ivory gingham panels, terracotta floral embroidery and gold zip hardware, gold hoop earrings and black strappy heels, standing beside a glass building at sunset",
    pieces: [
      "Dec 14 2026 18:00, gingham SS27 premium",
      "Blush pink lace and satin mini dress, red and ivory gingham panels",
      "Terracotta floral embroidery, gold zip hardware, gold hoops",
      "Glass facade at sunset",
      IDENTITY_PIECE,
    ],
  },
  {
    // Gingham swim: visual gate clean, seedable, actual two-piece.
    id: "gingham-swim",
    railedOrder: 138,
    name: "Gingham Swim",
    img: lookGinghamSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed with one hand on her thigh and legs crossed, in a red and ivory gingham swim-style two-piece with ivory floral trim and gold hardware, gold hoop earrings and gold strappy heels, standing on a marina dock at dusk",
    pieces: [
      "Dec 14 2026 18:00, gingham SS27 swim",
      "Red and ivory gingham swim-style two-piece, actual two-piece, ivory floral trim",
      "Gold hardware, gold hoops, gold strappy heels",
      "Marina dock at dusk",
      IDENTITY_PIECE,
    ],
  },
  {
    // Gingham lingerie v2: visual gate clean, seedable, shelf pass.
    // The v1 purple base take was superseded and is not railed.
    id: "gingham-lingerie",
    railedOrder: 137,
    name: "Gingham Lingerie",
    img: lookGinghamLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, hands behind her head with legs crossed, in a blush pink lace and satin two-piece set with red and ivory gingham panels, a terracotta sash and a long blush satin robe, gold hoop earrings and blush strappy heels, standing on a wet city street at night",
    pieces: [
      "Dec 14 2026 18:00, gingham SS27 lingerie v2",
      "Blush pink lace and satin two-piece set, red and ivory gingham panels",
      "Terracotta sash, long blush satin robe, gold hardware, gold hoops",
      "Wet city street at night, background street signage only",
      IDENTITY_PIECE,
    ],
  },
  {
    // Snazzy jeans mimic v2: visual gate clean, seedable, full
    // silhouette head to toe. The v1 take could not generate and
    // is not railed.
    id: "snazzyjeans-mimic",
    railedOrder: 144,
    name: "Snazzy Jeans Mimic",
    img: lookSnazzyJeansMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides with one leg forward, in a blush pink floral embroidered fitted long sleeve top and indigo straight leg jeans with floral embroidery and beading, a terracotta sash tie, gold hoop earrings and gold strappy heels, standing on a rainy covered marina promenade at night",
    pieces: [
      "Dec 15 2026 00:00, snazzy jeans mimic v2",
      "Blush pink floral fitted top, indigo straight leg jeans",
      "Floral embroidery and beading, terracotta sash, gold hoops, gold heels",
      "Rainy covered marina promenade at night, boats behind her",
      IDENTITY_PIECE,
    ],
  },
  {
    // Snazzy jeans premium: visual gate clean, seedable, shelf pass.
    id: "snazzyjeans-premium",
    railedOrder: 143,
    name: "Snazzy Jeans Premium",
    img: lookSnazzyJeansPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip with legs crossed, in a blush pink lace top with a satin drape off her shoulders and indigo straight leg jeans with terracotta floral embroidery, gold beading and paisley, gold hoop earrings and gold heels, standing on a marina dock at night",
    pieces: [
      "Dec 15 2026 00:00, snazzy jeans premium",
      "Blush pink lace top with satin drape, indigo straight leg jeans",
      "Terracotta floral embroidery, gold beading and paisley, gold hoops",
      "Marina dock at night, boats behind her",
      IDENTITY_PIECE,
    ],
  },
  {
    // Snazzy jeans swim: visual gate clean, seedable, actual two-piece.
    id: "snazzyjeans-swim",
    railedOrder: 142,
    name: "Snazzy Jeans Swim",
    img: lookSnazzyJeansSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, arms down with one hand on her thigh, in a blush pink and indigo denim blue swim-style two-piece with floral embroidery, thin straps, a high-cut leg and gold trim and hardware, gold hoop earrings and gold strappy heels, standing on a covered marina boardwalk at night",
    pieces: [
      "Dec 15 2026 00:00, snazzy jeans swim",
      "Blush pink and indigo denim blue swim-style two-piece, actual two-piece",
      "Floral embroidery motif, thin straps, high-cut leg, gold trim and hardware",
      "Covered marina boardwalk at night, string lights, rain",
      IDENTITY_PIECE,
    ],
  },
  {
    // Snazzy jeans lingerie v2: identity pass, railed with flaw,
    // try-on only, remix disabled, never a seed. The embroidered
    // jeans bottom persisted on the one regeneration.
    id: "snazzyjeans-lingerie",
    railedOrder: 141,
    name: "Snazzy Jeans Lingerie",
    img: lookSnazzyJeansLingerie,
    flaw: "garment substitution embroidered jeans bottom instead of matching lace and satin bottom piece, not an actual two-piece lingerie set",
    alt: "{model}, long dark wavy hair and warm tan skin, arms relaxed at her sides with one leg forward, in a blush pink lace top piece and embroidered indigo straight leg jeans with gold hardware, gold hoop earrings and black pointed heels, standing on a palm lined city street at sunset",
    pieces: [
      "Dec 15 2026 00:00, snazzy jeans lingerie v2",
      "Blush pink lace top piece, embroidered straight leg jeans bottom",
      "Gold hardware, gold hoops, black pointed heels",
      "Palm lined city street at sunset, background street signage only",
      IDENTITY_PIECE,
    ],
  },
  {
    // Pin stripes mimic: visual gate clean, seedable, shelf pass.
    id: "pinstripes-mimic",
    railedOrder: 148,
    name: "Pin Stripes Mimic",
    img: lookPinStripesMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand raised in a wave on pale Paris stone steps, in a blush pink and white pin stripe shirt with fan pleated cuffs and a sculpted hem and terracotta pin stripe trousers, gold hoop earrings and gold sandals, in daylight",
    pieces: [
      "Dec 15 2026 06:00, earn your pin stripes SS27 mimic",
      "Blush pink and white pin stripe shirt, fan pleated cuffs, sculpted hem",
      "Terracotta pin stripe trousers, gold buttons, gold hoops, gold sandals",
      "Pale Paris stone steps in daylight, raised wave arm",
      IDENTITY_PIECE,
    ],
  },
  {
    // Pin stripes premium: visual gate clean, seedable, shelf pass.
    id: "pinstripes-premium",
    railedOrder: 147,
    name: "Pin Stripes Premium",
    img: lookPinStripesPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, standing in a wide stance on a Tokyo rooftop terrace at night, in a blush pink satin pin stripe shirt with paisley and floral embroidery and a fan pleated cuff and terracotta pin stripe trousers with embroidery and gold hardware, gold hoop earrings and gold heels, city lights behind her",
    pieces: [
      "Dec 15 2026 06:00, earn your pin stripes SS27 premium",
      "Blush pink satin pin stripe shirt, paisley and floral embroidery",
      "Terracotta pin stripe trousers, embroidery, gold hardware, gold heels",
      "Tokyo rooftop terrace at night, wide stance",
      IDENTITY_PIECE,
    ],
  },
  {
    // Pin stripes swim: visual gate clean, seedable, actual two-piece.
    id: "pinstripes-swim",
    railedOrder: 146,
    name: "Pin Stripes Swim",
    img: lookPinStripesSwim,
    alt: "{model}, long dark wavy hair and warm tan skin, legs crossed with arms extended outside a hotel porte-cochere at night, in a matching blush pink pin stripe swim-style two-piece with terracotta trim, thin straps, a high-cut leg and gold hardware, gold hoop earrings and gold strappy heels",
    pieces: [
      "Dec 15 2026 06:00, earn your pin stripes SS27 swim",
      "Blush pink pin stripe swim-style two-piece, actual two-piece",
      "Terracotta trim, thin straps, high-cut leg, gold hardware, gold hoops",
      "Hotel porte-cochere at night, crossed legs, arms extended",
      IDENTITY_PIECE,
    ],
  },
  {
    // Pin stripes lingerie: visual gate clean, seedable, shelf pass.
    id: "pinstripes-lingerie",
    railedOrder: 145,
    name: "Pin Stripes Lingerie",
    img: lookPinStripesLingerie,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand behind her head on a marina boardwalk at night, in a matching blush pink pin stripe satin lingerie set with floral lace trim, thin straps, satin shorts bottom and gold hardware, gold hoop earrings and gold strappy heels, moored boats behind her",
    pieces: [
      "Dec 15 2026 06:00, earn your pin stripes SS27 lingerie",
      "Blush pink pin stripe satin lingerie set, floral lace trim",
      "Satin shorts bottom, thin straps, gold hardware, gold hoops, gold heels",
      "Marina boardwalk at night, hand behind head",
      IDENTITY_PIECE,
    ],
  },
  {
    // Evening jacket mimic: visual gate clean, seedable.
    id: "eveningjacket-mimic",
    railedOrder: 152,
    name: "Evening Jacket Mimic",
    img: lookEveningJacketMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair on a waterfront boardwalk in daylight, in a fitted blush pink brocade evening jacket with floral bead embroidery and gold buttons over an ivory lace top and terracotta tailored trousers, gold hoop earrings and blush pointed heels, city skyline across the water behind her",
    pieces: [
      "Dec 15 2026 12:00, dressy evening jacket SS27 mimic",
      "Blush pink brocade evening jacket, floral bead embroidery, gold buttons",
      "Ivory lace top, terracotta tailored trousers, gold hoops, blush heels",
      "Waterfront boardwalk in daylight, hand in hair",
      IDENTITY_PIECE,
    ],
  },
  {
    // Evening jacket premium: visual gate clean, seedable, shelf pass.
    id: "eveningjacket-premium",
    railedOrder: 151,
    name: "Evening Jacket Premium",
    img: lookEveningJacketPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip and one at her collar on a wet London street at night, in a blush pink brocade evening jacket with bronze floral embroidery and gold buttons and terracotta tailored trousers with embroidered pocket trim, gold hoop earrings and gold pointed heels, glass facade and street lights behind her",
    pieces: [
      "Dec 15 2026 12:00, dressy evening jacket SS27 premium",
      "Blush pink brocade evening jacket, bronze floral embroidery, gold buttons",
      "Terracotta tailored trousers, embroidered pocket trim, gold hoops, gold heels",
      "London glass facade at night, wet pavement, hand on hip",
      IDENTITY_PIECE,
    ],
  },
  {
    // Evening jacket swim: railed with flaw, hips fuller than canon,
    // remix disabled, never a seed.
    id: "eveningjacket-swim",
    railedOrder: 150,
    name: "Evening Jacket Swim",
    img: lookEveningJacketSwim,
    flaw: "hips read fuller than canon 38 against 25 waist",
    alt: "{model}, long dark wavy hair and warm tan skin, both hands behind her head on Palm Beach stone steps in daylight, in a matching blush pink and terracotta floral swim-style two-piece with gold trim, thin straps and a high-cut leg, gold hoop earrings and gold strappy heels, palm trees and marina behind her",
    pieces: [
      "Dec 15 2026 12:00, dressy evening jacket SS27 swim",
      "Blush pink and terracotta floral swim-style two-piece, actual two-piece",
      "Gold trim and hardware, thin straps, high-cut leg, gold hoops, gold heels",
      "Palm Beach stone steps in daylight, hands behind head",
      IDENTITY_PIECE,
    ],
  },
  {
    // Evening jacket lingerie: railed with flaw, jacket layered over
    // the set and satin shorts bottom, remix disabled, never a seed.
    id: "eveningjacket-lingerie",
    railedOrder: 149,
    name: "Evening Jacket Lingerie",
    img: lookEveningJacketLingerie,
    flaw: "blush brocade evening jacket layered over the set, bottom reads as satin shorts rather than matching lingerie bottom",
    alt: "{model}, long dark wavy hair and warm tan skin, one arm raised overhead on a marina boardwalk at night, in a blush pink brocade evening jacket with bronze floral embroidery and gold braid worn open over a blush pink lace top and blush satin shorts with lace trim, gold hoop earrings and blush strappy heels, moored boats behind her",
    pieces: [
      "Dec 15 2026 12:00, dressy evening jacket SS27 lingerie",
      "Blush pink lace top, blush satin shorts with lace trim",
      "Blush brocade evening jacket layered over the set, gold braid and buttons",
      "Marina boardwalk at night, arm raised overhead, gold hoops, blush heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Modern romanticism mimic: visual gate clean, seedable, shelf pass,
    // hips unverifiable under voluminous skirt, not a named flaw.
    id: "modernromanticism-mimic",
    railedOrder: 154,
    name: "Modern Romanticism Mimic",
    img: lookModernRomanticismMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, standing on a marina boardwalk at night, in a blush pink lace and chiffon layered corset gown with terracotta floral embroidery over an ivory satin slip at a high slit, gold hoop earrings and gold strappy heels, moored yachts and cafe lights behind her",
    pieces: [
      "Dec 15 2026 18:00, modern romanticism SS27 mimic",
      "Blush pink lace and chiffon layered corset gown, terracotta floral embroidery",
      "Ivory satin slip at the slit, gold hoops, gold heels",
      "Paris marina boardwalk at night, standing pose",
      IDENTITY_PIECE,
    ],
  },
  {
    // Modern romanticism premium: visual gate clean, seedable, shelf pass.
    id: "modernromanticism-premium",
    railedOrder: 153,
    name: "Modern Romanticism Premium",
    img: lookModernRomanticismPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand resting on her skirt in a stone arcade at night, in a blush pink floral wrap bodice with a draped terracotta satin skirt with floral embroidery and a high slit, gold hoop earrings, palm trees and waterfront lights behind her",
    pieces: [
      "Dec 15 2026 18:00, modern romanticism SS27 premium",
      "Blush pink floral wrap bodice, gold chain waist detail",
      "Draped terracotta satin skirt, floral embroidery, high slit, gold hoops",
      "Stone arcade at night, hand on skirt",
      IDENTITY_PIECE,
    ],
  },
  {
    // Coated co-ord mimic: visual gate clean, seedable, shelf pass.
    // Swim and lingerie slots blocked this run, no placeholder railed.
    id: "coatedcoord-mimic",
    railedOrder: 156,
    name: "Coated Co-ord Mimic",
    img: lookCoatedCoordMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink coated tailored blazer and matching knee skirt set with painted terracotta brushstroke panels and gold hardware, gold hoop earrings and designer heels, in a rain streaked glass atrium at night",
    pieces: [
      "Dec 16 2026 00:00, coated co-ord SS27 mimic",
      "Blush pink coated tailored blazer and matching knee skirt",
      "Painted terracotta brushstroke panels, gold hardware, gold hoops",
      "Rain streaked glass atrium at night, designer heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Coated co-ord premium: visual gate clean, seedable, shelf pass.
    id: "coatedcoord-premium",
    railedOrder: 155,
    name: "Coated Co-ord Premium",
    img: lookCoatedCoordPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink coated cropped blazer and matching mini skirt set with terracotta painted floral brushstroke panels and gold hardware, gold hoop earrings and gold heels, on wet night pavement",
    pieces: [
      "Dec 16 2026 00:00, coated co-ord SS27 premium",
      "Blush pink coated cropped blazer and matching mini skirt",
      "Terracotta painted floral brushstroke panels, gold hardware, gold hoops",
      "Wet night pavement, gold heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Short cuts playsuit mimic: visual gate clean, seedable.
    // Swim and lingerie slots empty this run, no placeholder railed.
    id: "shortcuts-mimic",
    railedOrder: 158,
    name: "Short Cuts Playsuit Mimic",
    img: lookShortCutsMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink shirting playsuit with patch pockets, rolled sleeves, drawstring waist, tailored shorts and terracotta floral embroidery, gold hoop earrings, on a marina boardwalk at night",
    pieces: [
      "Dec 16 2026 06:00, short cuts playsuit SS27 mimic",
      "Blush pink shirting playsuit, patch pockets, rolled sleeves",
      "Drawstring waist, tailored shorts, terracotta floral embroidery, gold hoops",
      "Marina boardwalk at night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Short cuts playsuit premium: visual gate clean, seedable, shelf pass.
    id: "shortcuts-premium",
    railedOrder: 157,
    name: "Short Cuts Playsuit Premium",
    img: lookShortCutsPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, in a blush pink tailored playsuit with terracotta paisley embroidery and a belted waist with gold hardware, gold hoop earrings, on a Paris terrace",
    pieces: [
      "Dec 16 2026 06:00, short cuts playsuit SS27 premium",
      "Blush pink tailored playsuit, terracotta paisley embroidery",
      "Belted waist, gold hardware, gold hoops",
      "Paris terrace",
      IDENTITY_PIECE,
    ],
  },
  {
    // Aloha attire SS27 mimic, New York City: visual gate pass, clean,
    // seedable. Head of rail above the premium.
    id: "alohaattire-mimic-nyc",
    railedOrder: 160,
    name: "Aloha Attire Mimic New York City",
    img: lookAlohaAttireMimicNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, weight on one leg with one forearm crossed low and the other arm extended at her side, in a blush pink aloha button-down shirt with terracotta hibiscus floral print and rolled sleeves, tailored blush shorts, gold hoop earrings and gold strappy heels, standing on a New York City rooftop terrace in daylight with the skyline behind her",
    pieces: [
      "Dec 16 2026 12:00, aloha attire SS27 mimic",
      "Blush pink aloha button-down shirt, terracotta hibiscus floral print, rolled sleeves",
      "Tailored blush shorts, gold hoops, gold strappy heels",
      "New York City rooftop terrace in daylight, skyline behind her",
      IDENTITY_PIECE,
    ],
  },
  {
    // Aloha attire SS27 premium, London: visual gate pass, clean,
    // seedable, shelf pass. Landed garment blush and terracotta, no
    // purple base.
    id: "alohaattire-premium-london",
    railedOrder: 159,
    name: "Aloha Attire Premium London",
    img: lookAlohaAttirePremiumLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, mid stride with one hand on her hip and elbow out, in a blush pink silk aloha shirt with terracotta hibiscus paisley embroidery and gold hardware, tailored blush shorts, gold hoop earrings and gold heels, standing on a covered London terrace at night in drizzle with warm backlit rim light",
    pieces: [
      "Dec 16 2026 12:00, aloha attire SS27 premium",
      "Blush pink silk aloha shirt, terracotta hibiscus paisley embroidery",
      "Tailored blush shorts, gold hardware, gold hoops, gold heels",
      "Covered London terrace at night, drizzle, warm backlit rim light",
      IDENTITY_PIECE,
    ],
  },
  {
    // Skinny scarves SS27 premium, Miami Beach night: visual gate
    // pass, clean, seedable, shelf pass. Mimic, swim and lingerie
    // blocked on v1, v2 and v3, empty, no placeholders. Head of
    // rail above aloha attire mimic. Trend source Fashionista
    // Spring 2027 trends Oct 9 2026, skinny scarves New York.
    // Module Skinny Scarves Lane Pose Smile.
    id: "skinnyscarves-premium-miamibeach",
    railedOrder: 161,
    name: "Skinny Scarves Premium Miami Beach",
    img: lookSkinnyScarvesPremiumMiamiBeach,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her pocket with legs crossed mid stride, in a blush pink silk fitted top with terracotta paisley embroidery, warm desert terracotta oversized culottes, a long narrow terracotta skinny scarf looped at her neck with trailing ends and gold tips, gold hoop earrings and gold strappy heels, standing on a wet Miami Beach street at night with palm trees and art deco facades behind her",
    pieces: [
      "Dec 16 2026 18:00, skinny scarves SS27 premium",
      "Blush pink silk fitted top, terracotta paisley embroidery",
      "Terracotta oversized culottes, long narrow terracotta skinny scarf with gold tips",
      "Gold hoops, gold strappy heels, Miami Beach night",
      IDENTITY_PIECE,
    ],
  },
  {
    // Unexpected peplum SS27 mimic: visual gate pass, no score,
    // clean, seedable. Head of rail above the premium. Swim and
    // lingerie could not generate this run, no placeholder railed.
    id: "unexpectedpeplum-mimic",
    railedOrder: 163,
    name: "Unexpected Peplum Mimic",
    img: lookUnexpectedPeplumMimic,
    alt: "{model}, long dark wavy hair and warm tan skin, arms crossed low holding a small ivory clutch, in a blush pink sculptural peplum top with a layered asymmetric flare at the waist and a terracotta knee skirt with paisley floral hem trim, gold hoop earrings and blush pointed heels, standing on a Dubai palm avenue in daylight",
    pieces: [
      "Dec 17 2026 06:00, unexpected peplum SS27 mimic",
      "Blush pink sculptural peplum top, layered asymmetric waist flare",
      "Terracotta knee skirt, paisley floral hem trim, gold hoops",
      "Dubai palm avenue in daylight, blush pointed heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Unexpected peplum SS27 premium: visual gate pass, no score,
    // clean, seedable, shelf pass.
    id: "unexpectedpeplum-premium",
    railedOrder: 162,
    name: "Unexpected Peplum Premium",
    img: lookUnexpectedPeplumPremium,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair, in a blush pink silk peplum top with terracotta paisley embroidery and a sculptural asymmetric flare, warm desert terracotta tailored knee skirt with gold hardware, gold hoop earrings and gold strappy heels, standing on Paris stone steps in daylight",
    pieces: [
      "Dec 17 2026 06:00, unexpected peplum SS27 premium",
      "Blush pink silk peplum top, terracotta paisley embroidery",
      "Warm desert terracotta tailored knee skirt, gold hardware, gold hoops",
      "Paris stone steps in daylight, gold strappy heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Anti-romance vinyl SS27 mimic, London 17:04 night: visual gate
    // pass, clean, seedable, shelf pass. Head of rail above the
    // premium. Swim and lingerie blocked on v1, v2 and v3, empty,
    // no placeholders railed.
    id: "antiromancevinyl-mimic-london",
    railedOrder: 165,
    name: "Anti-Romance Vinyl Mimic London",
    img: lookAntiRomanceVinylMimicLondon,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand on her hip with legs crossed, in a blush pink high-gloss vinyl structured zip jacket and a terracotta paisley sheath skirt with gold embroidery, gold hoop earrings and blush pointed heels, standing in a covered London arcade at night with warm lights behind her",
    pieces: [
      "Dec 17 2026 12:00, anti-romance vinyl SS27 mimic",
      "Blush pink high-gloss vinyl structured zip jacket, gold hardware",
      "Terracotta paisley sheath skirt, gold embroidery, gold hoops",
      "London covered arcade, 17:04 night, blush pointed heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Anti-romance vinyl SS27 premium, New York City 12:04 day:
    // visual gate pass, clean, seedable, shelf pass.
    id: "antiromancevinyl-premium-nyc",
    railedOrder: 164,
    name: "Anti-Romance Vinyl Premium NYC",
    img: lookAntiRomanceVinylPremiumNyc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed on stone steps, in a blush high-gloss vinyl jacket with terracotta paisley embroidery over a warm desert terracotta satin sheath dress with a gold chain belt, gold hoop earrings and blush strappy heels, standing on New York City brownstone steps in daylight",
    pieces: [
      "Dec 17 2026 12:00, anti-romance vinyl SS27 premium",
      "Blush high-gloss vinyl jacket, terracotta paisley embroidery",
      "Warm desert terracotta satin sheath dress, gold chain belt, gold hoops",
      "New York City brownstone steps, 12:04 day, blush strappy heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Scales and sequins SS27 mimic, Washington DC night: visual gate
    // pass, no score, clean, seedable, shelf pass. Head of rail above
    // the premium. Swim and lingerie blocked on v1, v2 and v3, empty,
    // no placeholders railed.
    id: "scalessequins-mimic-dc",
    railedOrder: 167,
    name: "Scales Sequins Mimic Washington DC",
    img: lookScalesSequinsMimicDc,
    alt: "{model}, long dark wavy hair and warm tan skin, one hand in her hair with legs crossed, in a blush pink sequin scale top and a terracotta disc scale skirt with paisley floral hem, gold hoop earrings and gold strappy heels, standing on a Washington DC lamplit promenade at night",
    pieces: [
      "Dec 17 2026 18:00, scales and sequins SS27 mimic",
      "Blush pink sequin scale top",
      "Terracotta disc scale skirt, paisley floral hem, gold hoops",
      "Washington DC lamplit promenade at night, gold strappy heels",
      IDENTITY_PIECE,
    ],
  },
  {
    // Scales and sequins SS27 premium, Dubai night: visual gate pass,
    // no score, clean, seedable, shelf pass.
    id: "scalessequins-premium-dubai",
    railedOrder: 166,
    name: "Scales Sequins Premium Dubai",
    img: lookScalesSequinsPremiumDubai,
    alt: "{model}, long dark wavy hair and warm tan skin, standing on stone steps with one leg forward through a thigh slit, in a blush pink overlapping sequin scale gown with terracotta paisley embroidery, gold hoop earrings and gold strappy heels, on Dubai stone steps at night with palm trees and city lights behind her",
    pieces: [
      "Dec 17 2026 18:00, scales and sequins SS27 premium",
      "Blush pink overlapping sequin scale gown, terracotta paisley embroidery",
      "Thigh slit, gold hoops, gold strappy heels",
      "Dubai stone steps at night, palm trees and city lights",
      IDENTITY_PIECE,
    ],
  },
];

/** The rail, latest look first. Everything below reads LOOKS, never RAIL_LOOKS. */
const LOOKS: Look[] = [...RAIL_LOOKS].sort((a, b) => b.railedOrder - a.railedOrder);

/**
 * Three of the model's four canonical photos. Reference only, by the owner's
 * ruling: they are not railed looks and they never seed a remix. The
 * fourth canonical, the coastal stone terrace, the owner ruled railed on
 * Dec 11 2026, so it lives in LOOKS as coastal-paisley instead.
 */
const REFERENCES = [
  {
    name: "Canonical: Paris satin shorts",
    img: refParisSatinShorts,
    alt: "{model} canonical photo: blush pink lace bustier and satin shorts with a blush satin robe in a Paris apartment",
  },
  {
    name: "Canonical: desert paisley",
    img: refDesertPaisley,
    alt: "{model} canonical photo: pink paisley swim-style two-piece in a desert canyon with red rock formations",
  },
  {
    name: "Canonical: Paris lace bottom",
    img: refParisLaceBottom,
    alt: "{model} canonical photo: blush pink lace bra and lace bottom with a blush satin robe in a Paris apartment",
  },
] as const;

const COLORWAYS = [
  { id: "signature", label: "Her palette" },
  { id: "blush", label: "Blush pink" },
  { id: "terracotta", label: "Terracotta" },
  { id: "paisley", label: "Paisley floral" },
  { id: "ivory", label: "Ivory cream" },
] as const;

const BOTTOMS = [
  { id: "keep", label: "As worn" },
  { id: "lace-bottom", label: "Lace bottom" },
  { id: "satin-shorts", label: "Satin shorts" },
  { id: "paisley-micro", label: "Paisley micro" },
  { id: "floral-skirt", label: "Floral wrap skirt" },
] as const;

const LAYERS = [
  { id: "keep", label: "As worn" },
  { id: "none", label: "No layer" },
  { id: "satin-robe", label: "Satin robe" },
  { id: "boho-kimono", label: "Boho kimono" },
  { id: "cropped-blazer", label: "Cropped blazer" },
] as const;

const HOSIERY = [
  { id: "keep", label: "As worn" },
  { id: "none", label: "Bare legs" },
  { id: "lace-stockings", label: "Lace stockings" },
  { id: "sheer-tights", label: "Sheer tights" },
] as const;

const ACCESSORIES = [
  { id: "gold-hoops", label: "Gold hoops" },
  { id: "bracelets", label: "Gold bracelets" },
  { id: "arm-bands", label: "Arm bands" },
  { id: "belly-jewel", label: "Belly jewel" },
  { id: "gold-clutch", label: "Gold clutch" },
] as const;

const SETTINGS = [
  { id: "keep", label: "As worn" },
  { id: "paris-apartment", label: "Paris apartment" },
  { id: "desert-canyon", label: "Desert canyon" },
  { id: "coastal-terrace", label: "Coastal terrace" },
  { id: "dressing-room", label: "This dressing room" },
  { id: "white-studio", label: "White studio" },
] as const;

const HAIR = [
  { id: "long-waves", label: "Long dark waves" },
  { id: "soft-waves", label: "Soft waves, one shoulder" },
  { id: "wind-blown", label: "Wind-blown" },
  { id: "side-swept", label: "Side-swept" },
] as const;

const POSES = [
  { id: "keep", label: "As worn" },
  { id: "front", label: "Facing camera" },
  { id: "over-shoulder", label: "Over shoulder" },
  { id: "seated-ledge", label: "Seated" },
  { id: "leaning", label: "Leaning" },
  { id: "walking", label: "Walking" },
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
                  ? "rounded-full bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--on-accent)] ring-2 ring-[var(--gold)]"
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

const RAIL_FILTERS: { id: RailFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "approved", label: ROOM_CONFIG.approval.approved },
  { id: "disapproved", label: ROOM_CONFIG.approval.disapproved },
  { id: "unreviewed", label: ROOM_CONFIG.approval.unreviewed },
  { id: "seedable", label: ROOM_CONFIG.status.seedable },
  { id: "flaw", label: ROOM_CONFIG.status.flaw },
];

/**
 * Owner approval thumbs for one look. One tap sets the verdict, tapping
 * the active thumb again clears it back to unreviewed, tapping the
 * other thumb switches it. Approval is the owner verdict on the photo only:
 * it never changes flaw or seedable state.
 */
function ThumbButtons(props: {
  lookName: string;
  verdict: Verdict | undefined;
  size?: "card" | "detail" | "review";
  disabled?: boolean;
  onVote: (verdict: Verdict) => void;
}) {
  const size = props.size ?? "card";
  const base =
    size === "review"
      ? "flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-4 text-base font-bold"
      : size === "detail"
        ? "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold"
        : "inline-flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-2 text-[11px] font-bold whitespace-nowrap";
  const iconSize = size === "review" ? 24 : size === "detail" ? 18 : 15;
  const approved = props.verdict === "approved";
  const disapproved = props.verdict === "disapproved";
  return (
    <div className={size === "card" ? "flex gap-1.5" : "flex flex-wrap justify-center gap-2"}>
      <button
        type="button"
        aria-pressed={approved}
        aria-label={
          approved
            ? `Clear approval on ${props.lookName}`
            : `${ROOM_CONFIG.approval.approve} ${props.lookName}`
        }
        disabled={props.disabled}
        onClick={() => props.onVote("approved")}
        className={`${base} ${
          approved
            ? "bg-emerald-600 text-white ring-2 ring-emerald-300"
            : "border border-emerald-700/50 bg-[var(--surface)] text-emerald-700 dark:text-emerald-300"
        } disabled:opacity-60`}
      >
        <ThumbsUp size={iconSize} aria-hidden className={approved ? "fill-current" : ""} />
        {ROOM_CONFIG.approval.approve}
      </button>
      <button
        type="button"
        aria-pressed={disapproved}
        aria-label={
          disapproved
            ? `Clear disapproval on ${props.lookName}`
            : `${ROOM_CONFIG.approval.disapprove} ${props.lookName}`
        }
        disabled={props.disabled}
        onClick={() => props.onVote("disapproved")}
        className={`${base} ${
          disapproved
            ? "bg-red-700 text-white ring-2 ring-red-300"
            : "border border-red-700/50 bg-[var(--surface)] text-red-700 dark:text-red-300"
        } disabled:opacity-60`}
      >
        <ThumbsDown size={iconSize} aria-hidden className={disapproved ? "fill-current" : ""} />
        {ROOM_CONFIG.approval.disapprove}
      </button>
    </div>
  );
}

type InspectTarget =
  | { kind: "look"; id: BaseId }
  | { kind: "variation"; id: number }
  | { kind: "reference"; index: number };

interface InspectBadge {
  label: string;
  tone: "approved" | "disapproved" | "neutral" | "flaw" | "seedable";
}

/**
 * Fullscreen inspect viewer. Pinch to zoom, double tap to toggle zoom,
 * drag to pan while zoomed, mouse wheel to zoom on desktop, and
 * buttons for zoom in, zoom out, fit, 100 percent, and reset. At fit
 * size a sideways swipe steps to the previous or next photo and a
 * vertical swipe closes. The parent keys this component by photo, so
 * stepping to another photo always starts back at fit.
 */
function InspectViewer(props: {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  badges: InspectBadge[];
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  children?: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    startTx: number;
    startTy: number;
    startedAt: number;
  } | null>(null);
  const pinchRef = useRef<{
    startDist: number;
    startScale: number;
    startTx: number;
    startTy: number;
    startMidX: number;
    startMidY: number;
  } | null>(null);
  const lastTapRef = useRef<{ t: number; x: number; y: number } | null>(null);

  const fitScale =
    natural && box.w > 0 && box.h > 0
      ? Math.min(box.w / natural.w, box.h / natural.h)
      : 0.3;
  const imgW = natural ? natural.w * fitScale : box.w;
  const imgH = natural ? natural.h * fitScale : box.h;
  const actualScale = 1 / fitScale;
  const minScale = Math.min(1, actualScale);
  const maxScale = Math.min(12, Math.max(4, actualScale * 4));
  const percent = Math.round(view.scale * fitScale * 100);

  const dimsRef = useRef({ box, imgW, imgH, minScale, maxScale, fitScale });
  dimsRef.current = { box, imgW, imgH, minScale, maxScale, fitScale };

  function clampView(next: { scale: number; tx: number; ty: number }) {
    const dims = dimsRef.current;
    const scale = Math.min(dims.maxScale, Math.max(dims.minScale, next.scale));
    const maxTx = Math.max(0, (dims.imgW * scale - dims.box.w) / 2);
    const maxTy = Math.max(0, (dims.imgH * scale - dims.box.h) / 2);
    return {
      scale,
      tx: Math.min(maxTx, Math.max(-maxTx, next.tx)),
      ty: Math.min(maxTy, Math.max(-maxTy, next.ty)),
    };
  }

  /** Zoom keeping the point at (px, py), relative to stage center, pinned. */
  function zoomAt(nextScale: number, px: number, py: number) {
    const current = viewRef.current;
    const dims = dimsRef.current;
    const scale = Math.min(dims.maxScale, Math.max(dims.minScale, nextScale));
    const ratio = scale / current.scale;
    setView(
      clampView({
        scale,
        tx: px - (px - current.tx) * ratio,
        ty: py - (py - current.ty) * ratio,
      }),
    );
  }

  function resetView() {
    setView({ scale: 1, tx: 0, ty: 0 });
  }

  // Measure the stage so fit, 100 percent, and pan limits are real.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) setBox({ w: rect.width, h: rect.height });
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Lock page scroll behind the viewer.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Wheel zoom toward the cursor. Native listener so preventDefault
  // actually stops the page from scrolling or browser zooming.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const rect = stage!.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      const factor = Math.exp(-event.deltaY * 0.0016);
      zoomAt(viewRef.current.scale * factor, px, py);
    }
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
    // zoomAt reads live refs, so one binding is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { onClose, onPrev, onNext } = props;
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onPrev();
      } else if (event.key === "+" || event.key === "=") {
        zoomAt(viewRef.current.scale * 1.4, 0, 0);
      } else if (event.key === "-") {
        zoomAt(viewRef.current.scale / 1.4, 0, 0);
      } else if (event.key === "0") {
        resetView();
      } else if (event.key === "1") {
        zoomAt(1 / dimsRef.current.fitScale, 0, 0);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, onPrev, onNext]);

  function stagePoint(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: event.clientX, y: event.clientY, cx: 0, cy: 0 };
    return {
      x: event.clientX,
      y: event.clientY,
      cx: event.clientX - rect.left - rect.width / 2,
      cy: event.clientY - rect.top - rect.height / 2,
    };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    stageRef.current?.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      if (!a || !b) return;
      const rect = stageRef.current?.getBoundingClientRect();
      pinchRef.current = {
        startDist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
        startScale: viewRef.current.scale,
        startTx: viewRef.current.tx,
        startTy: viewRef.current.ty,
        startMidX: rect ? (a.x + b.x) / 2 - rect.left - rect.width / 2 : 0,
        startMidY: rect ? (a.y + b.y) / 2 - rect.top - rect.height / 2 : 0,
      };
      dragRef.current = null;
      lastTapRef.current = null;
    } else if (pointersRef.current.size === 1) {
      dragRef.current = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTx: viewRef.current.tx,
        startTy: viewRef.current.ty,
        startedAt: Date.now(),
      };
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pinchRef.current && pointersRef.current.size >= 2) {
      const [a, b] = [...pointersRef.current.values()];
      if (!a || !b) return;
      const pinch = pinchRef.current;
      const dist = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      const rect = stageRef.current?.getBoundingClientRect();
      const midX = rect ? (a.x + b.x) / 2 - rect.left - rect.width / 2 : pinch.startMidX;
      const midY = rect ? (a.y + b.y) / 2 - rect.top - rect.height / 2 : pinch.startMidY;
      const scale = pinch.startScale * (dist / pinch.startDist);
      const ratio = scale / pinch.startScale;
      setView(
        clampView({
          scale,
          tx: midX - (pinch.startMidX - pinch.startTx) * ratio,
          ty: midY - (pinch.startMidY - pinch.startTy) * ratio,
        }),
      );
      return;
    }

    const drag = dragRef.current;
    if (drag && drag.id === event.pointerId && viewRef.current.scale > 1.01) {
      setView(
        clampView({
          scale: viewRef.current.scale,
          tx: drag.startTx + (event.clientX - drag.startX),
          ty: drag.startTy + (event.clientY - drag.startY),
        }),
      );
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const wasPinching = pinchRef.current !== null;
    pointersRef.current.delete(event.pointerId);

    if (wasPinching) {
      if (pointersRef.current.size < 2) {
        pinchRef.current = null;
        // Hand the remaining finger a fresh drag origin so the photo
        // does not jump when the pinch ends.
        const remaining = [...pointersRef.current.entries()][0];
        dragRef.current = remaining
          ? {
              id: remaining[0],
              startX: remaining[1].x,
              startY: remaining[1].y,
              startTx: viewRef.current.tx,
              startTy: viewRef.current.ty,
              startedAt: Date.now(),
            }
          : null;
      }
      return;
    }

    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.id !== event.pointerId || event.type === "pointercancel") return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const duration = Date.now() - drag.startedAt;

    // Double tap or double click toggles between fit and close up.
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && duration < 400) {
      const now = Date.now();
      const last = lastTapRef.current;
      if (
        last &&
        now - last.t < 350 &&
        Math.hypot(event.clientX - last.x, event.clientY - last.y) < 48
      ) {
        lastTapRef.current = null;
        const point = stagePoint(event);
        if (viewRef.current.scale > 1.05) {
          resetView();
        } else {
          zoomAt(Math.max(2, Math.min(actualScale, 4)), point.cx, point.cy);
        }
      } else {
        lastTapRef.current = { t: now, x: event.clientX, y: event.clientY };
      }
      return;
    }

    // At fit size, swipes navigate or close instead of panning.
    if (viewRef.current.scale <= 1.05) {
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) onNext();
        else onPrev();
      } else if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        onClose();
      }
    }
  }

  const badgeClass: Record<InspectBadge["tone"], string> = {
    approved: "bg-emerald-600 text-white",
    disapproved: "bg-red-700 text-white",
    seedable: "bg-emerald-600/25 text-emerald-200 ring-1 ring-emerald-400/60",
    flaw: "bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/60",
    neutral: "bg-white/15 text-white ring-1 ring-white/30",
  };
  const controlClass =
    "inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white backdrop-blur disabled:opacity-50";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${props.title}`}
      className="fixed inset-0 z-[70] flex flex-col bg-black text-white"
    >
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-5xl items-start gap-3 px-4 pt-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-display truncate text-xl tracking-wide sm:text-2xl">
              {props.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {props.badges.map((badge) => (
                <span
                  key={badge.label}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass[badge.tone]}`}
                >
                  {badge.tone === "flaw" && <Flag size={11} aria-hidden />}
                  {badge.label}
                </span>
              ))}
            </div>
            {props.subtitle && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/70">
                {props.subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close inspect of ${props.title}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-semibold"
          >
            <X size={16} aria-hidden /> Close
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        role="img"
        aria-label={`${props.alt}. Pinch or double tap to zoom, drag to pan, swipe sideways for the next photo.`}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          src={props.src}
          alt=""
          draggable={false}
          onLoad={(event) =>
            setNatural({
              w: event.currentTarget.naturalWidth,
              h: event.currentTarget.naturalHeight,
            })
          }
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
          style={{
            width: imgW > 0 ? imgW : undefined,
            height: imgH > 0 ? imgH : undefined,
            transform: `translate(-50%, -50%) translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
          }}
        />
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous photo"
          className="absolute top-1/2 left-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur"
        >
          <ChevronLeft size={22} aria-hidden />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next photo"
          className="absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur"
        >
          <ChevronRight size={22} aria-hidden />
        </button>
        <span
          aria-live="polite"
          className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white/90"
        >
          {percent}%{view.scale <= 1.01 ? " · fit" : ""}
        </span>
      </div>

      <div className="pb-safe">
        <div className="mx-auto w-full max-w-5xl px-4 pt-2 pb-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={onPrev} aria-label="Previous photo in inspect" className={controlClass}>
              <ChevronLeft size={16} aria-hidden /> Prev
            </button>
            <button
              type="button"
              onClick={() => zoomAt(view.scale / 1.4, 0, 0)}
              disabled={view.scale <= minScale + 0.001}
              aria-label="Zoom out"
              className={controlClass}
            >
              <ZoomOut size={16} aria-hidden /> <Minus size={14} aria-hidden />
            </button>
            <span className="min-w-14 text-center text-sm font-bold" aria-label={`Zoom ${percent} percent`}>
              {percent}%
            </span>
            <button
              type="button"
              onClick={() => zoomAt(view.scale * 1.4, 0, 0)}
              disabled={view.scale >= maxScale - 0.001}
              aria-label="Zoom in"
              className={controlClass}
            >
              <ZoomIn size={16} aria-hidden /> <Plus size={14} aria-hidden />
            </button>
            <button type="button" onClick={resetView} aria-label="Fit photo to screen" className={controlClass}>
              Fit
            </button>
            <button
              type="button"
              onClick={() => zoomAt(actualScale, 0, 0)}
              aria-label="Zoom to 100 percent"
              className={controlClass}
            >
              100%
            </button>
            <button type="button" onClick={resetView} aria-label="Reset zoom" className={controlClass}>
              <RotateCcw size={15} aria-hidden /> Reset
            </button>
            <button type="button" onClick={onNext} aria-label="Next photo in inspect" className={controlClass}>
              Next <ChevronRight size={16} aria-hidden />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-white/60">
            Pinch or double tap to zoom. Drag to pan. Swipe sideways for
            another photo, swipe up or down or press Esc to close.
          </p>
          {props.children && <div className="mt-2.5">{props.children}</div>}
        </div>
      </div>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const mirrorRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number; t: number } | null>(null);

  // The mirror opens on the latest railed look, same latest-to-top rule.
  const [baseId, setBaseId] = useState<BaseId>(() => LOOKS[0]?.id ?? "coastal-paisley");
  const [colorway, setColorway] = useState<Colorway>("signature");
  const [bottom, setBottom] = useState<Bottom>("keep");
  const [layer, setLayer] = useState<Layer>("keep");
  const [hosiery, setHosiery] = useState<Hosiery>("keep");
  const [accessories, setAccessories] = useState<Accessory[]>(["gold-hoops"]);
  const [setting, setSetting] = useState<Setting>("keep");
  const [hair, setHair] = useState<Hair>("long-waves");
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
  // Fast review: the look on screen, or null when review mode is closed.
  const [reviewId, setReviewId] = useState<BaseId | null>(null);
  const [reviewDone, setReviewDone] = useState(false);
  // Fullscreen inspect viewer target, or null when it is closed.
  const [inspect, setInspect] = useState<InspectTarget | null>(null);
  // Palette comes from the room config; the system scheme picks the set.
  const [darkScheme, setDarkScheme] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => setDarkScheme(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const variationsQuery = useQuery({
    queryKey: ["variations"],
    queryFn: () => api.listVariations({ limit: 100 }),
  });
  // Latest variation first, enforced here as well as in the server query.
  const variations = useMemo(
    () => [...(variationsQuery.data?.variations ?? [])].sort((a, b) => b.id - a.id),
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
    const merged = new Map<string, Verdict>();
    for (const approval of approvalsQuery.data?.approvals ?? []) {
      merged.set(approval.baseId, approval.verdict);
    }
    return merged;
  }, [approvalsQuery.data]);
  const approvedCount = LOOKS.filter((look) => verdictByBase.get(look.id) === "approved").length;
  const disapprovedCount = LOOKS.filter(
    (look) => verdictByBase.get(look.id) === "disapproved",
  ).length;
  const unreviewedCount = LOOKS.length - approvedCount - disapprovedCount;

  // Filters keep the default latest-first rail order, they only narrow it.
  const shownLooks = useMemo(() => {
    switch (railFilter) {
      case "approved":
        return LOOKS.filter((look) => verdictByBase.get(look.id) === "approved");
      case "disapproved":
        return LOOKS.filter((look) => verdictByBase.get(look.id) === "disapproved");
      case "unreviewed":
        return LOOKS.filter((look) => !verdictByBase.has(look.id));
      case "seedable":
        return LOOKS.filter((look) => !flawByBase.has(look.id));
      case "flaw":
        return LOOKS.filter((look) => flawByBase.has(look.id));
      default:
        return LOOKS;
    }
  }, [railFilter, verdictByBase, flawByBase]);

  const reviewLook = reviewId ? (LOOKS.find((look) => look.id === reviewId) ?? null) : null;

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
    mutationFn: (args: { baseId: BaseId; verdict: Verdict | null }) =>
      api.setApproval(args),
    // Optimistic: the thumb flips on tap, the server row catches up.
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: ["look-approvals"] });
      const previous = queryClient.getQueryData<{ approvals: { baseId: string; verdict: Verdict; updatedAt: string }[] }>([
        "look-approvals",
      ]);
      queryClient.setQueryData<{ approvals: { baseId: string; verdict: Verdict; updatedAt: string }[] }>(
        ["look-approvals"],
        (old) => {
          const rest = (old?.approvals ?? []).filter((a) => a.baseId !== args.baseId);
          return {
            approvals:
              args.verdict === null
                ? rest
                : [
                    ...rest,
                    {
                      baseId: args.baseId,
                      verdict: args.verdict,
                      updatedAt: new Date().toISOString(),
                    },
                  ],
          };
        },
      );
      return { previous };
    },
    onSuccess: () => setApprovalError(null),
    onError: (error, _args, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["look-approvals"], context.previous);
      }
      setApprovalError(
        error instanceof Error ? error.message : "Could not save that verdict. Tap again.",
      );
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["look-approvals"] }),
  });

  /** One tap toggle: same thumb clears, other thumb switches. */
  function vote(id: BaseId, verdict: Verdict) {
    const current = verdictByBase.get(id);
    setApproval.mutate({ baseId: id, verdict: current === verdict ? null : verdict });
  }

  function openFastReview() {
    const first = LOOKS.find((look) => !verdictByBase.has(look.id));
    setReviewDone(!first);
    setReviewId(first?.id ?? null);
    if (!first) setReviewId(LOOKS[0]?.id ?? null);
  }

  function closeFastReview() {
    setReviewId(null);
    setReviewDone(false);
  }

  /** Vote in fast review, then auto advance to the next unreviewed look. */
  function reviewVote(verdict: Verdict) {
    if (!reviewId) return;
    const currentId = reviewId;
    setApproval.mutate({ baseId: currentId, verdict });
    const next = LOOKS.find(
      (look) => look.id !== currentId && !verdictByBase.has(look.id),
    );
    if (next) {
      setReviewId(next.id);
    } else {
      setReviewDone(true);
    }
  }

  function reviewSkip() {
    if (!reviewId) return;
    const index = LOOKS.findIndex((look) => look.id === reviewId);
    const after = LOOKS.slice(index + 1).find((look) => !verdictByBase.has(look.id));
    const wrapped = LOOKS.slice(0, index).find((look) => !verdictByBase.has(look.id));
    const next = after ?? wrapped;
    if (next) setReviewId(next.id);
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
      if (inspect || reviewId) return;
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
  }, [baseId, inspect, reviewId]);

  // Swipe left for the next look, swipe right for the previous one.
  // Pointer events cover touch and desktop mouse drag alike.
  function onMirrorPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    swipeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      t: Date.now(),
    };
  }

  function onMirrorPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // A plain tap on the mirror opens the fullscreen inspect viewer.
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - start.t < 500) {
      setInspect(
        mirrorVariation
          ? { kind: "variation", id: mirrorVariation.id }
          : { kind: "look", id: baseId },
      );
      return;
    }
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    stepLook(dx < 0 ? 1 : -1);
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
    setHair("long-waves");
    setAccessories(["gold-hoops"]);
    setTwist("");
    setRenderError(null);
  }

  function toggleAccessory(id: Accessory) {
    setAccessories((current) =>
      current.includes(id) ? current.filter((a) => a !== id) : [...current, id],
    );
  }

  const inspectLook =
    inspect?.kind === "look"
      ? (LOOKS.find((look) => look.id === inspect.id) ?? null)
      : null;
  const inspectVariation =
    inspect?.kind === "variation"
      ? (variations.find((v) => v.id === inspect.id) ?? null)
      : null;
  const inspectReference =
    inspect?.kind === "reference" ? (REFERENCES[inspect.index] ?? null) : null;

  /** Step the inspect viewer; the viewer remounts per photo, resetting zoom. */
  function stepInspect(direction: 1 | -1) {
    if (!inspect) return;
    if (inspect.kind === "look") {
      const index = LOOKS.findIndex((look) => look.id === inspect.id);
      const next = LOOKS[(index + direction + LOOKS.length) % LOOKS.length];
      if (next) {
        setInspect({ kind: "look", id: next.id });
        setBaseId(next.id);
        setMirrorVariationId(null);
      }
    } else if (inspect.kind === "variation") {
      if (variations.length === 0) return;
      const index = variations.findIndex((v) => v.id === inspect.id);
      const next =
        variations[(index + direction + variations.length) % variations.length];
      if (next) setInspect({ kind: "variation", id: next.id });
    } else {
      const nextIndex =
        (inspect.index + direction + REFERENCES.length) % REFERENCES.length;
      setInspect({ kind: "reference", index: nextIndex });
    }
  }

  const mirrorTitle = mirrorVariation ? mirrorVariation.title : baseLook.name;
  const mirrorPieces = mirrorVariation
    ? specSummary(mirrorVariation.spec)
    : baseLook.pieces;

  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
      style={
        paletteVars(
          darkScheme ? ROOM_CONFIG.palette.dark : ROOM_CONFIG.palette.light,
        ) as CSSProperties
      }
    >
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <main className="mx-auto w-full max-w-6xl px-4 pb-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(340px,460px)_1fr]">
          {/* The mirror */}
          <section ref={mirrorRef} aria-label="Mirror" className="scroll-mt-4 lg:sticky lg:top-4 lg:self-start">
            <div className="flex items-stretch gap-2 pt-4">
              <div aria-hidden className="flex flex-col items-center justify-between py-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="bulb-dot block h-2 w-2 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_2px_rgba(217,164,65,0.55)]"
                    style={{ animation: `bulb-glow 2.6s ease-in-out ${i * 0.22}s infinite` }}
                  />
                ))}
              </div>

              <div
                className="relative flex-1 touch-pan-y overflow-hidden rounded-t-[10rem] rounded-b-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)] shadow-[0_0_32px_rgba(185,138,47,0.30)] ring-1 ring-[var(--gold)] select-none"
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
                    alt={fillModel(baseLook.alt)}
                    draggable={false}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                )}

                {render.isPending && (
                  <div className="absolute inset-0 flex flex-col items-center justify-end bg-[var(--cocoa)]/60 pb-8">
                    <div className="h-1 w-40 overflow-hidden rounded-full bg-white/25">
                      <div
                        className="render-shimmer-bar h-full w-16 rounded-full bg-[var(--gold-bright)]"
                        style={{ animation: "render-shimmer 1.4s ease-in-out infinite" }}
                      />
                    </div>
                    <p className="mt-3 text-sm font-medium text-white">
                      Rendering the variation… {elapsed}s
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setInspect(
                      mirrorVariation
                        ? { kind: "variation", id: mirrorVariation.id }
                        : { kind: "look", id: baseId },
                    )
                  }
                  aria-label={`Inspect ${mirrorTitle} fullscreen and zoom`}
                  className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)] bg-[var(--cocoa)]/70 px-3.5 py-2.5 text-sm font-bold text-[var(--gold-bright)] backdrop-blur transition hover:bg-[var(--cocoa)]/90"
                >
                  <ZoomIn size={16} aria-hidden /> Inspect
                </button>
                <button
                  type="button"
                  onClick={randomLook}
                  aria-label="Show a random look (press S)"
                  title="Random look (S)"
                  className="absolute right-3 bottom-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--gold)] bg-[var(--cocoa)]/70 text-base font-bold text-[var(--gold-bright)] backdrop-blur transition hover:bg-[var(--cocoa)]/90"
                >
                  S
                </button>
              </div>

              <div aria-hidden className="flex flex-col items-center justify-between py-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="bulb-dot block h-2 w-2 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_2px_rgba(217,164,65,0.55)]"
                    style={{ animation: `bulb-glow 2.6s ease-in-out ${i * 0.22 + 0.4}s infinite` }}
                  />
                ))}
              </div>
            </div>

            <div className="px-6 pt-4 text-center">
              <p className="text-sm text-[var(--dim)]">
                <span className="font-display text-lg tracking-wide text-[var(--blush-deep)]">
                  {ROOM_CONFIG.model.name}
                </span>
                {" "}· {ROOM_CONFIG.model.styleLine} · {ROOM_CONFIG.model.measurements}
              </p>
              <h1 className="font-display text-3xl tracking-wide text-[var(--blush-deep)]">
                {mirrorTitle}
              </h1>
              {mirrorPieces.length > 0 && (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  {mirrorPieces.join(" · ")}
                </p>
              )}
              <p className="mt-2 text-xs text-[var(--dim)]">
                Tap the mirror or Inspect to zoom in fullscreen. Swipe for
                the previous or next look, or press S for a random look.
              </p>
              {!mirrorVariation && (
                <div className="mt-3">
                  <ThumbButtons
                    lookName={baseLook.name}
                    verdict={verdictByBase.get(baseLook.id)}
                    size="detail"
                    onVote={(verdict) => vote(baseLook.id, verdict)}
                  />
                  <p className="mt-1.5 text-xs text-[var(--dim)]" aria-live="polite">
                    {verdictByBase.get(baseLook.id) === "approved"
                      ? `${ROOM_CONFIG.approval.approved}. Tap ${ROOM_CONFIG.approval.approve} again to clear the ${ROOM_CONFIG.approval.ownerVerdict}.`
                      : verdictByBase.get(baseLook.id) === "disapproved"
                        ? `${ROOM_CONFIG.approval.disapproved}. Tap ${ROOM_CONFIG.approval.disapprove} again to clear the ${ROOM_CONFIG.approval.ownerVerdict}.`
                        : `${ROOM_CONFIG.approval.unreviewed}. One tap sets the ${ROOM_CONFIG.approval.ownerVerdict}.`}
                  </p>
                </div>
              )}
              {mirrorVariation && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--on-accent)]">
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
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--terracotta)] bg-[var(--terracotta)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--terracotta)]">
                        <Flag size={12} aria-hidden /> Railed with flaw: {fillModel(baseFlaw)}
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
                        className="rounded-full bg-[var(--terracotta)] px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-60"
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
                    <p role="alert" className="mt-2 text-xs text-[var(--terracotta)]">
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
              <h2 className="font-display text-xl tracking-wide text-[var(--blush-deep)]">
                {ROOM_CONFIG.brand.railName}
              </h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Newest at the top. Thumbs up or thumbs down on any look, right
                here. Approval is the {ROOM_CONFIG.approval.ownerVerdict} on the photo and stays separate
                from seedable: approving a flaw look does not make it a remix
                seed.
              </p>
              <dl
                aria-label="Rail counts"
                className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-6"
              >
                {[
                  { label: ROOM_CONFIG.approval.approved, value: approvedCount },
                  { label: ROOM_CONFIG.approval.disapproved, value: disapprovedCount },
                  { label: ROOM_CONFIG.approval.unreviewed, value: unreviewedCount },
                  { label: ROOM_CONFIG.status.total, value: LOOKS.length },
                  { label: ROOM_CONFIG.status.seedable, value: seedableCount },
                  { label: ROOM_CONFIG.status.flaw, value: flawCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2"
                  >
                    <dd className="text-lg leading-tight font-bold text-[var(--terracotta)]">
                      {stat.value}
                    </dd>
                    <dt className="text-[10px] font-semibold tracking-normal whitespace-nowrap text-[var(--dim)] uppercase">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openFastReview}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--on-accent)] ring-1 ring-[var(--gold)]"
                >
                  <Zap size={16} aria-hidden />
                  Fast review
                  {unreviewedCount > 0 ? ` (${unreviewedCount} unreviewed)` : ""}
                </button>
                {RAIL_FILTERS.map((filter) => {
                  const active = railFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Filter rail: ${filter.label}`}
                      onClick={() => setRailFilter(filter.id)}
                      className={
                        active
                          ? "rounded-full bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--on-accent)] ring-2 ring-[var(--gold)]"
                          : "rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
                      }
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
              {approvalError && (
                <p role="alert" className="mt-3 text-sm text-[var(--terracotta)]">
                  {approvalError}
                </p>
              )}
              {approvalsQuery.isError && (
                <p role="alert" className="mt-3 text-sm">
                  Approval verdicts did not load.{" "}
                  <button
                    type="button"
                    className="font-semibold text-[var(--terracotta)] underline"
                    onClick={() => void approvalsQuery.refetch()}
                  >
                    Try again
                  </button>
                </p>
              )}
              {shownLooks.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--dim)]">
                  No looks in this filter yet.
                </p>
              ) : null}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                {shownLooks.map((look) => {
                  const active = look.id === baseId && !mirrorVariation;
                  const flaw = flawByBase.get(look.id);
                  const verdict = verdictByBase.get(look.id);
                  return (
                    <div key={look.id} className="relative min-w-0">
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
                              ? "relative block overflow-hidden rounded-xl border-2 border-[var(--gold)] shadow-[0_0_16px_rgba(185,138,47,0.40)] ring-1 ring-[var(--gold)]"
                              : "relative block overflow-hidden rounded-xl border border-[var(--border)]"
                          }
                        >
                          <img
                            src={look.img}
                            alt=""
                            loading="lazy"
                            className="aspect-[3/4] w-full object-cover object-top"
                          />
                          {verdict && (
                            <span
                              className={
                                verdict === "approved"
                                  ? "absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
                                  : "absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-red-700 px-2 py-1 text-[11px] font-bold text-white"
                              }
                            >
                              {verdict === "approved" ? (
                                <ThumbsUp size={11} aria-hidden className="fill-current" />
                              ) : (
                                <ThumbsDown size={11} aria-hidden className="fill-current" />
                              )}
                              {verdict === "approved"
                                ? ROOM_CONFIG.approval.approved
                                : ROOM_CONFIG.approval.disapproved}
                            </span>
                          )}
                          {flaw && (
                            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[var(--cocoa)]/80 px-2 py-1 text-[11px] font-semibold text-[var(--gold-bright)]">
                              <Flag size={11} aria-hidden /> Flaw
                            </span>
                          )}
                        </span>
                        <span
                          className={
                            look.id === baseId
                              ? "mt-1.5 block text-xs leading-tight font-semibold text-[var(--blush-deep)]"
                              : "mt-1.5 block text-xs leading-tight text-[var(--dim)]"
                          }
                        >
                          {look.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspect({ kind: "look", id: look.id })}
                        aria-label={`Inspect ${look.name} fullscreen and zoom`}
                        className="absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur"
                      >
                        <ZoomIn size={17} aria-hidden />
                      </button>
                      <div className="mt-1.5">
                        <ThumbButtons
                          lookName={look.name}
                          verdict={verdict}
                          size="card"
                          onVote={(v) => vote(look.id, v)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section aria-label="Remix the look" className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl tracking-wide text-[var(--blush-deep)]">
                  Remix it
                </h2>
                <button
                  type="button"
                  onClick={resetRemix}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--dim)]"
                >
                  <RotateCcw size={14} aria-hidden /> Reset
                </button>
              </div>

              <p className="mt-3 flex gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm leading-relaxed">
                <Lock size={16} aria-hidden className="mt-0.5 shrink-0 text-[var(--gold)]" />
                <span>
                  <strong className="font-semibold">Identity lock on.</strong> Every
                  render starts from {ROOM_CONFIG.model.name}:{" "}
                  {ROOM_CONFIG.model.identityDescription}, at{" "}
                  {ROOM_CONFIG.model.measurements},{" "}
                  {ROOM_CONFIG.model.styleLine}. Three of
                  her canonical photos sit below as reference only and never
                  seed a remix; the coastal terrace canonical is railed
                  above as a look. The base look only sets wardrobe
                  and pose. This render pipeline cannot attach her canonical
                  photos as reference images, so the lock is carried in the
                  prompt text on every render.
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
                              ? "rounded-full bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--on-accent)] ring-2 ring-[var(--gold)]"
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
                    placeholder="e.g. holding a bouquet of roses, golden hour light"
                    className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
                  />
                </div>
              </div>

              {renderError && (
                <p role="alert" className="mt-4 rounded-xl border border-[var(--terracotta)] bg-[var(--terracotta)]/10 px-3.5 py-2.5 text-sm">
                  {renderError}
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Canonical reference, not railed */}
        <section aria-label="Canonical reference photos" className="mt-12">
          <h2 className="font-display text-2xl tracking-wide text-[var(--blush-deep)]">
            Canonical reference
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
            Three of {ROOM_CONFIG.model.name}&apos;s canonical photos, the face and body every
            render locks to. Reference only: these are not railed looks and
            never seed a remix. Her fourth canonical, the coastal terrace,
            is railed as a look above.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {REFERENCES.map((ref, index) => (
              <figure key={ref.name} className="relative">
                <span className="block overflow-hidden rounded-xl border border-[var(--border)]">
                  <img
                    src={ref.img}
                    alt={fillModel(ref.alt)}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                </span>
                <button
                  type="button"
                  onClick={() => setInspect({ kind: "reference", index })}
                  aria-label={`Inspect ${ref.name} fullscreen and zoom`}
                  className="absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur"
                >
                  <ZoomIn size={17} aria-hidden />
                </button>
                <figcaption className="mt-1.5 text-xs leading-tight text-[var(--dim)]">
                  {ref.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Saved variations */}
        <section aria-label="Saved variations" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl tracking-wide text-[var(--blush-deep)]">
              Saved variations
              {variations.length > 0 && (
                <span className="ml-2 text-base text-[var(--terracotta)]">{variations.length}</span>
              )}
            </h2>
            {variations.length > 0 && (
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly((value) => !value)}
                className={
                  favoritesOnly
                    ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--on-accent)] ring-2 ring-[var(--gold)]"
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
                className="font-semibold text-[var(--terracotta)] underline"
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
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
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
                          className="rounded-full bg-[var(--terracotta)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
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
                                ? "fill-[var(--terracotta)] text-[var(--terracotta)]"
                                : "text-[var(--dim)]"
                            }
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setInspect({ kind: "variation", id: variation.id })}
                          aria-label={`Inspect ${variation.title} fullscreen and zoom`}
                          className="rounded-full p-2 text-[var(--dim)]"
                        >
                          <ZoomIn size={17} aria-hidden />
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

      {/* Fast review: big image, thumbs, auto advance to next unreviewed */}
      {reviewId && reviewLook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fast review"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
        >
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-4 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--dim)]">
                Fast review · {unreviewedCount}{" "}
                {ROOM_CONFIG.approval.unreviewed.toLowerCase()} · {approvedCount}{" "}
                {ROOM_CONFIG.approval.approved.toLowerCase()} · {disapprovedCount}{" "}
                {ROOM_CONFIG.approval.disapproved.toLowerCase()}
              </p>
              <button
                type="button"
                onClick={closeFastReview}
                aria-label="Exit fast review"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold"
              >
                <X size={16} aria-hidden /> Exit
              </button>
            </div>

            {reviewDone ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <ThumbsUp size={40} aria-hidden className="text-emerald-600" />
                <h2 className="font-display mt-4 text-3xl tracking-wide text-[var(--blush-deep)]">
                  All reviewed
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
                  {approvedCount} {ROOM_CONFIG.approval.approved.toLowerCase()},{" "}
                  {disapprovedCount} {ROOM_CONFIG.approval.disapproved.toLowerCase()},{" "}
                  {LOOKS.length} total. Tap any thumb on the rail to change a
                  verdict.
                </p>
                <button
                  type="button"
                  onClick={closeFastReview}
                  className="mt-5 rounded-full bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--on-accent)] ring-1 ring-[var(--gold)]"
                >
                  Back to the rail
                </button>
              </div>
            ) : (
              <>
                <div
                  className="relative mt-3 min-h-0 flex-1 cursor-zoom-in overflow-hidden rounded-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)]"
                  onClick={() => setInspect({ kind: "look", id: reviewLook.id })}
                >
                  <img
                    src={reviewLook.img}
                    alt={fillModel(reviewLook.alt)}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                  {flawByBase.get(reviewLook.id) && (
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[var(--cocoa)]/85 px-2.5 py-1.5 text-xs font-semibold text-[var(--gold-bright)]">
                      <Flag size={12} aria-hidden /> Flaw: {fillModel(flawByBase.get(reviewLook.id) ?? "")}
                    </span>
                  )}
                </div>
                <h2 className="font-display mt-3 text-center text-2xl tracking-wide text-[var(--blush-deep)]">
                  {reviewLook.name}
                </h2>
                <p className="mt-1 text-center text-xs text-[var(--dim)]">
                  {flawByBase.has(reviewLook.id)
                    ? "Railed with flaw, not seedable. Approving it does not change that."
                    : `${ROOM_CONFIG.status.seedable}. The ${ROOM_CONFIG.approval.ownerVerdict} is separate from that.`}
                </p>
                {approvalError && (
                  <p role="alert" className="mt-2 text-center text-sm text-[var(--terracotta)]">
                    {approvalError}
                  </p>
                )}
                <div className="mt-3 pb-2">
                  <ThumbButtons
                    lookName={reviewLook.name}
                    verdict={verdictByBase.get(reviewLook.id)}
                    size="review"
                    onVote={reviewVote}
                  />
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInspect({ kind: "look", id: reviewLook.id })}
                      aria-label={`Inspect ${reviewLook.name} fullscreen and zoom`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--gold)] bg-[var(--cocoa)] px-4 py-2.5 text-sm font-bold text-[var(--gold-bright)]"
                    >
                      <ZoomIn size={16} aria-hidden /> Inspect and zoom
                    </button>
                    <button
                      type="button"
                      onClick={reviewSkip}
                      aria-label={`Skip ${reviewLook.name} for now`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold"
                    >
                      <SkipForward size={16} aria-hidden /> Skip for now
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen inspect: pinch, double tap, drag, wheel, buttons */}
      {inspectLook && (
        <InspectViewer
          key={`look-${inspectLook.id}`}
          src={inspectLook.img}
          alt={fillModel(inspectLook.alt)}
          title={inspectLook.name}
          subtitle={inspectLook.pieces.join(" · ")}
          badges={[
            verdictByBase.get(inspectLook.id) === "approved"
              ? { label: ROOM_CONFIG.approval.approved, tone: "approved" as const }
              : verdictByBase.get(inspectLook.id) === "disapproved"
                ? { label: ROOM_CONFIG.approval.disapproved, tone: "disapproved" as const }
                : { label: ROOM_CONFIG.approval.unreviewed, tone: "neutral" as const },
            flawByBase.has(inspectLook.id)
              ? {
                  label: `${ROOM_CONFIG.status.flaw}: ${fillModel(flawByBase.get(inspectLook.id) ?? "")}`,
                  tone: "flaw" as const,
                }
              : { label: ROOM_CONFIG.status.seedable, tone: "seedable" as const },
          ]}
          onClose={() => setInspect(null)}
          onPrev={() => stepInspect(-1)}
          onNext={() => stepInspect(1)}
        >
          <ThumbButtons
            lookName={inspectLook.name}
            verdict={verdictByBase.get(inspectLook.id)}
            size="detail"
            onVote={(verdict) => vote(inspectLook.id, verdict)}
          />
          {approvalError && (
            <p role="alert" className="mt-2 text-center text-sm text-red-300">
              {approvalError}
            </p>
          )}
        </InspectViewer>
      )}
      {inspectVariation && (
        <InspectViewer
          key={`variation-${inspectVariation.id}`}
          src={inspectVariation.imageUrl}
          alt={`Rendered variation: ${inspectVariation.title}`}
          title={inspectVariation.title}
          subtitle={
            specSummary(inspectVariation.spec).join(" · ") || "As worn"
          }
          badges={[{ label: "Variation", tone: "neutral" as const }]}
          onClose={() => setInspect(null)}
          onPrev={() => stepInspect(-1)}
          onNext={() => stepInspect(1)}
        />
      )}
      {inspectReference && inspect?.kind === "reference" && (
        <InspectViewer
          key={`reference-${inspect.index}`}
          src={inspectReference.img}
          alt={fillModel(inspectReference.alt)}
          title={inspectReference.name}
          subtitle="Canonical reference only. Not a railed look, never a remix seed."
          badges={[
            { label: "Canonical reference", tone: "neutral" as const },
            { label: "Not seedable", tone: "flaw" as const },
          ]}
          onClose={() => setInspect(null)}
          onPrev={() => stepInspect(-1)}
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
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--blush-deep)] disabled:opacity-60"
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
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--on-accent)] shadow-[0_8px_24px_rgba(185,138,47,0.35)] ring-1 ring-[var(--gold)] disabled:opacity-70"
          >
            <Sparkles size={18} aria-hidden />
            {render.isPending
              ? `Rendering… ${elapsed}s`
              : baseFlaw
                ? `Railed with flaw (${fillModel(baseFlaw)}), not a remix seed`
                : `Render variation of ${baseLook.name}`}
          </button>
        </div>
      </div>
    </div>
  );
}
