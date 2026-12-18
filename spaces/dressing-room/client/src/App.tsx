import {
  useCallback,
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
  Heart,
  Lock,
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";

import lookBikiniFront from "./assets/look-bikini-front.jpg";
import lookBikiniBack from "./assets/look-bikini-back.jpg";
import lookSheerShorts from "./assets/look-sheer-shorts.jpg";
import lookLeatherSkirt from "./assets/look-leather-skirt.jpg";
import lookBlazer from "./assets/look-blazer.jpg";
import lookNightLeather from "./assets/look-night-leather.jpg";
import lookNewsAnchor from "./assets/look-news-anchor.jpg";
import lookStarCape from "./assets/look-star-cape.jpg";
import lookNightBackStudio from "./assets/look-night-back-studio.jpg";
import lookNightFrontStudio from "./assets/look-night-front-studio.jpg";
import lookNightDressStudio from "./assets/look-night-dress-studio.jpg";
import lookNightDressNeon from "./assets/look-night-dress-neon.jpg";
import lookNightDressReception from "./assets/look-night-dress-reception.jpg";
import lookNightGownGoldenGlobes from "./assets/look-night-gown-golden-globes.jpg";
import lookNightBikiniGoldenGlobes from "./assets/look-night-bikini-golden-globes.jpg";
import lookNightBikiniStudio from "./assets/look-night-bikini-studio.jpg";
import lookNightBikiniBackTrain from "./assets/look-night-bikini-back-train.jpg";
import lookRemixBlazerBikiniCarpet from "./assets/look-remix-blazer-bikini-carpet.jpg";
import lookPremiereAnkleLowAngle from "./assets/look-premiere-ankle-low-angle.jpg";
import lookNightMiniSkirtSlitStudio from "./assets/look-night-mini-skirt-slit-studio.jpg";
import lookNightMiniSkirtLowAngleOverShoulder from "./assets/look-night-mini-skirt-low-angle-over-shoulder.jpg";
import lookNightThongBikiniGoldFront from "./assets/look-night-thong-bikini-gold-front.jpg";
import lookNightBikiniLowAngleOverShoulder from "./assets/look-night-bikini-low-angle-over-shoulder.jpg";
import lookThongBackStudio from "./assets/look-thong-back-studio.jpg";
import lookThongBackPremiere from "./assets/look-thong-back-premiere.jpg";
import lookThongBackStudioSoftbox from "./assets/look-thong-back-studio-softbox.jpg";
import lookNightMiniSkirtFrontStudio from "./assets/look-night-mini-skirt-front-studio.jpg";
import lookThongBackStudioFaceFix from "./assets/look-thong-back-studio-face-fix.jpg";
import lookThongBackPremiereFaceFix from "./assets/look-thong-back-premiere-face-fix.jpg";
import lookThongBackStudioSoftboxFaceFix from "./assets/look-thong-back-studio-softbox-face-fix.jpg";
import lookNightMiniSkirtFrontStudioFaceFix from "./assets/look-night-mini-skirt-front-studio-face-fix.jpg";
import lookPlayfulWinkTongueOut from "./assets/look-playful-wink-tongue-out.jpg";
import lookPlayfulWinkThreeQuarter from "./assets/look-playful-wink-three-quarter.jpg";
import lookFauxFurKaedraStandard from "./assets/look-faux-fur-kaedra-standard.jpg";
import lookFauxFurTheirStandard from "./assets/look-faux-fur-their-standard.jpg";
import lookFauxFurMoreClothed from "./assets/look-faux-fur-more-clothed.jpg";
import lookFauxFurLessClothed from "./assets/look-faux-fur-less-clothed.jpg";
import lookSatinKaedraStandard from "./assets/look-satin-kaedra-standard.jpg";
import lookSatinTheirStandard from "./assets/look-satin-their-standard.jpg";
import lookSatinMoreClothed from "./assets/look-satin-more-clothed.jpg";
import lookSatinLessClothed from "./assets/look-satin-less-clothed.jpg";
import lookRoyalPurpleKaedraStandard from "./assets/look-royal-purple-kaedra-standard.jpg";
import lookRoyalPurpleTheirStandard from "./assets/look-royal-purple-their-standard.jpg";
import lookRoyalPurpleMoreClothed from "./assets/look-royal-purple-more-clothed.jpg";
import lookRoyalPurpleLessClothed from "./assets/look-royal-purple-less-clothed.jpg";
import lookOperaCoatKaedraStandard from "./assets/look-opera-coat-kaedra-standard.jpg";
import lookOperaCoatTheirStandard from "./assets/look-opera-coat-their-standard.jpg";
import lookOperaCoatMoreClothed from "./assets/look-opera-coat-more-clothed.jpg";
import lookOperaCoatLessClothed from "./assets/look-opera-coat-less-clothed.jpg";
import lookVelvetKaedraStandard from "./assets/look-velvet-kaedra-standard.jpg";
import lookVelvetTheirStandard from "./assets/look-velvet-their-standard.jpg";
import lookVelvetMoreClothed from "./assets/look-velvet-more-clothed.jpg";
import lookVelvetLessClothed from "./assets/look-velvet-less-clothed.jpg";
import lookSherpaKaedraStandard from "./assets/look-sherpa-kaedra-standard.jpg";
import lookSherpaTheirStandard from "./assets/look-sherpa-their-standard.jpg";
import lookSherpaMoreClothed from "./assets/look-sherpa-more-clothed.jpg";
import lookSherpaLessClothed from "./assets/look-sherpa-less-clothed.jpg";
import lookBandanaKaedraStandard from "./assets/look-bandana-kaedra-standard.jpg";
import lookBandanaTheirStandard from "./assets/look-bandana-their-standard.jpg";
import lookBandanaMoreClothed from "./assets/look-bandana-more-clothed.jpg";
import lookBandanaLessClothed from "./assets/look-bandana-less-clothed.jpg";
import lookBootsKaedraStandard from "./assets/look-boots-kaedra-standard.jpg";
import lookBootsTheirStandard from "./assets/look-boots-their-standard.jpg";
import lookBootsMoreClothed from "./assets/look-boots-more-clothed.jpg";
import lookBootsLessClothed from "./assets/look-boots-less-clothed.jpg";
import lookHatsKaedraStandard from "./assets/look-hats-kaedra-standard.jpg";
import lookHatsTheirStandard from "./assets/look-hats-their-standard.jpg";
import lookHatsMoreClothed from "./assets/look-hats-more-clothed.jpg";
import lookHatsLessClothed from "./assets/look-hats-less-clothed.jpg";
import lookPlayfulWinkFrontStudio from "./assets/look-playful-wink-front-studio.jpg";
import lookBikiniBackStudio from "./assets/look-bikini-back-studio.jpg";
import lookMiniSkirtFrontStudio from "./assets/look-mini-skirt-front-studio.jpg";
import lookSuperheroMoreSkin from "./assets/look-superhero-more-skin.jpg";
import lookSuperheroSwimBottoms from "./assets/look-superhero-swim-bottoms.jpg";
import lookSuperheroGadgetBelt from "./assets/look-superhero-gadget-belt.jpg";
import lookSuperheroBikiniLessShimmer from "./assets/look-superhero-bikini-less-shimmer.jpg";
import lookSuperheroNoCape from "./assets/look-superhero-no-cape.jpg";
import lookBurgundyLaceCorset from "./assets/look-burgundy-lace-corset.jpg";
import lookBurgundyCorsetOverShoulderLowAngle from "./assets/look-burgundy-corset-over-shoulder-low-angle.jpg";
import lookWhiteLaceCorset from "./assets/look-white-lace-corset.jpg";
import lookWhiteLaceBralette from "./assets/look-white-lace-bralette.jpg";
import lookWhiteLaceBraletteThreeQuarterHigh from "./assets/look-white-lace-bralette-three-quarter-high.jpg";
import lookWhiteLaceBraletteEyesToCamera from "./assets/look-white-lace-bralette-eyes-to-camera.jpg";
import lookBurgundyCorsetThreeQuarterHigh from "./assets/look-burgundy-corset-three-quarter-high.jpg";
import lookJacketCapriBlackGold from "./assets/look-jacket-capri-black-gold.jpg";
import lookBurgundyVelvetShirtLeatherPants from "./assets/look-burgundy-velvet-shirt-leather-pants.jpg";
import lookRedSweaterGreenTrackPants from "./assets/look-red-sweater-green-track-pants.jpg";
import lookSatinShirtBurgundyVelvetPants from "./assets/look-satin-shirt-burgundy-velvet-pants.jpg";
import lookJacketCapriBlackGreenGold from "./assets/look-jacket-capri-black-green-gold.jpg";
import lookVelvetShirtLeatherPantsBlackGreenGold from "./assets/look-velvet-shirt-leather-pants-black-green-gold.jpg";
import lookSweaterTrackPantsBlackGreenGold from "./assets/look-sweater-track-pants-black-green-gold.jpg";
import lookSatinShirtVelvetPantsBlackGreenGold from "./assets/look-satin-shirt-velvet-pants-black-green-gold.jpg";
import lookHouseOfTheDragonTeamBlack from "./assets/look-house-of-the-dragon-team-black.jpg";
import lookHouseOfTheDragonTeamGreen from "./assets/look-house-of-the-dragon-team-green.jpg";
import lookBeautyPortraitHasselblad from "./assets/look-beauty-portrait-hasselblad.jpg";
import lookMergedFullerBustPortrait from "./assets/look-merged-fuller-bust-portrait.jpg";
import lookMergedFullerBustSlimWaistPortrait from "./assets/look-merged-fuller-bust-slim-waist-portrait.jpg";
import lookMergedTripleDPortrait from "./assets/look-merged-triple-d-portrait.jpg";
import lookAvatarFaceTripleDPortrait from "./assets/look-avatar-face-triple-d-portrait.jpg";
import lookFurJacketBikini from "./assets/look-fur-jacket-bikini.jpg";
import lookGreyCouchBikini from "./assets/look-grey-couch-bikini.jpg";
import lookFishnetBodysuit from "./assets/look-fishnet-bodysuit.jpg";
import lookFishnetMidriff from "./assets/look-fishnet-midriff.jpg";
import lookDoorMidriff from "./assets/look-door-midriff.jpg";
import lookRedCarMidriff from "./assets/look-red-car-midriff.jpg";
import lookBlackHalterMidriff from "./assets/look-black-halter-midriff.jpg";
import lookPinkStairsMidriff from "./assets/look-pink-stairs-midriff.jpg";
import lookBlackLaceMidriff from "./assets/look-black-lace-midriff.jpg";
import lookColorBikiniMidriff from "./assets/look-color-bikini-midriff.jpg";
import lookNougenaiTeeDoor from "./assets/look-nougenai-tee-door.jpg";
import lookBlackLaceBedHighRes from "./assets/look-black-lace-bed-high-res.jpg";
import lookNougenaiTriangleBikini from "./assets/look-nougenai-triangle-bikini.jpg";
import lookNougenaiBuckleBikini from "./assets/look-nougenai-buckle-bikini.jpg";
import lookNougenaiCutoutOnepiece from "./assets/look-nougenai-cutout-onepiece.jpg";
import lookNougenaiPolice from "./assets/look-nougenai-police.jpg";
import lookNougenaiConstruction from "./assets/look-nougenai-construction.jpg";
import lookNougenaiMarbleBlock from "./assets/look-nougenai-marble-block.jpg";
import lookNougenaiSheerRobe from "./assets/look-nougenai-sheer-robe.jpg";
import lookDoorTeeBetter from "./assets/look-door-tee-better.jpg";
import lookTriangleBikiniBetter from "./assets/look-triangle-bikini-better.jpg";
import lookBuckleBikiniBetter from "./assets/look-buckle-bikini-better.jpg";
import lookPoliceBetter from "./assets/look-police-better.jpg";
import lookMarbleBlockBetter from "./assets/look-marble-block-better.jpg";
import lookSheerRobeBetter from "./assets/look-sheer-robe-better.jpg";
import lookLeatherStarOverShoulder from "./assets/look-leather-star-over-shoulder.jpg";
import lookLatexCutoutDress from "./assets/look-latex-cutout-dress.jpg";
import lookRedLeatherCoat from "./assets/look-red-leather-coat.jpg";
import lookRedLeatherBoots from "./assets/look-red-leather-boots.jpg";
import lookRoseWallHarness from "./assets/look-rose-wall-harness.jpg";
import lookLaceUpBodysuit from "./assets/look-lace-up-bodysuit.jpg";
import lookBrownHarnessKneel from "./assets/look-brown-harness-kneel.jpg";
import lookVisorLatexBikini from "./assets/look-visor-latex-bikini.jpg";
import lookMeshHarnessBodysuit from "./assets/look-mesh-harness-bodysuit.jpg";
import lookBrownHarness from "./assets/look-brown-harness.jpg";
import lookLatexCatsuitMirror from "./assets/look-latex-catsuit-mirror.jpg";
import lookLatexCatsuitMirrorFixed from "./assets/look-latex-catsuit-mirror-fixed.jpg";
import lookHoodedLeatherCoat from "./assets/look-hooded-leather-coat.jpg";
import lookLeatherCropPants from "./assets/look-leather-crop-pants.jpg";
import lookCatMaskCage from "./assets/look-cat-mask-cage.jpg";
import lookLaceHarnessBra from "./assets/look-lace-harness-bra.jpg";
import lookVinylCropPants from "./assets/look-vinyl-crop-pants.jpg";
import lookLeatherStarOverShoulderLowAngle from "./assets/look-leather-star-over-shoulder-low-angle.jpg";
import lookLeatherStarKneelLow from "./assets/look-leather-star-kneel-low.jpg";
import lookKneelTwoPiece from "./assets/look-kneel-two-piece.jpg";
import lookHasselbladKneelTwoPiece from "./assets/look-hasselblad-kneel-two-piece.jpg";
import lookDryHasselbladKneelTwoPiece from "./assets/look-dry-hasselblad-kneel-two-piece.jpg";
import lookGreenBackgroundDryHasselbladKneel from "./assets/look-green-background-dry-hasselblad-kneel.jpg";
import lookWhiteBackgroundDryHasselbladKneel from "./assets/look-white-background-dry-hasselblad-kneel.jpg";
import lookStandingTwoPieceDryWhiteBackground from "./assets/look-standing-two-piece-dry-white-background.jpg";
import lookOverLeftShoulderTwoPiece from "./assets/look-over-left-shoulder-two-piece.jpg";
import lookOverRightShoulderTwoPiece from "./assets/look-over-right-shoulder-two-piece.jpg";
import lookDanceWallpaperGreenEnergy from "./assets/look-dance-wallpaper-green-energy.jpg";
import lookOverLeftShoulderVersion from "./assets/look-over-left-shoulder-version.jpg";
import lookFullBodyOverLeftShoulder from "./assets/look-full-body-over-left-shoulder.jpg";
import lookGreenEnergyLeftShoulderWallpaper from "./assets/look-green-energy-left-shoulder-wallpaper.jpg";
import lookBetterChainBikini from "./assets/look-better-chain-bikini.jpg";
import lookNoNChainBikini from "./assets/look-no-n-chain-bikini.jpg";
import lookLightModeChainBikini from "./assets/look-light-mode-chain-bikini.jpg";
import lookSymmetricalWhiteChainBikini from "./assets/look-symmetrical-white-chain-bikini.jpg";
import lookOpenBlazerNewsDesk from "./assets/look-open-blazer-news-desk.jpg";
import lookDeepVNewsDesk from "./assets/look-deep-v-news-desk.jpg";
import lookVanHerpenRunway from "./assets/look-van-herpen-runway.jpg";
import lookSkimpiesChainConfident from "./assets/look-skimpies-chain-confident.jpg";
import lookSkimpiesChainExtreme from "./assets/look-skimpies-chain-extreme.jpg";
import lookSkimpiesTattooCircuit from "./assets/look-skimpies-tattoo-circuit.jpg";
import lookDeskEmeraldAuthority from "./assets/look-desk-emerald-authority.jpg";
import lookRunwayLeatherStride from "./assets/look-runway-leather-stride.jpg";
import lookSkimpiesHipGrin from "./assets/look-skimpies-hip-grin.jpg";
import lookStudioSeatedConfident from "./assets/look-studio-seated-confident.jpg";
import lookStudioSeatedSultry from "./assets/look-studio-seated-sultry.jpg";
import lookPoolCircuitSmirk from "./assets/look-pool-circuit-smirk.jpg";
import lookStudioBlackBikiniConfident from "./assets/look-studio-black-bikini-confident.jpg";
import lookStudioBlackBikiniBack from "./assets/look-studio-black-bikini-back.jpg";
import lookStudioBlackBikiniSide from "./assets/look-studio-black-bikini-side.jpg";
import lookStudioBlackBikiniShoulder from "./assets/look-studio-black-bikini-shoulder.jpg";
import lookSkimpiesDirectBack from "./assets/look-skimpies-direct-back.jpg";
import lookStudioProfileConfident from "./assets/look-studio-profile-confident.jpg";
import lookSkimpiesChainConfidentFresh from "./assets/look-skimpies-chain-confident-fresh.jpg";
import lookCoutureBlazerOpenConfident from "./assets/look-couture-blazer-open-confident.jpg";
import lookCoutureBlazerHalfConfident from "./assets/look-couture-blazer-half-confident.jpg";
import lookCoutureBlazerDressConfident from "./assets/look-couture-blazer-dress-confident.jpg";
import lookCoutureOneButtonConfident from "./assets/look-couture-one-button-confident.jpg";
import lookCoutureBottomPeekConfident from "./assets/look-couture-bottom-peek-confident.jpg";
import lookCouturePeekBetterConfident from "./assets/look-couture-peek-better-confident.jpg";
import lookSkimpiesHipSwayWink from "./assets/look-skimpies-hip-sway-wink.jpg";
import lookStudioAthleticLeanConfident from "./assets/look-studio-athletic-lean-confident.jpg";
import lookStudioDanceWideConfident from "./assets/look-studio-dance-wide-confident.jpg";
import lookStudioFloorSeatShoulder from "./assets/look-studio-floor-seat-shoulder.jpg";
import lookStudioLeggingsSideConfident from "./assets/look-studio-leggings-side-confident.jpg";
import lookStudioLungeZebraShoulder from "./assets/look-studio-lunge-zebra-shoulder.jpg";
import lookStudioLungeArchConfident from "./assets/look-studio-lunge-arch-confident.jpg";
import lookStudioKneelingNeonShoulder from "./assets/look-studio-kneeling-neon-shoulder.jpg";
import lookStudioDeepSquatConfident from "./assets/look-studio-deep-squat-confident.jpg";
import lookStudioSquatBehindShoulder from "./assets/look-studio-squat-behind-shoulder.jpg";
import lookStudioSquatKneesConfident from "./assets/look-studio-squat-knees-confident.jpg";
import lookPoolRedKneelConfident from "./assets/look-pool-red-kneel-confident.jpg";
import lookStudioCargoLungeAuthority from "./assets/look-studio-cargo-lunge-authority.jpg";
import lookStudioCargoLungeChatgpt from "./assets/look-studio-cargo-lunge-chatgpt.jpg";
import lookStudioCargoStandingChatgpt from "./assets/look-studio-cargo-standing-chatgpt.jpg";
import lookStudioCargoStandingAuthority from "./assets/look-studio-cargo-standing-authority.jpg";
import lookStudioDanceKneePadsWarm from "./assets/look-studio-dance-knee-pads-warm.jpg";
import lookPoolSquatStripedConfident from "./assets/look-pool-squat-striped-confident.jpg";
import lookStudioStageFishnetSultry from "./assets/look-studio-stage-fishnet-sultry.jpg";
import lookStudioSquatBeigeConfident from "./assets/look-studio-squat-beige-confident.jpg";
import lookPoolKneelingConfident from "./assets/look-pool-kneeling-confident.jpg";
import lookPoolKneelingLowSultry from "./assets/look-pool-kneeling-low-sultry.jpg";
import lookPoolSeatedTwistConfident from "./assets/look-pool-seated-twist-confident.jpg";
import lookPoolSeatedTwistWarm from "./assets/look-pool-seated-twist-warm.jpg";
import lookStudioLotusPetalRegal from "./assets/look-studio-lotus-petal-regal.jpg";
import lookStudioExtremeLungeSculptural from "./assets/look-studio-extreme-lunge-sculptural.jpg";
import lookCoutureVanHerpenReefRegal from "./assets/look-couture-van-herpen-reef-regal.jpg";
import lookStudioCargoContrappostoAuthority from "./assets/look-studio-cargo-contrapposto-authority.jpg";
import lookStudioCargoContrappostoChatgpt from "./assets/look-studio-cargo-contrapposto-chatgpt.jpg";
import lookClubMonoJeweledConfident from "./assets/look-club-mono-jeweled-confident.jpg";
import lookCarpetCosplayOrangeWarm from "./assets/look-carpet-cosplay-orange-warm.jpg";
import lookCarpetStarfireCameraWarm from "./assets/look-carpet-starfire-camera-warm.jpg";
import lookCarpetBirthdayWarm from "./assets/look-carpet-birthday-warm.jpg";
import lookStudioRopeHarnessAuthority from "./assets/look-studio-rope-harness-authority.jpg";
import lookStudioNeonRopeAuthority from "./assets/look-studio-neon-rope-authority.jpg";
import lookStudioAerialSilkAuthority from "./assets/look-studio-aerial-silk-authority.jpg";
import lookStudioNeonRopeShoulder from "./assets/look-studio-neon-rope-shoulder.jpg";
import lookStudioShardPurpleAuthority from "./assets/look-studio-shard-purple-authority.jpg";
import lookStudioShardMicroAuthority from "./assets/look-studio-shard-micro-authority.jpg";
import lookStudioShardHasselbladAuthority from "./assets/look-studio-shard-hasselblad-authority.jpg";
import lookStudioShardLatexAuthority from "./assets/look-studio-shard-latex-authority.jpg";
import lookStudioShardLatexDeepUAuthority from "./assets/look-studio-shard-latex-deep-u-authority.jpg";
import lookRunwayTwoToneAuthority from "./assets/look-runway-two-tone-authority.jpg";
import lookRunwayTwoToneNougenAuthority from "./assets/look-runway-two-tone-nougen-authority.jpg";
import lookStudioTwoToneSwimAuthority from "./assets/look-studio-two-tone-swim-authority.jpg";
import lookRunwayTwoTonePremiumAuthority from "./assets/look-runway-two-tone-premium-authority.jpg";
import lookStudioShardLaceAuthority from "./assets/look-studio-shard-lace-authority.jpg";
import lookPenthouseShardLaceAuthority from "./assets/look-penthouse-shard-lace-authority.jpg";
import lookPenthouseMoveInWarm from "./assets/look-penthouse-move-in-warm.jpg";
import lookPenthouseShardGownAuthority from "./assets/look-penthouse-shard-gown-authority.jpg";
import lookPenthouseUniformAuthority from "./assets/look-penthouse-uniform-authority.jpg";
import lookStudioUniformAuthority from "./assets/look-studio-uniform-authority.jpg";
import lookStudioCobaltMimicConfident from "./assets/look-studio-cobalt-mimic-confident.jpg";
import lookStudioCobaltNougenPremiumConfident from "./assets/look-studio-cobalt-nougen-premium-confident.jpg";
import lookStudioCobaltSwimConfident from "./assets/look-studio-cobalt-swim-confident.jpg";
import lookSkimpiesMorphConfident from "./assets/look-skimpies-morph-confident.jpg";
import lookVeilverseMarsConfident from "./assets/look-veilverse-mars-confident.jpg";
import lookRunwayMarabouMimicAuthority from "./assets/look-runway-marabou-mimic-authority.jpg";
import lookRunwayMarabouNougenPremiumAuthority from "./assets/look-runway-marabou-nougen-premium-authority.jpg";
import lookRunwayMarabouSwimAuthority from "./assets/look-runway-marabou-swim-authority.jpg";
import lookStudioVelvetMimicRegal from "./assets/look-studio-velvet-mimic-regal.jpg";
import lookStudioVelvetNougenPremiumRegal from "./assets/look-studio-velvet-nougen-premium-regal.jpg";
import lookStudioVelvetSwimRegal from "./assets/look-studio-velvet-swim-regal.jpg";
import lookPenthouseLaceAuthority from "./assets/look-penthouse-lace-authority.jpg";
import lookPenthouseLaceFullAuthority from "./assets/look-penthouse-lace-full-authority.jpg";
import lookCarpetPlaidMimicConfident from "./assets/look-carpet-plaid-mimic-confident.jpg";
import lookCarpetPlaidNougenPremiumConfident from "./assets/look-carpet-plaid-nougen-premium-confident.jpg";
import lookCarpetPlaidSwimConfident from "./assets/look-carpet-plaid-swim-confident.jpg";
import lookDeskNouGenNewsWarm from "./assets/look-desk-nou-gen-news-warm.jpg";
import lookRunwayLeatherMimicSmirk from "./assets/look-runway-leather-mimic-smirk.jpg";
import lookRunwayLeatherNougenPremiumSmirk from "./assets/look-runway-leather-nougen-premium-smirk.jpg";
import lookRunwayLeatherSwimSmirk from "./assets/look-runway-leather-swim-smirk.jpg";
import lookStudioDropwaistMimicWink from "./assets/look-studio-dropwaist-mimic-wink.jpg";
import lookStudioDropwaistNougenPremiumWink from "./assets/look-studio-dropwaist-nougen-premium-wink.jpg";
import lookStudioDropwaistSwimWink from "./assets/look-studio-dropwaist-swim-wink.jpg";
import lookStudioPowerMimicAuthority from "./assets/look-studio-power-mimic-authority.jpg";
import lookStudioPowerNougenPremiumAuthority from "./assets/look-studio-power-nougen-premium-authority.jpg";
import lookStudioPowerSwimAuthority from "./assets/look-studio-power-swim-authority.jpg";
import lookCarpetLeopardMimicSmirk from "./assets/look-carpet-leopard-mimic-smirk.jpg";
import lookCarpetLeopardNougenPremiumSmirk from "./assets/look-carpet-leopard-nougen-premium-smirk.jpg";
import lookCarpetLeopardSwimSmirk from "./assets/look-carpet-leopard-swim-smirk.jpg";
import lookCarpetGothicMimicWarm from "./assets/look-carpet-gothic-mimic-warm.jpg";
import lookCarpetGothicNougenPremiumWarm from "./assets/look-carpet-gothic-nougen-premium-warm.jpg";
import lookCarpetGothicSwimWarm from "./assets/look-carpet-gothic-swim-warm.jpg";
import lookCarpetAsymmetryMimicRegal from "./assets/look-carpet-asymmetry-mimic-regal.jpg";
import lookCarpetAsymmetryNougenPremiumRegal from "./assets/look-carpet-asymmetry-nougen-premium-regal.jpg";
import lookCarpetAsymmetrySwimRegal from "./assets/look-carpet-asymmetry-swim-regal.jpg";
import lookCarpetShearlingMimicSultry from "./assets/look-carpet-shearling-mimic-sultry.jpg";
import lookCarpetShearlingNougenPremiumSultry from "./assets/look-carpet-shearling-nougen-premium-sultry.jpg";
import lookCarpetShearlingSwimSultry from "./assets/look-carpet-shearling-swim-sultry.jpg";
import lookCouturePeplumMimicAuthority from "./assets/look-couture-peplum-mimic-authority.jpg";
import lookCouturePeplumNougenPremiumAuthority from "./assets/look-couture-peplum-nougen-premium-authority.jpg";
import lookCouturePeplumSwimAuthority from "./assets/look-couture-peplum-swim-authority.jpg";
import lookRunwayFringeMimicSultry from "./assets/look-runway-fringe-mimic-sultry.jpg";
import lookRunwayFringeNougenPremiumSultry from "./assets/look-runway-fringe-nougen-premium-sultry.jpg";
import lookRunwayFringeSwimSultry from "./assets/look-runway-fringe-swim-sultry.jpg";
import lookSequinMimicAuthority from "./assets/look-sequin-mimic-authority.jpg";
import lookSequinNougenaiPremiumAuthority from "./assets/look-sequin-nougenai-premium-authority.jpg";
import lookSequinSwimAuthority from "./assets/look-sequin-swim-authority.jpg";
import lookScarletMimicAuthority from "./assets/look-scarlet-mimic-authority.jpg";
import lookScarletNougenaiPremiumAuthority from "./assets/look-scarlet-nougenai-premium-authority.jpg";
import lookScarletTwoPieceAuthority from "./assets/look-scarlet-two-piece-authority.jpg";
import lookCarpetPolkaMimicConfident from "./assets/look-carpet-polka-mimic-confident.jpg";
import lookCarpetPolkaNougenaiPremiumConfident from "./assets/look-carpet-polka-nougenai-premium-confident.jpg";
import lookCarpetPolkaTwoPieceConfident from "./assets/look-carpet-polka-two-piece-confident.jpg";
import lookDeskPurpleAuthority from "./assets/look-desk-purple-authority.jpg";
import lookDeskEmeraldWarm from "./assets/look-desk-emerald-warm.jpg";
import lookDeskScarletConfident from "./assets/look-desk-scarlet-confident.jpg";
import lookDeskVelvetRegal from "./assets/look-desk-velvet-regal.jpg";
import lookDeskScarletSultry from "./assets/look-desk-scarlet-sultry.jpg";
import lookCoutureCorsetryMimicRegal from "./assets/look-couture-corsetry-mimic-regal.jpg";
import lookCoutureCorsetryNougenaiPremiumRegal from "./assets/look-couture-corsetry-nougenai-premium-regal.jpg";
import lookCoutureCorsetryTwoPieceRegal from "./assets/look-couture-corsetry-two-piece-regal.jpg";
import lookStudioArtdecoMimicAuthority from "./assets/look-studio-artdeco-mimic-authority.jpg";
import lookStudioArtdecoNougenaiPremiumAuthority from "./assets/look-studio-artdeco-nougenai-premium-authority.jpg";
import lookStudioArtdecoTwoPieceAuthority from "./assets/look-studio-artdeco-two-piece-authority.jpg";
import lookCarpetCapeMimicRegal from "./assets/look-carpet-cape-mimic-regal.jpg";
import lookCarpetCapeNougenaiPremiumRegal from "./assets/look-carpet-cape-nougenai-premium-regal.jpg";
import lookCarpetCapeTwoPieceRegal from "./assets/look-carpet-cape-two-piece-regal.jpg";
import lookStudioArgyleMimicConfident from "./assets/look-studio-argyle-mimic-confident.jpg";
import lookStudioArgyleNougenaiPremiumConfident from "./assets/look-studio-argyle-nougenai-premium-confident.jpg";
import lookStudioArgyleTwoPieceConfident from "./assets/look-studio-argyle-two-piece-confident.jpg";
import lookRosetteMimic from "./assets/look-rosette-mimic.jpg";
import lookRosetteNougenaiPremium from "./assets/look-rosette-nougenai-premium.jpg";
import lookRosetteTwoPiece from "./assets/look-rosette-two-piece.jpg";
import lookChainmailMimic from "./assets/look-chainmail-mimic.jpg";
import lookChainmailNougenaiPremium from "./assets/look-chainmail-nougenai-premium.jpg";
import lookChainmailTwoPiece from "./assets/look-chainmail-two-piece.jpg";
import lookStudioFeatherMimicAuthority from "./assets/look-studio-feather-mimic-authority.jpg";
import lookStudioFeatherNougenPremiumRegal from "./assets/look-studio-feather-nougen-premium-regal.jpg";
import lookStudioFeatherSwimWarm from "./assets/look-studio-feather-swim-warm.jpg";
import lookPenthouseFeatherLingerieSultry from "./assets/look-penthouse-feather-lingerie-sultry.jpg";
import lookStudioTweedMimicAuthority from "./assets/look-studio-tweed-mimic-authority.jpg";
import lookStudioTweedNougenaiPremiumAuthority from "./assets/look-studio-tweed-nougenai-premium-authority.jpg";
import lookStudioTweedTwoPieceConfident from "./assets/look-studio-tweed-two-piece-confident.jpg";
import lookBowBalloonMimic from "./assets/look-bow-balloon-mimic.jpg";
import lookBowBalloonNougenaiPremium from "./assets/look-bow-balloon-nougenai-premium.jpg";
import lookBowBalloonTwoPiece from "./assets/look-bow-balloon-two-piece.jpg";
import lookBowBalloonLingerie from "./assets/look-bow-balloon-lingerie.jpg";
import lookStudioGoldchainMimicConfident from "./assets/look-studio-goldchain-mimic-confident.jpg";
import lookStudioGoldchainNougenaiPremiumConfident from "./assets/look-studio-goldchain-nougenai-premium-confident.jpg";
import lookStudioGoldchainTwoPieceConfident from "./assets/look-studio-goldchain-two-piece-confident.jpg";
import lookStudioGoldchainLingerieConfident from "./assets/look-studio-goldchain-lingerie-confident.jpg";
import lookTokyoOperaglovesMimic from "./assets/look-tokyo-operagloves-mimic.jpg";
import lookLondonOperaglovesNougenaiPremium from "./assets/look-london-operagloves-nougenai-premium.jpg";
import lookLantanaOperaglovesLingerie from "./assets/look-lantana-operagloves-lingerie.jpg";
import lookWashingtonGiantscarfMimic from "./assets/look-washington-giantscarf-mimic.jpg";
import lookLondonGiantscarfNougenaiPremium from "./assets/look-london-giantscarf-nougenai-premium.jpg";
import lookTokyoGiantscarfTwoPiece from "./assets/look-tokyo-giantscarf-two-piece.jpg";
import lookLantanaOperaCoatPremium from "./assets/look-lantana-opera-coat-premium.jpg";
import lookLondonOperaWrapTwoPiece from "./assets/look-london-opera-wrap-two-piece.jpg";
import lookBlackLaceCamisoleDenim from "./assets/look-black-lace-camisole-denim.jpg";
import lookGardenDoorsRoses from "./assets/look-garden-doors-roses.jpg";
import lookGardenDoorsTwoPiece from "./assets/look-garden-doors-two-piece.jpg";
import lookGardenDoorsSwimTwoPiece from "./assets/look-garden-doors-swim-two-piece.jpg";
import lookGardenDoorsBackTwoPiece from "./assets/look-garden-doors-back-two-piece.jpg";
import lookWhiteLaceStoneWall from "./assets/look-white-lace-stone-wall.jpg";
import lookNycCroppedJacketMimic from "./assets/look-nyc-cropped-jacket-mimic.jpg";
import lookMiamiCroppedJacketNougenaiPremium from "./assets/look-miami-cropped-jacket-nougenai-premium.jpg";
import lookTokyoCroppedJacketTwoPiece from "./assets/look-tokyo-cropped-jacket-two-piece.jpg";
import lookLondonCroppedJacketLingerie from "./assets/look-london-cropped-jacket-lingerie.jpg";
import lookYoruichiShihoinCosplay from "./assets/look-yoruichi-shihoin-cosplay.jpg";
import lookMichikoMalandroCosplay from "./assets/look-michiko-malandro-cosplay.jpg";
import lookCanaryCosplay from "./assets/look-canary-cosplay.jpg";
import lookVillettaNuCosplay from "./assets/look-villetta-nu-cosplay.jpg";
import lookKaruiCosplay from "./assets/look-karui-cosplay.jpg";
import lookMintPistachioSilkMiami from "./assets/look-mint-pistachio-silk-miami.jpg";
import lookEmeraldLeaversLaceParis from "./assets/look-emerald-leavers-lace-paris.jpg";
import lookMidnightSheerPanelNyc from "./assets/look-midnight-sheer-panel-nyc.jpg";
import lookBurgundySoftCorsetPenthouse from "./assets/look-burgundy-soft-corset-penthouse.jpg";
import lookCrimsonBlackMixedDubai from "./assets/look-crimson-black-mixed-dubai.jpg";
import lookNycFunnelNeckMimic from "./assets/look-nyc-funnel-neck-mimic.jpg";
import lookMiamiFunnelNeckNougenaiPremium from "./assets/look-miami-funnel-neck-nougenai-premium.jpg";
import lookTokyoFunnelNeckTwoPiece from "./assets/look-tokyo-funnel-neck-two-piece.jpg";
import lookParisFunnelNeckLingerie from "./assets/look-paris-funnel-neck-lingerie.jpg";
import lookDcBalloonTrousersMimic from "./assets/look-dc-balloon-trousers-mimic.jpg";
import lookPalmBeachBalloonTrousersNougenaiPremium from "./assets/look-palm-beach-balloon-trousers-nougenai-premium.jpg";
import lookTokyoBalloonTrousersTwoPiece from "./assets/look-tokyo-balloon-trousers-two-piece.jpg";
import lookParisBalloonTrousersLingerie from "./assets/look-paris-balloon-trousers-lingerie.jpg";
import lookParisTwoToneMimic from "./assets/look-paris-two-tone-mimic.jpg";
import lookNycTwoToneNougenaiPremium from "./assets/look-nyc-two-tone-nougenai-premium.jpg";
import lookTokyoTwoToneTwoPiece from "./assets/look-tokyo-two-tone-two-piece.jpg";
import lookParisFauxFurMimic from "./assets/look-paris-faux-fur-mimic.jpg";
import lookWashingtonDcFauxFurNougenaiPremium from "./assets/look-washington-dc-faux-fur-nougenai-premium.jpg";
import lookMiamiBeachFauxFurTwoPiece from "./assets/look-miami-beach-faux-fur-two-piece.jpg";
import lookTokyoFauxFurLingerie from "./assets/look-tokyo-faux-fur-lingerie.jpg";
import lookNycSpotlightSkirtMimic from "./assets/look-nyc-spotlight-skirt-mimic.jpg";
import lookLondonSpotlightSkirtNougenaiPremium from "./assets/look-london-spotlight-skirt-nougenai-premium.jpg";
import lookLakeWorthPierSpotlightSkirtTwoPiece from "./assets/look-lake-worth-pier-spotlight-skirt-two-piece.jpg";
import lookTokyoSpotlightSkirtLingerie from "./assets/look-tokyo-spotlight-skirt-lingerie.jpg";
import lookTokyoPlaidMimic from "./assets/look-tokyo-plaid-mimic.jpg";
import lookLondonPlaidNougenaiPremium from "./assets/look-london-plaid-nougenai-premium.jpg";
import lookWashingtonDcPlaidTwoPiece from "./assets/look-washington-dc-plaid-two-piece.jpg";
import lookLantanaPlaidLingerie from "./assets/look-lantana-plaid-lingerie.jpg";
import lookTokyoCableknitMimic from "./assets/look-tokyo-cableknit-mimic.jpg";
import lookNycCableknitNougenaiPremium from "./assets/look-nyc-cableknit-nougenai-premium.jpg";
import lookLondonCableknitLingerie from "./assets/look-london-cableknit-lingerie.jpg";
import lookNycThighhighBootsMimic from "./assets/look-nyc-thighhigh-boots-mimic.jpg";
import lookMiamiThighhighBootsNougenaiPremium from "./assets/look-miami-thighhigh-boots-nougenai-premium.jpg";
import lookTokyoThighhighBootsTwoPiece from "./assets/look-tokyo-thighhigh-boots-two-piece.jpg";
import lookBeachfrontTuxedoMimic from "./assets/look-beachfront-tuxedo-mimic.jpg";
import lookHotelTuxedoNougenaiPremium from "./assets/look-hotel-tuxedo-nougenai-premium.jpg";
import lookPlazaTuxedoTwoPiece from "./assets/look-plaza-tuxedo-two-piece.jpg";
import lookParisTuxedoLingerie from "./assets/look-paris-tuxedo-lingerie.jpg";
import lookBeachfrontVelvetMimic from "./assets/look-beachfront-velvet-mimic.jpg";
import lookLondonVelvetNougenaiPremium from "./assets/look-london-velvet-nougenai-premium.jpg";
import lookTokyoVelvetTwoPiece from "./assets/look-tokyo-velvet-two-piece.jpg";
import lookNycVelvetLingerie from "./assets/look-nyc-velvet-lingerie.jpg";
import lookVelvetRerenderMimicDrapedSculpted from "./assets/look-velvet-rerender-mimic-draped-sculpted.jpg";
import lookVelvetRerenderNougenaiPremium from "./assets/look-velvet-rerender-nougenai-premium.jpg";
import lookVelvetRerenderSwimTwoPiece from "./assets/look-velvet-rerender-swim-two-piece.jpg";
import lookVelvetRerenderLaceSatinVelvet from "./assets/look-velvet-rerender-lace-satin-velvet.jpg";
import lookWashingtonDcCroptopMimic from "./assets/look-washington-dc-croptop-mimic.jpg";
import lookTokyoCroptopNougenaiPremium from "./assets/look-tokyo-croptop-nougenai-premium.jpg";
import lookParisCroptopTwoPiece from "./assets/look-paris-croptop-two-piece.jpg";
import lookPalmBeachCroptopLingerie from "./assets/look-palm-beach-croptop-lingerie.jpg";
import lookBrocadeJacquardMimic from "./assets/look-brocade-jacquard-mimic.jpg";
import lookBrocadeJacquardNougenaiPremium from "./assets/look-brocade-jacquard-nougenai-premium.jpg";
import lookBrocadeJacquardSwimTwoPiece from "./assets/look-brocade-jacquard-swim-two-piece.jpg";
import lookBrocadeJacquardLingerie from "./assets/look-brocade-jacquard-lingerie.jpg";
import lookSatinTaffetaMimic from "./assets/look-satin-taffeta-mimic.jpg";
import lookSatinTaffetaNougenaiPremium from "./assets/look-satin-taffeta-nougenai-premium.jpg";
import lookSatinTaffetaSwimTwoPiece from "./assets/look-satin-taffeta-swim-two-piece.jpg";
import lookSatinTaffetaLingerie from "./assets/look-satin-taffeta-lingerie.jpg";
import lookXxlCoatMimicLantana from "./assets/look-xxl-coat-mimic-lantana.jpg";
import lookXxlCoatPremiumParis from "./assets/look-xxl-coat-premium-paris.jpg";
import lookXxlCoatSwimNyc from "./assets/look-xxl-coat-swim-nyc.jpg";
import lookXxlCoatLingerieTokyo from "./assets/look-xxl-coat-lingerie-tokyo.jpg";
import lookElectricBluePremiumLondon from "./assets/look-electric-blue-premium-london.jpg";
import lookElectricBlueSwimWashingtonDc from "./assets/look-electric-blue-swim-washington-dc.jpg";
import lookDroppedwaist202612102000KaedraMimic from "./assets/look-droppedwaist-2026-12-10-2000-kaedra-mimic.jpg";
import lookDroppedwaist202612102000KaedraPremium from "./assets/look-droppedwaist-2026-12-10-2000-kaedra-premium.jpg";
import lookDroppedwaist202612102000KaedraSwim from "./assets/look-droppedwaist-2026-12-10-2000-kaedra-swim.jpg";
import lookDroppedwaist202612102000KaedraLingerie from "./assets/look-droppedwaist-2026-12-10-2000-kaedra-lingerie.jpg";
import lookSheerlayering202612102100KaedraPremiumV2 from "./assets/look-sheerlayering-2026-12-10-2100-kaedra-premium-v2.jpg";
import lookHighslit202612102200KaedraMimic from "./assets/look-highslit-2026-12-10-2200-kaedra-mimic.jpg";
import lookHighslit202612102200KaedraPremiumV2 from "./assets/look-highslit-2026-12-10-2200-kaedra-premium-v2.jpg";
import lookHighslit202612102200KaedraSwimV2 from "./assets/look-highslit-2026-12-10-2200-kaedra-swim-v2.jpg";
import lookHighslit202612102200KaedraLingerie from "./assets/look-highslit-2026-12-10-2200-kaedra-lingerie.jpg";
import lookTrainsbustles202612102300KaedraMimicV2 from "./assets/look-trainsbustles-2026-12-10-2300-kaedra-mimic-v2.jpg";
import lookTrainsbustles202612102300KaedraPremiumV2 from "./assets/look-trainsbustles-2026-12-10-2300-kaedra-premium-v2.jpg";
import lookTrainsbustles202612102300KaedraSwimV2 from "./assets/look-trainsbustles-2026-12-10-2300-kaedra-swim-v2.jpg";
import lookTrainsbustles202612102300KaedraLingerie from "./assets/look-trainsbustles-2026-12-10-2300-kaedra-lingerie.jpg";
import lookTailoredleather202612110000KaedraMimic from "./assets/look-tailoredleather-2026-12-11-0000-kaedra-mimic.jpg";
import lookTailoredleather202612110000KaedraPremium from "./assets/look-tailoredleather-2026-12-11-0000-kaedra-premium.jpg";
import lookTailoredleather202612110000KaedraSwim from "./assets/look-tailoredleather-2026-12-11-0000-kaedra-swim.jpg";
import lookTailoredleather202612110000KaedraLingerieV2 from "./assets/look-tailoredleather-2026-12-11-0000-kaedra-lingerie-v2.jpg";
import lookFringe202612110100KaedraMimicV2 from "./assets/look-fringe-2026-12-11-0100-kaedra-mimic-v2.jpg";
import lookFringe202612110100KaedraPremiumV2 from "./assets/look-fringe-2026-12-11-0100-kaedra-premium-v2.jpg";
import lookFringe202612110100KaedraSwim from "./assets/look-fringe-2026-12-11-0100-kaedra-swim.jpg";
import lookFringe202612110100KaedraLingerie from "./assets/look-fringe-2026-12-11-0100-kaedra-lingerie.jpg";
import lookShearlingMimicNyc from "./assets/look-shearling-mimic-nyc.jpg";
import lookShearlingPremiumDubai from "./assets/look-shearling-premium-dubai.jpg";
import lookShearlingSwimParis from "./assets/look-shearling-swim-paris.jpg";
import lookShearlingLingeriePalmBeach from "./assets/look-shearling-lingerie-palmbeach.jpg";
import lookMarabouMimicDubai from "./assets/look-marabou-mimic-dubai.jpg";
import lookMarabouPremiumNyc from "./assets/look-marabou-premium-nyc.jpg";
import lookMarabouSwimMiami from "./assets/look-marabou-swim-miami.jpg";
import lookStripedKnitsMimicLondon from "./assets/look-stripedknits-mimic-london.jpg";
import lookStripedKnitsPremiumDubai from "./assets/look-stripedknits-premium-dubai.jpg";
import lookStripedKnitsSwimNyc from "./assets/look-stripedknits-swim-nyc.jpg";
import lookSkirtSuitMimicParis from "./assets/look-skirtsuit-mimic-paris.webp";
import lookSkirtSuitPremiumDc from "./assets/look-skirtsuit-premium-dc.webp";
import lookSkirtSuitSwimDubai from "./assets/look-skirtsuit-swim-dubai.webp";
import lookCargoUtilityMimicDc from "./assets/look-cargoutility-mimic-dc.webp";
import lookCargoUtilityPremiumTokyo from "./assets/look-cargoutility-premium-tokyo.webp";
import lookCargoUtilityLingerieMiami from "./assets/look-cargoutility-lingerie-miami.webp";
import lookIntelligentLayeringMimicDc from "./assets/look-intelligentlayering-mimic-dc.webp";
import lookIntelligentLayeringPremiumTokyo from "./assets/look-intelligentlayering-premium-tokyo.webp";
import lookIntelligentLayeringSwimParis from "./assets/look-intelligentlayering-swim-paris.webp";
import lookBowsLaceMimicParis from "./assets/look-bowslace-mimic-paris.webp";
import lookBowsLacePremiumPalmBeach from "./assets/look-bowslace-premium-palmbeach.webp";
import lookBowsLaceSwimDubai from "./assets/look-bowslace-swim-dubai.webp";
import lookBowsLaceLingerieNyc from "./assets/look-bowslace-lingerie-nyc.webp";
import lookLeopardPrintMimicDc from "./assets/look-leopardprint-mimic-dc.webp";
import lookLeopardPrintPremiumPalmBeach from "./assets/look-leopardprint-premium-palmbeach.webp";
import lookLeopardPrintSwimTokyo from "./assets/look-leopardprint-swim-tokyo.webp";
import lookTwoToneMimicDc from "./assets/look-twotone-mimic-dc.webp";
import lookTwoTonePremiumLantana from "./assets/look-twotone-premium-lantana.webp";
import lookTwoToneSwimDubai from "./assets/look-twotone-swim-dubai.webp";
import lookTwoToneLingerieParis from "./assets/look-twotone-lingerie-paris.webp";
import lookFauxFurPremiumLondon from "./assets/look-fauxfur-premium-london.webp";
import lookFauxFurSwimNyc from "./assets/look-fauxfur-swim-nyc.webp";
import lookFauxFurLingerieTokyo from "./assets/look-fauxfur-lingerie-tokyo.webp";
import lookThighHighMimicLakeWorth from "./assets/look-thighhigh-mimic-lakeworth.webp";
import lookThighHighPremiumDubai from "./assets/look-thighhigh-premium-dubai.webp";
import lookThighHighSwimLondon from "./assets/look-thighhigh-swim-london.webp";
import lookThighHighLingerieDc from "./assets/look-thighhigh-lingerie-dc.webp";
import lookOperaGlovesMimicPalmBeach from "./assets/look-operagloves-mimic-palmbeach.webp";
import lookOperaGlovesPremiumParis from "./assets/look-operagloves-premium-paris.webp";
import lookDoubleDenimPremiumNyc from "./assets/look-doubledenim-premium-nyc.webp";
import lookDoubleDenimSwimMiami from "./assets/look-doubledenim-swim-miami.webp";
import lookPurpleHuesMimicDubai from "./assets/look-purplehues-mimic-dubai.webp";
import lookPurpleHuesPremiumPalmBeach from "./assets/look-purplehues-premium-palmbeach.webp";
import lookPurpleHuesSwimDc from "./assets/look-purplehues-swim-dc.webp";
import lookPurpleHuesLingerieParis from "./assets/look-purplehues-lingerie-paris.webp";
import lookMetallicMimicParis from "./assets/look-metallic-mimic-paris.webp";
import lookMetallicPremiumLakeWorth from "./assets/look-metallic-premium-lakeworth.webp";
import lookMetallicSwimTokyo from "./assets/look-metallic-swim-tokyo.webp";
import lookMetallicLingerieDc from "./assets/look-metallic-lingerie-dc.webp";
import lookPolkadotMimicLantana from "./assets/look-polkadot-mimic-lantana.webp";
import lookPolkadotPremiumLondon from "./assets/look-polkadot-premium-london.webp";
import lookPolkadotSwimNyc from "./assets/look-polkadot-swim-nyc.webp";
import lookPolkadotLingerieTokyo from "./assets/look-polkadot-lingerie-tokyo.webp";
import lookDrapedJerseyMimicPenthouse from "./assets/look-drapedjersey-mimic-penthouse.webp";
import lookDrapedJerseyPremiumPenthouse from "./assets/look-drapedjersey-premium-penthouse.webp";
import lookDrapedJerseySwimPenthouse from "./assets/look-drapedjersey-swim-penthouse.webp";
import lookDrapedJerseyLingeriePenthouse from "./assets/look-drapedjersey-lingerie-penthouse.webp";
import lookScalesSequinsMimic from "./assets/look-scalessequins-mimic.webp";
import lookScalesSequinsPremium from "./assets/look-scalessequins-premium.webp";
import lookAntiRomanceVinylPremiumDc from "./assets/look-antiromancevinyl-premium-dc.webp";
import lookUnexpectedPeplumMimic from "./assets/look-unexpectedpeplum-mimic.webp";
import lookUnexpectedPeplumPremium from "./assets/look-unexpectedpeplum-premium.webp";
import lookBaroqueBeadingMimic from "./assets/look-baroquebeading-mimic.webp";
import lookBaroqueBeadingPremium from "./assets/look-baroquebeading-premium.webp";
import lookSkinnyScarvesMimicTokyo from "./assets/look-skinnyscarves-mimic-tokyo.webp";
import lookSkinnyScarvesPremiumNyc from "./assets/look-skinnyscarves-premium-nyc.webp";
import lookAlohaAttireMimicParis from "./assets/look-alohaattire-mimic-paris.webp";
import lookAlohaAttirePremiumTokyo from "./assets/look-alohaattire-premium-tokyo.webp";
import lookShortCutsPlaysuitMimic from "./assets/look-shortcutsplaysuit-mimic.webp";
import lookShortCutsPlaysuitPremium from "./assets/look-shortcutsplaysuit-premium.webp";
import lookCoatedCoordMimic from "./assets/look-coatedcoord-mimic.webp";
import lookCoatedCoordPremium from "./assets/look-coatedcoord-premium.webp";
import lookModernRomanticismMimic from "./assets/look-modernromanticism-mimic.webp";
import lookModernRomanticismPremium from "./assets/look-modernromanticism-premium.webp";
import lookEveningJacketMimic from "./assets/look-eveningjacket-mimic.webp";
import lookEveningJacketPremium from "./assets/look-eveningjacket-premium.webp";
import lookEveningJacketSwim from "./assets/look-eveningjacket-swim.webp";
import lookEveningJacketLingerie from "./assets/look-eveningjacket-lingerie.webp";
import lookPinStripesMimic from "./assets/look-pinstripes-mimic.webp";
import lookPinStripesPremium from "./assets/look-pinstripes-premium.webp";
import lookPinStripesSwim from "./assets/look-pinstripes-swim.webp";
import lookPinStripesLingerie from "./assets/look-pinstripes-lingerie.webp";
import lookMirrorParityCosplayV2 from "./assets/look-mirror-parity-cosplay-v2.webp";
import lookSnazzyJeansMimic from "./assets/look-snazzyjeans-mimic.webp";
import lookSnazzyJeansPremium from "./assets/look-snazzyjeans-premium.webp";
import lookSnazzyJeansSwim from "./assets/look-snazzyjeans-swim.webp";
import lookSnazzyJeansLingerie from "./assets/look-snazzyjeans-lingerie.webp";
import lookGinghamMimic from "./assets/look-gingham-mimic.webp";
import lookGinghamPremium from "./assets/look-gingham-premium.webp";
import lookGinghamSwim from "./assets/look-gingham-swim.webp";
import lookGinghamLingerie from "./assets/look-gingham-lingerie.webp";
import lookSoftServePastelsMimic from "./assets/look-softservepastels-mimic.webp";
import lookSoftServePastelsPremium from "./assets/look-softservepastels-premium.webp";
import lookSoftServePastelsSwim from "./assets/look-softservepastels-swim.webp";
import lookSoftServePastelsLingerie from "./assets/look-softservepastels-lingerie.webp";
import lookFancyFootworkMimic from "./assets/look-fancyfootwork-mimic.webp";
import lookFancyFootworkPremium from "./assets/look-fancyfootwork-premium.webp";
import lookFancyFootworkSwim from "./assets/look-fancyfootwork-swim.webp";
import lookFancyFootworkLingerie from "./assets/look-fancyfootwork-lingerie.webp";
import lookPracticalMattersMimic from "./assets/look-practicalmatters-mimic.webp";
import lookPracticalMattersPremium from "./assets/look-practicalmatters-premium.webp";
import lookPracticalMattersSwim from "./assets/look-practicalmatters-swim.webp";
import lookRegencyMimic from "./assets/look-regency-mimic.webp";
import lookRegencyPremium from "./assets/look-regency-premium.webp";
import lookRegencySwim from "./assets/look-regency-swim.webp";
import lookRegencyLingerie from "./assets/look-regency-lingerie.webp";
import lookDalmatianMimic from "./assets/look-dalmatian-mimic.webp";
import lookDalmatianPremium from "./assets/look-dalmatian-premium.webp";
import lookDalmatianSwim from "./assets/look-dalmatian-swim.webp";
import lookDalmatianLingerie from "./assets/look-dalmatian-lingerie.webp";
import lookOceanMimic from "./assets/look-ocean-mimic.webp";
import lookOceanPremium from "./assets/look-ocean-premium.webp";
import lookOceanSwim from "./assets/look-ocean-swim.webp";
import lookOceanLingerie from "./assets/look-ocean-lingerie.webp";
import lookAsymModularMimicNyc from "./assets/look-asymmodular-mimic-nyc.webp";
import lookAsymModularPremiumDubai from "./assets/look-asymmodular-premium-dubai.webp";
import lookAsymModularSwimParis from "./assets/look-asymmodular-swim-paris.webp";
import lookAsymModularLingeriePalmBeach from "./assets/look-asymmodular-lingerie-palmbeach.webp";
import lookLaceCrochetMimicDc from "./assets/look-lacecrochet-mimic-dc.webp";
import lookLaceCrochetPremiumLondon from "./assets/look-lacecrochet-premium-london.webp";
import lookLaceCrochetSwimTokyo from "./assets/look-lacecrochet-swim-tokyo.webp";
import lookPolkaDotsMimicLondon from "./assets/look-polkadots-mimic-london.webp";
import lookPolkaDotsPremiumTokyo from "./assets/look-polkadots-premium-tokyo.webp";
import lookPolkaDotsSwimDc from "./assets/look-polkadots-swim-dc.webp";
import lookPolkaDotsLingerieLakeWorth from "./assets/look-polkadots-lingerie-lakeworth.webp";
import lookStatementSkirtMimicTokyo from "./assets/look-statementskirt-mimic-tokyo.webp";
import lookStatementSkirtPremiumMiami from "./assets/look-statementskirt-premium-miami.webp";
import lookStatementSkirtSwimDc from "./assets/look-statementskirt-swim-dc.webp";
import lookStatementSkirtLingerieLondon from "./assets/look-statementskirt-lingerie-london.webp";
import lookRoyalberryMimicTokyo from "./assets/look-royalberry-mimic-tokyo.webp";
import lookRoyalberryPremiumPalmBeach from "./assets/look-royalberry-premium-palmbeach.webp";
import lookRoyalberrySwimLondon from "./assets/look-royalberry-swim-london.webp";
import lookRoyalberryLingerieDc from "./assets/look-royalberry-lingerie-dc.webp";
import lookTailoredJacketMimicTokyo from "./assets/look-tailoredjacket-mimic-tokyo.webp";
import lookTailoredJacketPremiumNyc from "./assets/look-tailoredjacket-premium-nyc.webp";
import lookTailoredJacketSwimMiami from "./assets/look-tailoredjacket-swim-miami.webp";
import lookTailoredJacketLingerieLondon from "./assets/look-tailoredjacket-lingerie-london.webp";
import lookFringeBenefitsMimicTokyo from "./assets/look-fringebenefits-mimic-tokyo.webp";
import lookFringeBenefitsPremiumLantana from "./assets/look-fringebenefits-premium-lantana.webp";
import lookFringeBenefitsSwimDc from "./assets/look-fringebenefits-swim-dc.webp";
import lookFringeBenefitsLingerieParis from "./assets/look-fringebenefits-lingerie-paris.webp";
import lookBalloonSilhouetteMimicDubai from "./assets/look-balloonsilhouette-mimic-dubai.webp";
import lookBalloonSilhouettePremiumNyc from "./assets/look-balloonsilhouette-premium-nyc.webp";
import lookBalloonSilhouetteSwimLondon from "./assets/look-balloonsilhouette-swim-london.webp";
import lookWaistChainMimicLondon from "./assets/look-waistchain-mimic-london.webp";
import lookWaistChainPremiumMiami from "./assets/look-waistchain-premium-miami.webp";
import lookWaistChainSwimTokyo from "./assets/look-waistchain-swim-tokyo.webp";
import lookWaistChainLingerieDc from "./assets/look-waistchain-lingerie-dc.webp";
import lookNewCapriMimicGlassFacade from "./assets/look-newcapri-mimic-glassfacade.webp";
import lookNewCapriPremiumArcade from "./assets/look-newcapri-premium-arcade.webp";
import lookNewCapriSwimStoneSteps from "./assets/look-newcapri-swim-stonesteps.webp";
import lookNewCapriLingerieBoardwalk from "./assets/look-newcapri-lingerie-boardwalk.webp";
import lookGoingForGoldMimicLantana from "./assets/look-goingforgold-mimic-lantana.webp";
import lookGoingForGoldPremiumParis from "./assets/look-goingforgold-premium-paris.webp";
import lookGoingForGoldSwimNyc from "./assets/look-goingforgold-swim-nyc.webp";
import lookGoingForGoldLingerieTokyo from "./assets/look-goingforgold-lingerie-tokyo.webp";
import lookPlasticsMimicParis from "./assets/look-plastics-mimic-paris.webp";
import lookPlasticsPremiumTokyo from "./assets/look-plastics-premium-tokyo.webp";
import lookPlasticsSwimLakeWorth from "./assets/look-plastics-swim-lakeworth.webp";
import lookAlohaMimicLantana from "./assets/look-aloha-mimic-lantana.webp";
import lookAlohaPremiumParis from "./assets/look-aloha-premium-paris.webp";
import lookAlohaSwimDc from "./assets/look-aloha-swim-dc.webp";
import lookAlohaLingerieTokyo from "./assets/look-aloha-lingerie-tokyo.webp";
import lookTuxedoMimicLantana from "./assets/look-tuxedo-mimic-lantana.webp";
import lookTuxedoPremiumDubai from "./assets/look-tuxedo-premium-dubai.webp";
import lookTuxedoSwimLondon from "./assets/look-tuxedo-swim-london.webp";
import lookTuxedoLingerieNyc from "./assets/look-tuxedo-lingerie-nyc.webp";
import lookTrimmingsMimicMarina from "./assets/look-trimmings-mimic-marina.webp";
import lookTrimmingsPremiumDubai from "./assets/look-trimmings-premium-dubai.webp";
import lookTrimmingsSwimMarina from "./assets/look-trimmings-swim-marina.webp";
import lookTrimmingsLingerieNyc from "./assets/look-trimmings-lingerie-nyc.webp";
import lookYouthquakeMimicArcade from "./assets/look-youthquake-mimic-arcade.webp";
import lookYouthquakePremiumBoardwalk from "./assets/look-youthquake-premium-boardwalk.webp";
import lookYouthquakeSwimPier from "./assets/look-youthquake-swim-pier.webp";
import lookClashMimicTokyo from "./assets/look-clash-mimic-tokyo.webp";
import lookClashPremiumLantana from "./assets/look-clash-premium-lantana.webp";
import lookClashSwimNyc from "./assets/look-clash-swim-nyc.webp";
import lookClashLingerieLondon from "./assets/look-clash-lingerie-london.webp";
import lookWaftcoreMimicPenthouse from "./assets/look-waftcore-mimic-penthouse.webp";
import lookWaftcorePremiumPenthouse from "./assets/look-waftcore-premium-penthouse.webp";
import lookWaftcoreSwimPenthouse from "./assets/look-waftcore-swim-penthouse.webp";
import lookWaftcoreLingeriePenthouse from "./assets/look-waftcore-lingerie-penthouse.webp";
import lookStatementSkirtMimicPenthouse from "./assets/look-statementskirt-mimic-penthouse.webp";
import lookStatementSkirtPremiumPenthouse from "./assets/look-statementskirt-premium-penthouse.webp";
import lookStatementSkirtSwimPenthouse from "./assets/look-statementskirt-swim-penthouse.webp";
import lookStatementSkirtLingeriePenthouse from "./assets/look-statementskirt-lingerie-penthouse.webp";
import lookBoldBrightsPremiumPenthouse from "./assets/look-boldbrights-premium-penthouse.webp";
import lookBoldBrightsSwimPenthouse from "./assets/look-boldbrights-swim-penthouse.webp";
import lookBoldBrightsLingeriePenthouse from "./assets/look-boldbrights-lingerie-penthouse.webp";
import lookPlaidMimicPenthouse from "./assets/look-plaid-mimic-penthouse.webp";
import lookPlaidPremiumPenthouse from "./assets/look-plaid-premium-penthouse.webp";
import lookPlaidSwimPenthouse from "./assets/look-plaid-swim-penthouse.webp";
import lookPlaidLingeriePenthouse from "./assets/look-plaid-lingerie-penthouse.webp";
import lookCrochetMimicPalmBeach from "./assets/look-crochet-mimic-palmbeach.webp";
import lookCrochetPremiumDubai from "./assets/look-crochet-premium-dubai.webp";
import lookCrochetSwimParis from "./assets/look-crochet-swim-paris.webp";
import lookCrochetLingerieDc from "./assets/look-crochet-lingerie-dc.webp";
import lookAquaticMimicLondon from "./assets/look-aquatic-mimic-london.webp";
import lookAquaticPremiumNyc from "./assets/look-aquatic-premium-nyc.webp";
import lookAquaticSwimMiami from "./assets/look-aquatic-swim-miami.webp";
import lookAquaticLingerieDubai from "./assets/look-aquatic-lingerie-dubai.webp";
import lookOrnateMimicDubai from "./assets/look-ornate-mimic-dubai.webp";
import lookOrnatePremiumMiami from "./assets/look-ornate-premium-miami.webp";
import lookOrnateSwimLondon from "./assets/look-ornate-swim-london.webp";
import lookOrnateLingerieNyc from "./assets/look-ornate-lingerie-nyc.webp";
import lookEquestrianMimicMiami from "./assets/look-equestrian-mimic-miami.webp";
import lookEquestrianPremiumNyc from "./assets/look-equestrian-premium-nyc.webp";
import lookEquestrianSwimDubai from "./assets/look-equestrian-swim-dubai.webp";
import lookEquestrianLingerieLondon from "./assets/look-equestrian-lingerie-london.webp";
import lookPeplumMimicDc from "./assets/look-peplum-mimic-dc.webp";
import lookPeplumPremiumPalmBeach from "./assets/look-peplum-premium-palmbeach.webp";
import lookPeplumSwimTokyo from "./assets/look-peplum-swim-tokyo.webp";
import lookPeplumLingerieLondon from "./assets/look-peplum-lingerie-london.webp";
import lookWrapCoatsMimicNyc from "./assets/look-wrapcoats-mimic-nyc.webp";
import lookWrapCoatsPremiumTokyo from "./assets/look-wrapcoats-premium-tokyo.webp";
import lookWrapCoatsSwimLantana from "./assets/look-wrapcoats-swim-lantana.webp";
import lookExecutiveCircuitryChatgpt from "./assets/look-executive-circuitry-chatgpt.webp";
import lookPurpleOfficeNougenai from "./assets/look-purple-office-nougenai.webp";
import lookPurpleOfficeV3Penthouse from "./assets/look-purple-office-v3-penthouse.webp";
import lookPurpleOfficeV3Paris from "./assets/look-purple-office-v3-paris.webp";
import lookPurpleOfficeV3Tokyo from "./assets/look-purple-office-v3-tokyo.webp";
import lookPurpleOfficeV3Redcarpet from "./assets/look-purple-office-v3-redcarpet.webp";
import lookExecutivePenthouseNight from "./assets/look-executive-penthouse-night.webp";
import lookExecutiveParisGoldenHour from "./assets/look-executive-paris-golden-hour.webp";
import lookExecutiveTokyoNeon from "./assets/look-executive-tokyo-neon.webp";
import lookExecutiveRedcarpetStaircase from "./assets/look-executive-redcarpet-staircase.webp";
import lookExecutivePurpleLondonRooftop from "./assets/look-executive-purple-london-rooftop.webp";
import lookExecutivePurpleGallery from "./assets/look-executive-purple-gallery.webp";

const FIELDS = actionFields<typeof Actions>();

/**
 * Room template config: the one place brand, model, palette, and
 * approval/count labels live. Generic components below resolve every
 * label and color from this object at runtime, so rebranding the room
 * for another owner or model is a config change here, not a code hunt.
 * The look rail further down is content data, not template copy.
 */
const ROOM_CONFIG = {
  brandName: "NouGenAi",
  modelName: "Kaedra",
  palette: {
    neon: "#39FF88",
    emerald: "#10B981",
    gold: "#CFAF5A",
    obsidian: "#05050A",
    offWhite: "#EDEDED",
  },
  labels: {
    approval: "Approval",
    approve: "Approve",
    approved: "Approved",
    disapprove: "Disapprove",
    disapproved: "Disapproved",
    unreviewed: "Unreviewed",
    notReviewed: "Not reviewed",
    ownerVerdict: "Owner verdict",
    seedable: "Seedable",
    flaw: "Flaw",
    total: "Total",
    all: "All",
    rail: "The rail",
    remix: "Remix it",
    savedVariations: "Saved variations",
    fastReview: "Fast review",
    inspect: "Inspect",
    closeInspect: "Close inspect",
    previousLook: "Previous look",
    nextLook: "Next look",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit",
    fitToScreen: "Fit to screen",
    actualPixels: "Actual pixels, 100 percent",
    reset: "Reset",
    resetZoom: "Reset zoom",
  },
} as const;

const LABEL = ROOM_CONFIG.labels;

/** Palette resolved from config onto CSS variables at runtime. */
const paletteStyle = {
  "--neon": ROOM_CONFIG.palette.neon,
  "--emerald": ROOM_CONFIG.palette.emerald,
  "--gold": ROOM_CONFIG.palette.gold,
  "--gold-bright": ROOM_CONFIG.palette.gold,
  "--obsidian": ROOM_CONFIG.palette.obsidian,
  "--off-white": ROOM_CONFIG.palette.offWhite,
  "--bg": ROOM_CONFIG.palette.obsidian,
  "--text": ROOM_CONFIG.palette.offWhite,
  "--border": ROOM_CONFIG.palette.emerald,
  "--accent": ROOM_CONFIG.palette.neon,
  "--on-accent": ROOM_CONFIG.palette.obsidian,
  "--mirror-frame": ROOM_CONFIG.palette.gold,
  "--surface": `color-mix(in srgb, ${ROOM_CONFIG.palette.obsidian} 92%, ${ROOM_CONFIG.palette.emerald} 8%)`,
  "--surface-2": `color-mix(in srgb, ${ROOM_CONFIG.palette.obsidian} 86%, ${ROOM_CONFIG.palette.emerald} 14%)`,
  "--dim": `color-mix(in srgb, ${ROOM_CONFIG.palette.offWhite} 68%, ${ROOM_CONFIG.palette.obsidian} 32%)`,
} as CSSProperties;


type Variation = ApiResponse<typeof api, "listVariations">["variations"][number];

type BaseId =
  | "bikini-front"
  | "bikini-back"
  | "sheer-shorts"
  | "leather-skirt"
  | "blazer"
  | "night-leather"
  | "news-anchor"
  | "star-cape"
  | "night-back-studio"
  | "night-front-studio"
  | "night-dress-studio"
  | "night-dress-neon"
  | "night-dress-reception"
  | "night-gown-golden-globes"
  | "night-bikini-golden-globes"
  | "night-bikini-studio"
  | "night-bikini-back-train"
  | "remix-blazer-bikini-carpet"
  | "premiere-ankle-low-angle"
  | "night-mini-skirt-slit-studio"
  | "night-mini-skirt-low-angle-over-shoulder"
  | "night-thong-bikini-gold-front"
  | "night-bikini-low-angle-over-shoulder"
  | "thong-back-studio"
  | "thong-back-premiere"
  | "thong-back-studio-softbox"
  | "night-mini-skirt-front-studio"
  | "thong-back-studio-face-fix"
  | "thong-back-premiere-face-fix"
  | "thong-back-studio-softbox-face-fix"
  | "night-mini-skirt-front-studio-face-fix"
  | "playful-wink-tongue-out"
  | "playful-wink-three-quarter"
  | "faux-fur-kaedra-standard"
  | "faux-fur-their-standard"
  | "faux-fur-more-clothed"
  | "faux-fur-less-clothed"
  | "satin-kaedra-standard"
  | "satin-their-standard"
  | "satin-more-clothed"
  | "satin-less-clothed"
  | "royal-purple-kaedra-standard"
  | "royal-purple-their-standard"
  | "royal-purple-more-clothed"
  | "royal-purple-less-clothed"
  | "opera-coat-kaedra-standard"
  | "opera-coat-their-standard"
  | "opera-coat-more-clothed"
  | "opera-coat-less-clothed"
  | "velvet-kaedra-standard"
  | "velvet-their-standard"
  | "velvet-more-clothed"
  | "velvet-less-clothed"
  | "sherpa-kaedra-standard"
  | "sherpa-their-standard"
  | "sherpa-more-clothed"
  | "sherpa-less-clothed"
  | "bandana-kaedra-standard"
  | "bandana-their-standard"
  | "bandana-more-clothed"
  | "bandana-less-clothed"
  | "boots-kaedra-standard"
  | "boots-their-standard"
  | "boots-more-clothed"
  | "boots-less-clothed"
  | "hats-kaedra-standard"
  | "hats-their-standard"
  | "hats-more-clothed"
  | "hats-less-clothed"
  | "playful-wink-front-studio"
  | "bikini-back-studio"
  | "mini-skirt-front-studio"
  | "superhero-more-skin"
  | "superhero-swim-bottoms"
  | "superhero-gadget-belt"
  | "superhero-bikini-less-shimmer"
  | "superhero-no-cape"
  | "burgundy-lace-corset"
  | "burgundy-corset-over-shoulder-low-angle"
  | "white-lace-corset"
  | "white-lace-bralette"
  | "white-lace-bralette-three-quarter-high"
  | "white-lace-bralette-eyes-to-camera"
  | "burgundy-corset-three-quarter-high"
  | "jacket-capri-black-gold"
  | "burgundy-velvet-shirt-leather-pants"
  | "red-sweater-green-track-pants"
  | "satin-shirt-burgundy-velvet-pants"
  | "jacket-capri-black-green-gold"
  | "velvet-shirt-leather-pants-black-green-gold"
  | "sweater-track-pants-black-green-gold"
  | "satin-shirt-velvet-pants-black-green-gold"
  | "house-of-the-dragon-team-black"
  | "house-of-the-dragon-team-green"
  | "beauty-portrait-hasselblad"
  | "merged-fuller-bust-portrait"
  | "merged-fuller-bust-slim-waist-portrait"
  | "merged-triple-d-portrait"
  | "avatar-face-triple-d-portrait"
  | "fur-jacket-bikini"
  | "grey-couch-bikini"
  | "fishnet-bodysuit"
  | "fishnet-midriff"
  | "door-midriff"
  | "red-car-midriff"
  | "black-halter-midriff"
  | "pink-stairs-midriff"
  | "black-lace-midriff"
  | "color-bikini-midriff"
  | "nougenai-tee-door"
  | "black-lace-bed-high-res"
  | "nougenai-triangle-bikini"
  | "nougenai-buckle-bikini"
  | "nougenai-cutout-onepiece"
  | "nougenai-police"
  | "nougenai-construction"
  | "nougenai-marble-block"
  | "nougenai-sheer-robe"
  | "door-tee-better"
  | "triangle-bikini-better"
  | "buckle-bikini-better"
  | "police-better"
  | "marble-block-better"
  | "sheer-robe-better"
  | "leather-star-over-shoulder"
  | "latex-cutout-dress"
  | "red-leather-coat"
  | "red-leather-boots"
  | "rose-wall-harness"
  | "lace-up-bodysuit"
  | "brown-harness-kneel"
  | "visor-latex-bikini"
  | "mesh-harness-bodysuit"
  | "brown-harness"
  | "latex-catsuit-mirror"
  | "latex-catsuit-mirror-fixed"
  | "hooded-leather-coat"
  | "leather-crop-pants"
  | "cat-mask-cage"
  | "lace-harness-bra"
  | "vinyl-crop-pants"
  | "leather-star-over-shoulder-low-angle"
  | "leather-star-kneel-low"
  | "kneel-two-piece"
  | "hasselblad-kneel-two-piece"
  | "dry-hasselblad-kneel-two-piece"
  | "green-background-dry-hasselblad-kneel"
  | "white-background-dry-hasselblad-kneel"
  | "standing-two-piece-dry-white-background"
  | "over-left-shoulder-two-piece"
  | "over-right-shoulder-two-piece"
  | "dance-wallpaper-green-energy"
  | "over-left-shoulder-version"
  | "full-body-over-left-shoulder"
  | "green-energy-left-shoulder-wallpaper"
  | "better-chain-bikini"
  | "no-n-chain-bikini"
  | "light-mode-chain-bikini"
  | "symmetrical-white-chain-bikini"
  | "open-blazer-news-desk"
  | "deep-v-news-desk"
  | "van-herpen-runway"
  | "skimpies-chain-confident"
  | "skimpies-chain-extreme"
  | "skimpies-tattoo-circuit"
  | "desk-emerald-authority"
  | "runway-leather-stride"
  | "skimpies-hip-grin"
  | "studio-seated-confident"
  | "studio-seated-sultry"
  | "pool-circuit-smirk"
  | "studio-black-bikini-confident"
  | "studio-black-bikini-back"
  | "studio-black-bikini-side"
  | "studio-black-bikini-shoulder"
  | "skimpies-direct-back"
  | "studio-profile-confident"
  | "skimpies-chain-confident-fresh"
  | "couture-blazer-open-confident"
  | "couture-blazer-half-confident"
  | "couture-blazer-dress-confident"
  | "couture-one-button-confident"
  | "couture-bottom-peek-confident"
  | "couture-peek-better-confident"
  | "skimpies-hip-sway-wink"
  | "studio-athletic-lean-confident"
  | "studio-dance-wide-confident"
  | "studio-floor-seat-shoulder"
  | "studio-leggings-side-confident"
  | "studio-lunge-zebra-shoulder"
  | "studio-lunge-arch-confident"
  | "studio-kneeling-neon-shoulder"
  | "studio-deep-squat-confident"
  | "studio-squat-behind-shoulder"
  | "studio-squat-knees-confident"
  | "pool-red-kneel-confident"
  | "studio-cargo-lunge-authority"
  | "studio-cargo-lunge-chatgpt"
  | "studio-cargo-standing-chatgpt"
  | "studio-cargo-standing-authority"
  | "studio-dance-knee-pads-warm"
  | "pool-squat-striped-confident"
  | "studio-stage-fishnet-sultry"
  | "studio-squat-beige-confident"
  | "pool-kneeling-confident"
  | "pool-kneeling-low-sultry"
  | "pool-seated-twist-confident"
  | "pool-seated-twist-warm"
  | "studio-lotus-petal-regal"
  | "studio-extreme-lunge-sculptural"
  | "couture-van-herpen-reef-regal"
  | "studio-cargo-contrapposto-authority"
  | "studio-cargo-contrapposto-chatgpt"
  | "club-mono-jeweled-confident"
  | "carpet-cosplay-orange-warm"
  | "carpet-starfire-camera-warm"
  | "carpet-birthday-warm"
  | "studio-rope-harness-authority"
  | "studio-neon-rope-authority"
  | "studio-aerial-silk-authority"
  | "studio-neon-rope-shoulder"
  | "studio-shard-purple-authority"
  | "studio-shard-micro-authority"
  | "studio-shard-hasselblad-authority"
  | "studio-shard-latex-authority"
  | "studio-shard-latex-deep-u-authority"
  | "runway-two-tone-authority"
  | "runway-two-tone-nougen-authority"
  | "studio-two-tone-swim-authority"
  | "runway-two-tone-premium-authority"
  | "studio-shard-lace-authority"
  | "penthouse-shard-lace-authority"
  | "penthouse-move-in-warm"
  | "penthouse-shard-gown-authority"
  | "penthouse-uniform-authority"
  | "studio-uniform-authority"
  | "studio-cobalt-mimic-confident"
  | "studio-cobalt-nougen-premium-confident"
  | "studio-cobalt-swim-confident"
  | "skimpies-morph-confident"
  | "veilverse-mars-confident"
  | "runway-marabou-mimic-authority"
  | "runway-marabou-nougen-premium-authority"
  | "runway-marabou-swim-authority"
  | "studio-velvet-mimic-regal"
  | "studio-velvet-nougen-premium-regal"
  | "studio-velvet-swim-regal"
  | "penthouse-lace-authority"
  | "penthouse-lace-full-authority"
  | "carpet-plaid-mimic-confident"
  | "carpet-plaid-nougen-premium-confident"
  | "carpet-plaid-swim-confident"
  | "desk-nou-gen-news-warm"
  | "runway-leather-mimic-smirk"
  | "runway-leather-nougen-premium-smirk"
  | "runway-leather-swim-smirk"
  | "studio-dropwaist-mimic-wink"
  | "studio-dropwaist-nougen-premium-wink"
  | "studio-dropwaist-swim-wink"
  | "studio-power-mimic-authority"
  | "studio-power-nougen-premium-authority"
  | "studio-power-swim-authority"
  | "carpet-leopard-mimic-smirk"
  | "carpet-leopard-nougen-premium-smirk"
  | "carpet-leopard-swim-smirk"
  | "carpet-gothic-mimic-warm"
  | "carpet-gothic-nougen-premium-warm"
  | "carpet-gothic-swim-warm"
  | "carpet-asymmetry-mimic-regal"
  | "carpet-asymmetry-nougen-premium-regal"
  | "carpet-asymmetry-swim-regal"
  | "carpet-shearling-mimic-sultry"
  | "carpet-shearling-nougen-premium-sultry"
  | "carpet-shearling-swim-sultry"
  | "couture-peplum-mimic-authority"
  | "couture-peplum-nougen-premium-authority"
  | "couture-peplum-swim-authority"
  | "runway-fringe-mimic-sultry"
  | "runway-fringe-nougen-premium-sultry"
  | "runway-fringe-swim-sultry"
  | "sequin-mimic-authority"
  | "sequin-nougenai-premium-authority"
  | "sequin-swim-authority"
  | "scarlet-mimic-authority"
  | "scarlet-nougenai-premium-authority"
  | "scarlet-two-piece-authority"
  | "carpet-polka-mimic-confident"
  | "carpet-polka-nougenai-premium-confident"
  | "carpet-polka-two-piece-confident"
  | "desk-purple-authority"
  | "desk-emerald-warm"
  | "desk-scarlet-confident"
  | "desk-velvet-regal"
  | "desk-scarlet-sultry"
  | "couture-corsetry-mimic-regal"
  | "couture-corsetry-nougenai-premium-regal"
  | "couture-corsetry-two-piece-regal"
  | "studio-artdeco-mimic-authority"
  | "studio-artdeco-nougenai-premium-authority"
  | "studio-artdeco-two-piece-authority"
  | "carpet-cape-mimic-regal"
  | "carpet-cape-nougenai-premium-regal"
  | "carpet-cape-two-piece-regal"
  | "studio-argyle-mimic-confident"
  | "studio-argyle-nougenai-premium-confident"
  | "studio-argyle-two-piece-confident"
  | "rosette-mimic"
  | "rosette-nougenai-premium"
  | "rosette-two-piece"
  | "chainmail-mimic"
  | "chainmail-nougenai-premium"
  | "chainmail-two-piece"
  | "studio-feather-mimic-authority"
  | "studio-feather-nougen-premium-regal"
  | "studio-feather-swim-warm"
  | "penthouse-feather-lingerie-sultry"
  | "studio-tweed-mimic-authority"
  | "studio-tweed-nougenai-premium-authority"
  | "studio-tweed-two-piece-confident"
  | "bow-balloon-mimic"
  | "bow-balloon-nougenai-premium"
  | "bow-balloon-two-piece"
  | "bow-balloon-lingerie"
  | "studio-goldchain-mimic-confident"
  | "studio-goldchain-nougenai-premium-confident"
  | "studio-goldchain-two-piece-confident"
  | "studio-goldchain-lingerie-confident"
  | "tokyo-operagloves-mimic"
  | "london-operagloves-nougenai-premium"
  | "lantana-operagloves-lingerie"
  | "washington-giantscarf-mimic"
  | "london-giantscarf-nougenai-premium"
  | "tokyo-giantscarf-two-piece"
  | "lantana-opera-coat-premium"
  | "london-opera-wrap-two-piece"
  | "black-lace-camisole-denim"
  | "garden-doors-roses"
  | "garden-doors-two-piece"
  | "garden-doors-swim-two-piece"
  | "garden-doors-back-two-piece"
  | "white-lace-stone-wall"
  | "nyc-cropped-jacket-mimic"
  | "miami-cropped-jacket-nougenai-premium"
  | "tokyo-cropped-jacket-two-piece"
  | "london-cropped-jacket-lingerie"
  | "yoruichi-shihoin-cosplay"
  | "michiko-malandro-cosplay"
  | "canary-cosplay"
  | "villetta-nu-cosplay"
  | "karui-cosplay"
  | "mint-pistachio-silk-miami"
  | "emerald-leavers-lace-paris"
  | "midnight-sheer-panel-nyc"
  | "burgundy-soft-corset-penthouse"
  | "crimson-black-mixed-dubai"
  | "nyc-funnel-neck-mimic"
  | "miami-funnel-neck-nougenai-premium"
  | "tokyo-funnel-neck-two-piece"
  | "paris-funnel-neck-lingerie"
  | "dc-balloon-trousers-mimic"
  | "palm-beach-balloon-trousers-nougenai-premium"
  | "tokyo-balloon-trousers-two-piece"
  | "paris-balloon-trousers-lingerie"
  | "paris-two-tone-mimic"
  | "nyc-two-tone-nougenai-premium"
  | "tokyo-two-tone-two-piece"
  | "paris-faux-fur-mimic"
  | "washington-dc-faux-fur-nougenai-premium"
  | "miami-beach-faux-fur-two-piece"
  | "tokyo-faux-fur-lingerie"
  | "nyc-spotlight-skirt-mimic"
  | "london-spotlight-skirt-nougenai-premium"
  | "lake-worth-pier-spotlight-skirt-two-piece"
  | "tokyo-spotlight-skirt-lingerie"
  | "tokyo-plaid-mimic"
  | "london-plaid-nougenai-premium"
  | "washington-dc-plaid-two-piece"
  | "lantana-plaid-lingerie"
  | "tokyo-cableknit-mimic"
  | "nyc-cableknit-nougenai-premium"
  | "london-cableknit-lingerie"
  | "nyc-thighhigh-boots-mimic"
  | "miami-thighhigh-boots-nougenai-premium"
  | "tokyo-thighhigh-boots-two-piece"
  | "beachfront-tuxedo-mimic"
  | "hotel-tuxedo-nougenai-premium"
  | "plaza-tuxedo-two-piece"
  | "paris-tuxedo-lingerie"
  | "beachfront-velvet-mimic"
  | "london-velvet-nougenai-premium"
  | "tokyo-velvet-two-piece"
  | "nyc-velvet-lingerie"
  | "velvet-rerender-mimic-draped-sculpted"
  | "velvet-rerender-nougenai-premium"
  | "velvet-rerender-swim-two-piece"
  | "velvet-rerender-lace-satin-velvet"
  | "washington-dc-croptop-mimic"
  | "tokyo-croptop-nougenai-premium"
  | "paris-croptop-two-piece"
  | "palm-beach-croptop-lingerie"
  | "brocade-jacquard-mimic"
  | "brocade-jacquard-nougenai-premium"
  | "brocade-jacquard-swim-two-piece"
  | "brocade-jacquard-lingerie"
  | "satin-taffeta-mimic"
  | "satin-taffeta-nougenai-premium"
  | "satin-taffeta-swim-two-piece"
  | "satin-taffeta-lingerie"
  | "xxl-coat-mimic-lantana"
  | "xxl-coat-premium-paris"
  | "xxl-coat-swim-nyc"
  | "xxl-coat-lingerie-tokyo"
  | "electric-blue-premium-london"
  | "electric-blue-swim-washington-dc"
  | "droppedwaist-2026-12-10-2000-kaedra-mimic"
  | "droppedwaist-2026-12-10-2000-kaedra-premium"
  | "droppedwaist-2026-12-10-2000-kaedra-swim"
  | "droppedwaist-2026-12-10-2000-kaedra-lingerie"
  | "sheerlayering-2026-12-10-2100-kaedra-premium-v2"
  | "highslit-2026-12-10-2200-kaedra-mimic"
  | "highslit-2026-12-10-2200-kaedra-premium-v2"
  | "highslit-2026-12-10-2200-kaedra-swim-v2"
  | "highslit-2026-12-10-2200-kaedra-lingerie"
  | "trainsbustles-2026-12-10-2300-kaedra-mimic-v2"
  | "trainsbustles-2026-12-10-2300-kaedra-premium-v2"
  | "trainsbustles-2026-12-10-2300-kaedra-swim-v2"
  | "trainsbustles-2026-12-10-2300-kaedra-lingerie"
  | "tailoredleather-2026-12-11-0000-kaedra-mimic"
  | "tailoredleather-2026-12-11-0000-kaedra-premium"
  | "tailoredleather-2026-12-11-0000-kaedra-swim"
  | "tailoredleather-2026-12-11-0000-kaedra-lingerie-v2"
  | "fringe-2026-12-11-0100-kaedra-mimic-v2"
  | "fringe-2026-12-11-0100-kaedra-premium-v2"
  | "fringe-2026-12-11-0100-kaedra-swim"
  | "fringe-2026-12-11-0100-kaedra-lingerie"
  | "shearling-mimic-nyc"
  | "shearling-premium-dubai"
  | "shearling-swim-paris"
  | "shearling-lingerie-palmbeach"
  | "marabou-mimic-dubai"
  | "marabou-premium-nyc"
  | "marabou-swim-miami"
  | "stripedknits-mimic-london"
  | "stripedknits-premium-dubai"
  | "stripedknits-swim-nyc"
  | "skirtsuit-mimic-paris"
  | "skirtsuit-premium-dc"
  | "skirtsuit-swim-dubai"
  | "cargoutility-mimic-dc"
  | "cargoutility-premium-tokyo"
  | "cargoutility-lingerie-miami"
  | "intelligentlayering-mimic-dc"
  | "intelligentlayering-premium-tokyo"
  | "intelligentlayering-swim-paris"
  | "bowslace-mimic-paris"
  | "bowslace-premium-palmbeach"
  | "bowslace-swim-dubai"
  | "bowslace-lingerie-nyc"
  | "leopardprint-mimic-dc"
  | "leopardprint-premium-palmbeach"
  | "leopardprint-swim-tokyo"
  | "twotone-mimic-dc"
  | "twotone-premium-lantana"
  | "twotone-swim-dubai"
  | "twotone-lingerie-paris"
  | "fauxfur-premium-london"
  | "fauxfur-swim-nyc"
  | "fauxfur-lingerie-tokyo"
  | "thighhigh-mimic-lakeworth"
  | "thighhigh-premium-dubai"
  | "thighhigh-swim-london"
  | "thighhigh-lingerie-dc"
  | "operagloves-mimic-palmbeach"
  | "operagloves-premium-paris"
  | "doubledenim-premium-nyc"
  | "doubledenim-swim-miami"
  | "purplehues-mimic-dubai"
  | "purplehues-premium-palmbeach"
  | "purplehues-swim-dc"
  | "purplehues-lingerie-paris"
  | "metallic-mimic-paris"
  | "metallic-premium-lakeworth"
  | "metallic-swim-tokyo"
  | "metallic-lingerie-dc"
  | "polkadot-mimic-lantana"
  | "polkadot-premium-london"
  | "polkadot-swim-nyc"
  | "polkadot-lingerie-tokyo"
  | "drapedjersey-mimic-penthouse"
  | "drapedjersey-premium-penthouse"
  | "drapedjersey-swim-penthouse"
  | "drapedjersey-lingerie-penthouse"
  | "scalessequins-mimic"
  | "scalessequins-premium"
  | "antiromancevinyl-premium-dc"
  | "unexpectedpeplum-mimic"
  | "unexpectedpeplum-premium"
  | "baroquebeading-mimic"
  | "baroquebeading-premium"
  | "skinnyscarves-mimic-tokyo"
  | "skinnyscarves-premium-nyc"
  | "alohaattire-mimic-paris"
  | "alohaattire-premium-tokyo"
  | "shortcutsplaysuit-mimic"
  | "shortcutsplaysuit-premium"
  | "coatedcoord-mimic"
  | "coatedcoord-premium"
  | "modernromanticism-mimic"
  | "modernromanticism-premium"
  | "eveningjacket-mimic"
  | "eveningjacket-premium"
  | "eveningjacket-swim"
  | "eveningjacket-lingerie"
  | "pinstripes-mimic"
  | "pinstripes-premium"
  | "pinstripes-swim"
  | "pinstripes-lingerie"
  | "mirror-parity-cosplay-v2"
  | "snazzyjeans-mimic"
  | "snazzyjeans-premium"
  | "snazzyjeans-swim"
  | "snazzyjeans-lingerie"
  | "gingham-mimic"
  | "gingham-premium"
  | "gingham-swim"
  | "gingham-lingerie"
  | "softservepastels-mimic"
  | "softservepastels-premium"
  | "softservepastels-swim"
  | "softservepastels-lingerie"
  | "fancyfootwork-mimic"
  | "fancyfootwork-premium"
  | "fancyfootwork-swim"
  | "fancyfootwork-lingerie"
  | "practicalmatters-mimic"
  | "practicalmatters-premium"
  | "practicalmatters-swim"
  | "regency-mimic"
  | "regency-premium"
  | "regency-swim"
  | "regency-lingerie"
  | "dalmatian-mimic"
  | "dalmatian-premium"
  | "dalmatian-swim"
  | "dalmatian-lingerie"
  | "ocean-mimic"
  | "ocean-premium"
  | "ocean-swim"
  | "ocean-lingerie"
  | "asymmodular-mimic-nyc"
  | "asymmodular-premium-dubai"
  | "asymmodular-swim-paris"
  | "asymmodular-lingerie-palmbeach"
  | "lacecrochet-mimic-dc"
  | "lacecrochet-premium-london"
  | "lacecrochet-swim-tokyo"
  | "polkadots-mimic-london"
  | "polkadots-premium-tokyo"
  | "polkadots-swim-dc"
  | "polkadots-lingerie-lakeworth"
  | "statementskirt-mimic-tokyo"
  | "statementskirt-premium-miami"
  | "statementskirt-swim-dc"
  | "statementskirt-lingerie-london"
  | "royalberry-mimic-tokyo"
  | "royalberry-premium-palmbeach"
  | "royalberry-swim-london"
  | "royalberry-lingerie-dc"
  | "tailoredjacket-mimic-tokyo"
  | "tailoredjacket-premium-nyc"
  | "tailoredjacket-swim-miami"
  | "tailoredjacket-lingerie-london"
  | "fringebenefits-mimic-tokyo"
  | "fringebenefits-premium-lantana"
  | "fringebenefits-swim-dc"
  | "fringebenefits-lingerie-paris"
  | "balloonsilhouette-mimic-dubai"
  | "balloonsilhouette-premium-nyc"
  | "balloonsilhouette-swim-london"
  | "waistchain-mimic-london"
  | "waistchain-premium-miami"
  | "waistchain-swim-tokyo"
  | "waistchain-lingerie-dc"
  | "newcapri-mimic-glassfacade"
  | "newcapri-premium-arcade"
  | "newcapri-swim-stonesteps"
  | "newcapri-lingerie-boardwalk"
  | "goingforgold-mimic-lantana"
  | "goingforgold-premium-paris"
  | "goingforgold-swim-nyc"
  | "goingforgold-lingerie-tokyo"
  | "plastics-mimic-paris"
  | "plastics-premium-tokyo"
  | "plastics-swim-lakeworth"
  | "aloha-mimic-lantana"
  | "aloha-premium-paris"
  | "aloha-swim-dc"
  | "aloha-lingerie-tokyo"
  | "tuxedo-mimic-lantana"
  | "tuxedo-premium-dubai"
  | "tuxedo-swim-london"
  | "tuxedo-lingerie-nyc"
  | "trimmings-mimic-marina"
  | "trimmings-premium-dubai"
  | "trimmings-swim-marina"
  | "trimmings-lingerie-nyc"
  | "youthquake-mimic-arcade"
  | "youthquake-premium-boardwalk"
  | "youthquake-swim-pier"
  | "clash-mimic-tokyo"
  | "clash-premium-lantana"
  | "clash-swim-nyc"
  | "clash-lingerie-london"
  | "waftcore-mimic-penthouse"
  | "waftcore-premium-penthouse"
  | "waftcore-swim-penthouse"
  | "waftcore-lingerie-penthouse"
  | "statementskirt-mimic-penthouse"
  | "statementskirt-premium-penthouse"
  | "statementskirt-swim-penthouse"
  | "statementskirt-lingerie-penthouse"
  | "boldbrights-premium-penthouse"
  | "boldbrights-swim-penthouse"
  | "boldbrights-lingerie-penthouse"
  | "plaid-mimic-penthouse"
  | "plaid-premium-penthouse"
  | "plaid-swim-penthouse"
  | "plaid-lingerie-penthouse"
  | "crochet-mimic-palmbeach"
  | "crochet-premium-dubai"
  | "crochet-swim-paris"
  | "crochet-lingerie-dc"
  | "aquatic-mimic-london"
  | "aquatic-premium-nyc"
  | "aquatic-swim-miami"
  | "aquatic-lingerie-dubai"
  | "ornate-mimic-dubai"
  | "ornate-premium-miami"
  | "ornate-swim-london"
  | "ornate-lingerie-nyc"
  | "equestrian-mimic-miami"
  | "equestrian-premium-nyc"
  | "equestrian-swim-dubai"
  | "equestrian-lingerie-london"
  | "peplum-mimic-dc"
  | "peplum-premium-palmbeach"
  | "peplum-swim-tokyo"
  | "peplum-lingerie-london"
  | "wrapcoats-mimic-nyc"
  | "wrapcoats-premium-tokyo"
  | "wrapcoats-swim-lantana"
  | "executive-circuitry-chatgpt"

  | "purple-office-v3-penthouse"
  | "purple-office-v3-paris-boardroom"
  | "purple-office-v3-tokyo-neon"
  | "purple-office-v3-redcarpet-entrance"
  | "executive-penthouse-night"
  | "executive-paris-golden-hour"
  | "executive-tokyo-neon"
  | "executive-redcarpet-staircase"
  | "executive-purple-london-rooftop"
  | "executive-purple-gallery"
  | "purple-office-nougenai";

interface Look {
  id: BaseId;
  name: string;
  img: string;
  alt: string;
  pieces: string[];
  fit?: "contain" | "contain-dark";
  /** Railed with a known flaw: try-on only, never a remix seed. */
  flaw?: string;
}

/** Latest first: new looks rail at the head of this list, oldest at the bottom. */
const LOOKS: Look[] = [
  {
    id: "scalessequins-mimic",
    name: "Scales Sequins Mimic",
    img: lookScalesSequinsMimic,
    alt: "Kaedra outside a hotel entrance at night with stone columns, warm ceiling lights, a revolving door, a black SUV, wet pavement and street lights behind, silver scale sequin mini dress with thin straps, a pointed deep V neckline, black and purple sequin side panels, gold ring and chain trim at the center and under the bust, a gold chain belt with a purple shard pendant, canonical thigh tattoo visible below the hem, purple shard earrings, gold N pendant, arms crossed low at her waist, legs together",
    pieces: [
      "Silver scale sequin mini dress with thin straps",
      "Pointed deep V neckline",
      "Black and purple sequin side panels",
      "Gold ring and chain trim at the center and under the bust",
      "Gold chain belt with purple shard pendant",
      "Canonical thigh tattoo visible below the hem",
      "Purple shard earrings",
      "Gold N pendant",
      "Hotel entrance at night, stone columns, warm ceiling lights, revolving door, black SUV, wet pavement and street lights behind",
      "Scales sequins SS27 trend, hourly fashion 2026-12-17 18:00 EST, mimic, gate detection_failed, no score",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "scalessequins-premium",
    name: "Scales Sequins Premium",
    img: lookScalesSequinsPremium,
    alt: "Kaedra on a Paris rooftop terrace at night with the lit Eiffel Tower, city rooftops, lanterns, planters, a railing and glass panels behind, purple scale sequin mini dress with thin straps and gold buckles, a pointed deep V neckline, a green circuitry stripe down the center, gold piping along the seams, large gold faceted drop earrings, gold N pendant, gold ankle-strap stiletto sandals, one hand at her strap and the other behind her back, legs crossed",
    pieces: [
      "Purple scale sequin mini dress with thin straps and gold buckles",
      "Pointed deep V neckline",
      "Green circuitry stripe down the center",
      "Gold piping along the seams",
      "Large gold faceted drop earrings",
      "Gold N pendant",
      "Gold ankle-strap stiletto sandals",
      "Paris rooftop terrace at night, lit Eiffel Tower, city rooftops, lanterns, planters, railing and glass panels behind",
      "Scales sequins SS27 trend, hourly fashion 2026-12-17 18:00 EST, NouGenAi premium, gate detection_failed, no score",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "antiromancevinyl-premium-dc",
    name: "Anti-Romance Vinyl Premium Washington DC",
    img: lookAntiRomanceVinylPremiumDc,
    alt: "Kaedra on a Washington DC waterfront promenade in daylight with the Washington Monument, river, tour boat, black railing, lampposts, bare trees and brick and glass buildings behind, high gloss purple vinyl cropped jacket with gold zips worn open over a fitted purple vinyl dress with a rounded deep U neckline, diagonal green circuitry stripe and high front slit on the knee skirt, purple shard earrings, gold N pendant, gold bracelet, purple and gold ankle-strap stiletto sandals, one hand at her collar and the other low at her hip, legs crossed in a step",
    pieces: [
      "High gloss purple vinyl cropped jacket with gold zips, worn open",
      "Fitted purple vinyl dress",
      "Rounded deep U neckline",
      "Diagonal green circuitry stripe on the skirt",
      "High front slit on the knee skirt",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Purple and gold ankle-strap stiletto sandals",
      "Washington DC waterfront promenade in daylight, Washington Monument, river, tour boat, black railing, lampposts, bare trees and brick and glass buildings behind",
      "Anti-romance vinyl SS27 trend, hourly fashion 2026-12-17 12:00 EST, NouGenAi premium Washington DC 12:03 day, gate review 50.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: weak face match; gate review 50.5",
    ],
    flaw: "weak face match; gate review 50.5",
  },
  {
    id: "unexpectedpeplum-mimic",
    name: "Unexpected Peplum Mimic",
    img: lookUnexpectedPeplumMimic,
    alt: "Kaedra on a waterfront promenade at night with glowing lampposts, a black railing, wet pavement and a lit city skyline behind, ivory sculptural peplum blouse with thin straps, a rounded deep U neckline and an asymmetric flared peplum hem, black belt with a gold buckle, black knee pencil skirt, canonical thigh tattoo visible below the skirt hem, purple shard earrings, gold N pendant, black pointed stiletto pumps, one hand raised and the other on her hip, legs crossed",
    pieces: [
      "Ivory sculptural peplum blouse with thin straps",
      "Rounded deep U neckline",
      "Asymmetric flared peplum hem",
      "Black belt with gold buckle",
      "Black knee pencil skirt",
      "Canonical thigh tattoo visible below the skirt hem",
      "Purple shard earrings",
      "Gold N pendant",
      "Black pointed stiletto pumps",
      "Waterfront promenade at night, glowing lampposts, black railing, wet pavement and lit city skyline behind",
      "Unexpected peplum SS27 trend, hourly fashion 2026-12-17 06:00 EST, mimic, gate detection_failed, no score",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "unexpectedpeplum-premium",
    name: "Unexpected Peplum Premium",
    img: lookUnexpectedPeplumPremium,
    alt: "Kaedra on waterfront stone steps at dusk with a pier, pavilion lights, dark water and green rim light behind, purple silk peplum top with thin straps, a rounded deep U neckline and sculptural pointed peplum panels trimmed with green circuitry and gold piping, obsidian black knee skirt with a high side slit and a green circuitry stripe along the slit, canonical thigh tattoo visible through the slit, gold leaf earrings, gold N pendant, gold bracelet, black and gold ankle-strap stiletto sandals, one hand in her hair and the other low at her waist, legs crossed",
    pieces: [
      "Purple silk peplum top with thin straps",
      "Rounded deep U neckline",
      "Sculptural pointed peplum panels with green circuitry trim and gold piping",
      "Obsidian black knee skirt with high side slit",
      "Green circuitry stripe along the skirt slit",
      "Canonical thigh tattoo visible through the slit",
      "Gold leaf earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Black and gold ankle-strap stiletto sandals",
      "Waterfront stone steps at dusk, pier, pavilion lights, dark water and green rim light behind",
      "Unexpected peplum SS27 trend, hourly fashion 2026-12-17 06:00 EST, NouGenAi premium, gate accept 89.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gold earrings instead of purple shard; gate accept 89.2",
    ],
    flaw: "hips fuller than canon 42; gold earrings instead of purple shard; gate accept 89.2",
  },
  {
    id: "baroquebeading-mimic",
    name: "Baroque Beading Mimic",
    img: lookBaroqueBeadingMimic,
    alt: "Kaedra in a glass atrium at night with rain streaked panes, warm sconce light, palm plants, wet black marble floor and green rim light behind, sunshine yellow fully beaded fitted crop top with ornate baroque swirls, navy bead accents and a rounded deep U neckline, cobalt blue beaded skirt above the knee with yellow and gold baroque floral beadwork and a high side slit showing her canonical thigh tattoo, gold belt with ornate buckle, purple shard earrings, gold N pendant, gold bracelet, gold ankle-strap stiletto sandals, hands clasped in front, legs crossed",
    pieces: [
      "Sunshine yellow fully beaded fitted crop top",
      "Ornate baroque swirl beadwork with navy bead accents",
      "Rounded deep U neckline",
      "Cobalt blue beaded skirt above the knee",
      "Yellow and gold baroque floral beadwork on the skirt",
      "High side slit, canonical thigh tattoo visible",
      "Gold belt with ornate buckle",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap stiletto sandals",
      "Glass atrium at night, rain streaked panes, warm sconce light, palm plants, wet black marble floor and green rim light behind",
      "Baroque beading SS27 trend, hourly fashion 2026-12-17 00:00 EST, mimic, gate detection_failed, no score",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; skirt cobalt above knee not matching yellow knee skirt; gate detection_failed, no score",
    ],
    flaw: "hips fuller than canon 42; skirt cobalt above knee not matching yellow knee skirt; gate detection_failed, no score",
  },
  {
    id: "baroquebeading-premium",
    name: "Baroque Beading Premium",
    img: lookBaroqueBeadingPremium,
    alt: "Kaedra under a covered terrace edge in Tokyo drizzle with rain beyond, wet pavement, green neon light, potted plants, a purple umbrella and city buildings behind, shard purple silk fitted top with violet, emerald and gold baroque beadwork, thin beaded straps and a pointed deep V neckline with a gold ring at the center, obsidian black beaded knee skirt with an emerald circuit bead stripe and gold trim, purple and gold belt with a hexagonal buckle and dangling shard charms, purple shard earrings, gold N pendant, gold bracelet, purple and gold strappy stiletto sandals, one hand in her hair and the other at her side, legs crossed",
    pieces: [
      "Shard purple silk fitted top",
      "Violet, emerald and gold baroque beadwork",
      "Thin beaded straps",
      "Pointed deep V neckline with gold ring at the center",
      "Obsidian black beaded knee skirt",
      "Emerald circuit bead stripe and gold trim on the skirt",
      "Purple and gold belt with hexagonal buckle and dangling shard charms",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Purple and gold strappy stiletto sandals",
      "Covered terrace edge in Tokyo drizzle, rain beyond, wet pavement, green neon light, potted plants, purple umbrella and city buildings behind",
      "Baroque beading SS27 trend, hourly fashion 2026-12-17 00:00 EST, NouGenAi premium, gate detection_failed, no score, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "skinnyscarves-mimic-tokyo",
    name: "Skinny Scarves Mimic Tokyo",
    img: lookSkinnyScarvesMimicTokyo,
    alt: "Kaedra on a wet Tokyo waterfront promenade in daylight with a glass building, marina boats and city skyline behind, red ribbed sleeveless top with a rounded deep U neckline, bright yellow skinny scarf wrapped at her neck with long tails down her front, cobalt blue wide leg cropped trousers with a high side slit showing her canonical thigh tattoo, blue belt with gold buckle and gold ring charm, purple shard earrings, gold N pendant, nude ankle-strap stiletto sandals, one hand behind her head and the other at her chest",
    pieces: [
      "Red ribbed sleeveless top",
      "Rounded deep U neckline",
      "Bright yellow skinny scarf wrapped at the neck, long tails down the front",
      "Cobalt blue wide leg cropped trousers with a high side slit",
      "Canonical thigh tattoo visible",
      "Blue belt with gold buckle and gold ring charm",
      "Purple shard earrings",
      "Gold N pendant",
      "Nude ankle-strap stiletto sandals",
      "Tokyo waterfront promenade in daylight, glass building, marina boats, wet pavement and city skyline behind",
      "Skinny scarves SS27 trend, hourly fashion 2026-12-16 18:00 EST, mimic Tokyo day, gate accept 71.4",
      "Trend source: Fashionista, Spring 2027 trends, published 2026-10-09, skinny scarves, New York",
      "Module Skinny Scarves Lane Pose Smile",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 71.4",
    ],
    flaw: "hips fuller than canon 42; gate accept 71.4",
  },
  {
    id: "skinnyscarves-premium-nyc",
    name: "Skinny Scarves Premium New York City",
    img: lookSkinnyScarvesPremiumNyc,
    alt: "Kaedra on a New York City waterfront promenade at night with lampposts, glass buildings, skyline lights and green rim light behind, shard purple satin corset top with thin straps, gold trim and a pointed deep V neckline, emerald green skinny scarf with circuitry pattern and gold rectangular buckle ends wrapped at her neck, black satin wide leg cropped trousers with a green circuitry side stripe, clear silver drop earrings, gold N pendant, gold bracelet, black and gold ankle-strap stiletto sandals, one hand resting on her thigh and the other at her side, legs apart",
    pieces: [
      "Shard purple satin corset top with thin straps and gold trim",
      "Pointed deep V neckline",
      "Emerald green skinny scarf with circuitry pattern and gold rectangular buckle ends, wrapped at the neck",
      "Black satin wide leg cropped trousers",
      "Green circuitry side stripe",
      "Clear silver drop earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Black and gold ankle-strap stiletto sandals",
      "New York City waterfront promenade at night, lampposts, glass buildings, skyline lights and green rim light behind",
      "Skinny scarves SS27 trend, hourly fashion 2026-12-16 18:00 EST, NouGenAi premium New York City night, gate review 59.4",
      "Trend source: Fashionista, Spring 2027 trends, published 2026-10-09, skinny scarves, New York",
      "Module Skinny Scarves Lane Pose Smile",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; clear or silver earrings instead of purple shard; gate review 59.4",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; clear or silver earrings instead of purple shard; gate review 59.4",
  },
  {
    id: "alohaattire-mimic-paris",
    name: "Aloha Attire Mimic Paris",
    img: lookAlohaAttireMimicParis,
    alt: "Kaedra beside a Paris glass frontage at night with Haussmann buildings, street lamps, palm plants, wet pavement and green neon behind, teal aloha hibiscus shirt worn open over a teal satin panel with a pointed deep V neckline, matching teal hibiscus tailored shorts with gold buttons, purple shard earrings, gold N pendant, gold bracelet, gold ankle-strap stiletto sandals, one hand in her hair with her elbow out and the other arm at her side, one knee bent",
    pieces: [
      "Teal aloha hibiscus shirt worn open",
      "Teal satin panel",
      "Pointed deep V neckline",
      "Matching teal hibiscus tailored shorts",
      "Gold buttons",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap stiletto sandals",
      "Paris glass frontage at night, Haussmann buildings, street lamps, palm plants, wet pavement and green neon behind",
      "Aloha Attire SS27 trend, the new Hawaiian shirt, hourly fashion 2026-12-16 12:00 EST, mimic Paris, gate detection_failed, no score",
      "Trend source: W Magazine, The 12 Biggest Fashion Trends From the Spring 2027 Runways, published 2026-10-29, https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos, naming Loro Piana, Miu Miu, Loewe",
      "Module Aloha Attire Lane Pose Smile",
      "Paris 18:01 night silhouette, pose generated-mimic-2c614ba569ec9a97, arms raised_wave/elbow_out, legs bent_knee, monochromatic dominant #0e7c86",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "alohaattire-premium-tokyo",
    name: "Aloha Attire Premium Tokyo",
    img: lookAlohaAttirePremiumTokyo,
    alt: "Kaedra seated on wide stone steps in Tokyo at night with palm plants, warm uplighting and green neon rim light behind, shard purple silk aloha shirt with emerald circuit palm embroidery, gold trim, gold buttons and a pointed deep V neckline, matching purple tailored shorts with gold hardware, canonical thigh tattoo visible, gold hoop earrings, gold N pendant, gold bracelet, gold ankle-strap stiletto sandals, one hand behind her head and the other across her body resting on her leg, legs crossed",
    pieces: [
      "Shard purple silk aloha shirt",
      "Emerald circuit palm embroidery",
      "Gold trim and gold buttons",
      "Pointed deep V neckline",
      "Matching purple tailored shorts with gold hardware",
      "Canonical thigh tattoo visible",
      "Gold hoop earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap stiletto sandals",
      "Tokyo stone steps at night, palm plants, warm uplighting and green neon rim light behind",
      "Aloha Attire SS27 trend, the new Hawaiian shirt, hourly fashion 2026-12-16 12:00 EST, NouGenAi premium Tokyo, gate detection_failed, no score, shelf pass",
      "Trend source: W Magazine, The 12 Biggest Fashion Trends From the Spring 2027 Runways, published 2026-10-29, https://www.wmagazine.com/fashion/spring-2027-runway-trends-photos, naming Loro Piana, Miu Miu, Loewe",
      "Module Aloha Attire Lane Pose Smile",
      "Tokyo 02:01 night backlit_rim, pose generated-premium-8b15ae22ab1e0ff5, arms hand_behind_head/across_body, legs crossed, analogous dominant #6346a4",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, canonical tattoos preserved as in her reference, no skin lightening, slimming or hip locking, no billboard lettering",
      "Railed with flaw: gold hoops instead of purple shard earrings; pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "gold hoops instead of purple shard earrings; pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "shortcutsplaysuit-mimic",
    name: "Short Cuts Playsuit Mimic",
    img: lookShortCutsPlaysuitMimic,
    alt: "Kaedra at a hotel entrance at night with glass doors, warm interior light, green neon trim, potted plants, wet stone pavement and a black car behind, crisp white shirting playsuit with rolled short sleeves, chest patch pockets, a pointed deep V neckline, drawstring waist, gold buttons, large hip patch pockets with gold buttons and tailored shorts, canonical thigh tattoo visible, purple shard earrings, gold N pendant, gold bracelet, gold ankle-strap stiletto sandals, one hand in her hair and the other resting on her thigh, legs apart",
    pieces: [
      "Crisp white shirting playsuit",
      "Rolled short sleeves",
      "Chest patch pockets",
      "Pointed deep V neckline",
      "Drawstring waist",
      "Gold buttons",
      "Large hip patch pockets with gold buttons",
      "Tailored shorts",
      "Canonical thigh tattoo visible",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap stiletto sandals",
      "Hotel entrance at night, glass doors, warm interior light, green neon trim, potted plants, wet stone pavement and a black car behind",
      "Short cuts playsuit SS27 trend, hourly fashion 2026-12-16 06:00 EST, mimic, gate detection_failed, no score",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "shortcutsplaysuit-premium",
    name: "Short Cuts Playsuit Premium",
    img: lookShortCutsPlaysuitPremium,
    alt: "Kaedra under a hotel porte-cochere at dusk with stone columns, glowing lanterns, glass doors, wet stone pavement, tropical plants and a black car behind, shard purple tailored playsuit with green circuitry embroidery, gold trim, short sleeves, a rounded deep U neckline, belted waist with a gold buckle, large hip patch pockets with gold buttons and tailored shorts, canonical thigh tattoo visible, gold leaf earrings, gold N pendant, gold bracelet, gold ankle-strap stiletto sandals, one hand in her pocket and the other at her side, legs apart",
    pieces: [
      "Shard purple tailored playsuit",
      "Green circuitry embroidery",
      "Gold trim and gold hardware",
      "Short sleeves",
      "Rounded deep U neckline",
      "Belted waist with gold buckle",
      "Large hip patch pockets with gold buttons",
      "Tailored shorts",
      "Canonical thigh tattoo visible",
      "Gold leaf earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap stiletto sandals",
      "Hotel porte-cochere at dusk, stone columns, glowing lanterns, glass doors, wet stone pavement, tropical plants and a black car behind",
      "Short cuts playsuit SS27 trend, hourly fashion 2026-12-16 06:00 EST, NouGenAi premium, gate detection_failed, no score, purple shard, green circuitry, gold, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: gold leaf earrings instead of shard earrings; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "gold leaf earrings instead of shard earrings; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "coatedcoord-mimic",
    name: "Coated Co-ord Mimic",
    img: lookCoatedCoordMimic,
    alt: "Kaedra on a tree lined paved boulevard in daylight with palm trees, shopfronts and a lamppost behind, cream coated blazer worn open with burgundy and navy brushstroke panels and gold buttons over a cream satin top with a rounded deep U neckline, matching cream coated knee length pencil skirt with a burgundy and navy brushstroke panel, gold waist buttons and a front slit, purple shard earrings, gold N pendant, gold bracelet, nude ankle-strap stiletto sandals with gold heels, one arm raised overhead and the other hand in her hair, legs crossed",
    pieces: [
      "Cream coated blazer worn open",
      "Burgundy and navy brushstroke panels",
      "Gold buttons",
      "Cream satin top",
      "Rounded deep U neckline",
      "Matching cream coated knee length pencil skirt",
      "Burgundy and navy brushstroke panel on the skirt",
      "Gold waist buttons",
      "Front slit",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Nude ankle-strap stiletto sandals with gold heels",
      "Tree lined paved boulevard in daylight, palm trees, shopfronts and a lamppost behind",
      "Coated co-ord SS27 trend, hourly fashion 2026-12-16 00:00 EST, mimic, gate review 40.3, rounded deep U pass, premium shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42 against 27 waist; gate review 40.3",
    ],
    flaw: "hips fuller than canon 42 against 27 waist; gate review 40.3",
  },
  {
    id: "coatedcoord-premium",
    name: "Coated Co-ord Premium",
    img: lookCoatedCoordPremium,
    alt: "Kaedra under a wet stone arcade at night in the rain with glowing shopfronts, street lamps and wet pavement reflections behind, shard purple coated cropped blazer with green circuitry brushstroke, gold piping and gold buttons and a pointed deep V lapel neckline, matching purple coated mini skirt with green circuitry brushstroke and gold hardware, canonical thigh tattoo visible, shard earrings, gold N pendant, gold ankle-strap stiletto sandals, one hand behind her head and the other resting on her thigh, legs crossed",
    pieces: [
      "Shard purple coated cropped blazer",
      "Green circuitry brushstroke",
      "Gold piping and gold buttons",
      "Pointed deep V lapel neckline",
      "Matching purple coated mini skirt",
      "Green circuitry brushstroke on the skirt",
      "Gold hardware",
      "Canonical thigh tattoo visible",
      "Shard earrings",
      "Gold N pendant",
      "Gold ankle-strap stiletto sandals",
      "Wet stone arcade at night in the rain, glowing shopfronts, street lamps and wet pavement reflections behind",
      "Coated co-ord SS27 trend, hourly fashion 2026-12-16 00:00 EST, NouGenAi premium, gate detection_failed, no score, purple shard, green circuitry, gold, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "modernromanticism-mimic",
    name: "Modern Romanticism Mimic",
    img: lookModernRomanticismMimic,
    alt: "Kaedra at a marble hotel entrance at night with glowing lanterns, stone columns, wet pavement and a black car behind, ivory floral embroidered gown with pink and silver blossoms, thin straps and a rounded scoop deep U neckline, fitted corset waist, sheer tulle overlay and train over a blush pink satin underskirt, high slit exposing her tattooed thigh, purple shard earrings, gold N pendant, gold bracelet, gold ankle-strap heels, one hand in her hair and the other resting on the skirt at her thigh",
    pieces: [
      "Ivory floral embroidered gown with pink and silver blossoms",
      "Thin straps",
      "Rounded scoop deep U neckline",
      "Fitted corset waist",
      "Sheer tulle overlay and train over a blush pink satin underskirt",
      "High slit, tattooed thigh visible",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap heels",
      "Marble hotel entrance at night, glowing lanterns, stone columns, wet pavement and a black car behind",
      "Modern romanticism SS27 trend, hourly fashion 2026-12-15 18:00 EST, mimic, gate detection_failed, no score, rounded deep U pass, premium shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42 against 27 waist; gate detection_failed, no score",
    ],
    flaw: "hips fuller than canon 42 against 27 waist; gate detection_failed, no score",
  },
  {
    id: "modernromanticism-premium",
    name: "Modern Romanticism Premium",
    img: lookModernRomanticismPremium,
    alt: "Kaedra on a wet waterfront boardwalk at night beside a metal railing with water, a marina and boats behind and green neon reflections on the pavement, purple shard-pattern gown with pink and lavender floral applique, green circuitry embroidery and gold trim, thin straps and a rounded scoop deep U neckline, fitted corset waist, high slit exposing her tattooed thigh, sheer ivory and lavender tulle skirt panels, purple shard earrings, gold N pendant, gold bracelet, gold ankle-strap heeled sandals, hands behind her, legs crossed",
    pieces: [
      "Purple shard-pattern gown",
      "Pink and lavender floral applique",
      "Green circuitry embroidery and gold trim",
      "Thin straps",
      "Rounded scoop deep U neckline",
      "Fitted corset waist",
      "High slit, tattooed thigh visible",
      "Sheer ivory and lavender tulle skirt panels",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold ankle-strap heeled sandals",
      "Wet waterfront boardwalk at night, metal railing, water, marina and boats behind, green neon reflections on the pavement",
      "Modern romanticism SS27 trend, hourly fashion 2026-12-15 18:00 EST, NouGenAi premium, gate detection_failed, no score, rounded deep U pass, purple shard, green circuitry, gold, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate detection_failed, no score",
    ],
    flaw: "hips fuller than canon 42; gate detection_failed, no score",
  },
  {
    id: "eveningjacket-mimic",
    name: "Evening Jacket Mimic",
    img: lookEveningJacketMimic,
    alt: "Kaedra on a Paris street at dusk beside a glass storefront with green neon, Haussmann buildings and wet pavement behind, black velvet evening jacket with gold brocade embroidery worn open over an ivory satin camisole with a rounded scoop deep U neckline, tailored black trousers with a large sheer slit panel in the right leg exposing her tattooed thigh, purple shard earrings, gold N pendant, black pointed pumps with gold buckles, one arm raised overhead and the other hand at her collarbone, legs apart",
    pieces: [
      "Black velvet evening jacket with gold brocade embroidery",
      "Ivory satin camisole",
      "Rounded scoop deep U neckline",
      "Tailored black trousers",
      "Large sheer slit panel in right trouser leg, tattooed thigh visible",
      "Purple shard earrings",
      "Gold N pendant",
      "Black pointed pumps with gold buckles",
      "Paris street at dusk, glass storefront with green neon, Haussmann buildings and wet pavement behind",
      "Dressy evening jacket SS27 trend, hourly fashion 2026-12-15 12:00 EST, mimic, gate review 35.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: gate review 35.7, low gate score; large sheer slit panel in right trouser leg",
    ],
    flaw: "gate review 35.7, low gate score; large sheer slit panel in right trouser leg",
  },
  {
    id: "eveningjacket-premium",
    name: "Evening Jacket Premium",
    img: lookEveningJacketPremium,
    alt: "Kaedra on wide stone steps in daylight with classical columns and stone buildings behind, shard purple velvet brocade evening jacket with emerald circuit embroidery on the lapels and cuffs, gold beadwork and gold buttons, worn open over a purple satin camisole with a rounded scoop deep U neckline, matching purple velvet brocade tailored trousers with gold hardware, purple shard earrings, gold N pendant, gold bracelet, purple pointed slingback heels with gold buckles, one hand on her hip and the other across her waist, one knee bent with her foot on a step",
    pieces: [
      "Shard purple velvet brocade evening jacket",
      "Emerald circuit embroidery on lapels and cuffs",
      "Gold beadwork and gold buttons",
      "Purple satin camisole",
      "Rounded scoop deep U neckline",
      "Matching purple velvet brocade tailored trousers with gold hardware",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Purple pointed slingback heels with gold buckles",
      "Wide stone steps in daylight, classical columns and stone buildings behind",
      "Dressy evening jacket SS27 trend, hourly fashion 2026-12-15 12:00 EST, NouGenAi premium, gate accept 99.1, shelf pass, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
    ],
  },
  {
    id: "eveningjacket-swim",
    name: "Evening Jacket Swim",
    img: lookEveningJacketSwim,
    alt: "Kaedra on a palm lined Miami sidewalk in daylight with white buildings and parked cars behind, green brocade evening jacket with floral embroidery and gold trim worn open over a black velvet swim-style two-piece set with gold beadwork trim, high-cut leg and a cupped center point neckline, purple shard earrings, gold N pendant, gold ankle-strap heeled sandals, canonical thigh tattoo visible, one hand in her hair, legs crossed",
    pieces: [
      "Green brocade evening jacket with floral embroidery and gold trim over the two-piece set",
      "Black velvet swim-style two-piece set",
      "Gold beadwork trim and gold hardware",
      "High-cut leg",
      "Cupped center point neckline",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Canonical thigh tattoo visible",
      "Palm lined Miami sidewalk in daylight, white buildings and parked cars behind",
      "Dressy evening jacket SS27 trend, hourly fashion 2026-12-15 12:00 EST, swim two-piece, gate review 58.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: green brocade jacket added over two-piece set; hips fuller than canon 42; cupped center point neckline instead of clean rounded deep U; gate review 58.0",
    ],
    flaw: "green brocade jacket added over two-piece set; hips fuller than canon 42; cupped center point neckline instead of clean rounded deep U; gate review 58.0",
  },
  {
    id: "eveningjacket-lingerie",
    name: "Evening Jacket Lingerie",
    img: lookEveningJacketLingerie,
    alt: "Kaedra on illuminated stone terrace steps at night in Dubai with the skyline and Burj Khalifa behind and a green neon rail beside her, purple velvet brocade evening jacket with gold embroidery worn open over a black satin and lace lingerie two-piece set with purple shard applique, green circuitry stitching, gold hardware and a cupped V neckline, purple shard earrings, gold N pendant, black ankle-strap heeled sandals with gold detail, canonical thigh tattoo visible, hands tucked behind her, legs crossed",
    pieces: [
      "Purple velvet brocade evening jacket with gold embroidery over the set",
      "Black satin and lace lingerie two-piece set",
      "Purple shard applique and green circuitry stitching",
      "Gold hardware",
      "Cupped V neckline",
      "Purple shard earrings",
      "Gold N pendant",
      "Black ankle-strap heeled sandals with gold detail",
      "Canonical thigh tattoo visible",
      "Illuminated stone terrace steps at night in Dubai, skyline and Burj Khalifa behind, green neon rail beside her",
      "Dressy evening jacket SS27 trend, hourly fashion 2026-12-15 12:00 EST, lingerie, gate review 55.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: purple brocade jacket added over set; hips fuller than canon 42; cupped V neckline instead of clean rounded deep U; gate review 55.5",
    ],
    flaw: "purple brocade jacket added over set; hips fuller than canon 42; cupped V neckline instead of clean rounded deep U; gate review 55.5",
  },
  {
    id: "pinstripes-mimic",
    name: "Pin Stripes Mimic",
    img: lookPinStripesMimic,
    alt: "Kaedra on a rainy city street at night with green neon, wet pavement, a crosswalk and a vending machine behind, white pinstripe collared shirt with a rounded deep U cutout with white trim and pleated flare cuffs with gold buttons, slate blue pinstripe wide leg trousers with gold hardware, gold pointed pumps, purple shard earrings, gold N pendant, hands on her thighs, legs apart with one knee bent",
    pieces: [
      "White pinstripe collared shirt",
      "Rounded deep U cutout with white trim",
      "Pleated flare cuffs with gold buttons",
      "Slate blue pinstripe wide leg trousers with gold hardware",
      "Gold pointed pumps",
      "Purple shard earrings",
      "Gold N pendant",
      "Rainy city street at night, green neon, wet pavement, crosswalk and vending machine behind",
      "Pin stripes trend, hourly fashion 2026-12-15 06:00 EST, mimic, gate review 60.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: weak face match; gate review 60.3",
    ],
    flaw: "weak face match; gate review 60.3",
  },
  {
    id: "pinstripes-premium",
    name: "Pin Stripes Premium",
    img: lookPinStripesPremium,
    alt: "Kaedra on wide Paris stone steps in daylight with Haussmann buildings and iron railings behind, purple pinstripe tailored suit with a deep V blazer, green circuitry embroidery and gold clasp hardware, matching purple pinstripe trousers, gold triangle earrings, gold N pendant, gold strappy heeled sandals, one arm raised in a wave, one knee bent",
    pieces: [
      "Purple pinstripe tailored blazer",
      "Deep V neckline",
      "Green circuitry embroidery",
      "Gold clasp hardware and gold trim",
      "Matching purple pinstripe trousers",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold strappy heeled sandals",
      "Wide Paris stone steps in daylight, Haussmann buildings and iron railings behind",
      "Pin stripes trend, hourly fashion 2026-12-15 06:00 EST, NouGenAi premium, gate accept 82.2, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gate accept 82.2",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gate accept 82.2",
  },
  {
    id: "pinstripes-swim",
    name: "Pin Stripes Swim",
    img: lookPinStripesSwim,
    alt: "Kaedra on a New York City rooftop at dusk with the skyline and the Empire State Building behind, pale blue and white pinstripe swim-style two-piece set with gold trim and pointed V cups, gold geometric earrings, gold N pendant, gold bracelet, canonical thigh tattoo visible, both arms raised into her hair, legs crossed",
    pieces: [
      "Pale blue and white pinstripe swim-style two-piece set",
      "Gold trim and gold hardware",
      "Pointed V cups",
      "Gold geometric earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Canonical thigh tattoo visible",
      "New York City rooftop at dusk, skyline and Empire State Building behind",
      "Pin stripes trend, hourly fashion 2026-12-15 06:00 EST, swim two-piece, gate accept 98.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of shard earrings; gate accept 98.7",
    ],
    flaw: "pointed V instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of shard earrings; gate accept 98.7",
  },
  {
    id: "pinstripes-lingerie",
    name: "Pin Stripes Lingerie",
    img: lookPinStripesLingerie,
    alt: "Kaedra under a marina pavilion at night with columns, lanterns, boats and harbor water behind, pale blue pinstripe satin and ivory lace lingerie two-piece set with purple and green embroidery and gold hardware, purple shard earrings, gold N pendant, gold bracelet, silver and gold ankle-strap heeled sandals, canonical thigh tattoo visible, arms relaxed at her sides, legs crossed",
    pieces: [
      "Pale blue pinstripe satin lingerie two-piece set",
      "Ivory lace panels with purple and green embroidery",
      "Gold hardware",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Silver and gold ankle-strap heeled sandals",
      "Canonical thigh tattoo visible",
      "Marina pavilion at night, columns, lanterns, boats and harbor water behind",
      "Pin stripes trend, hourly fashion 2026-12-15 06:00 EST, lingerie, gate accept 99.5, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 99.5",
    ],
    flaw: "hips fuller than canon 42; gate accept 99.5",
  },
  {
    id: "mirror-parity-cosplay-v2",
    name: "Mirror Parity Cosplay V2",
    img: lookMirrorParityCosplayV2,
    alt: "Kaedra in profile beside a tall arched gold framed mirror under pink light, her front view facing the camera in the reflection, pale cat ears on a headband, white strap top with black trim and gold buckle belt details, white high waist bottom with a black belt and gold buckles, white fishnet tights, white opera gloves, a leopard tail, gold geometric earrings and black platform heels, one arm raised against the wall and a gloved hand near her lips",
    pieces: [
      "Pale cat ears on a headband",
      "White strap top with black trim",
      "Gold buckle belt details",
      "White high waist bottom with black belt and gold buckles",
      "White fishnet tights",
      "White opera gloves",
      "Leopard tail",
      "Gold geometric earrings",
      "Black platform heels with ankle straps",
      "Arched gold framed mirror, pink light behind, reflection facing the camera",
      "Mirror parity cosplay, reference sent Dec 14, 2026, sanitized avatar-first render, v2, railed Dec 15, 2026",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; earrings gold instead of purple shard; facial parity gate could not run (onnxruntime missing), visual check only",
    ],
    flaw: "hips fuller than canon 42; earrings gold instead of purple shard; facial parity gate could not run (onnxruntime missing), visual check only",
  },
  {
    id: "snazzyjeans-mimic",
    name: "Snazzy Jeans Mimic",
    img: lookSnazzyJeansMimic,
    alt: "Kaedra on a palm lined boardwalk at night with streetlights, buildings and city lights behind, ivory ribbed sleeveless fitted top with a rounded deep U neckline, indigo straight leg jeans with gold sequin floral embroidery and beading, violet shard earrings, gold N pendant, gold ankle-strap heeled sandals, arms crossed overhead, legs crossed",
    pieces: [
      "Ivory ribbed sleeveless fitted top",
      "Rounded deep U neckline",
      "Indigo straight leg jeans",
      "Gold sequin floral embroidery and beading",
      "Violet shard earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Palm lined boardwalk at night, streetlights, buildings and city lights behind",
      "Snazzy jeans SS27 trend, hourly fashion 2026-12-15 00:00 EST, mimic, gate review 41.4",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 41.4",
    ],
    flaw: "hips fuller than canon 42; gate review 41.4",
  },
  {
    id: "snazzyjeans-premium",
    name: "Snazzy Jeans Premium",
    img: lookSnazzyJeansPremium,
    alt: "Kaedra on a marina dock at night with boats, harbor lights and buildings behind, purple satin corset top with shard panels, gold trim and cups meeting at a center point, indigo embellished jeans with purple shard panels, green circuitry stitching and gold hardware, purple shard earrings, gold N pendant, gold and purple ankle-strap heeled sandals, one hand on her hip and the other at her collarbone, legs crossed",
    pieces: [
      "Purple satin corset top with shard panels",
      "Gold trim, cups meeting at a center point",
      "Indigo embellished jeans with purple shard panels",
      "Green circuitry stitching",
      "Gold hardware",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold and purple ankle-strap heeled sandals",
      "Marina dock at night, boats, harbor lights and buildings behind",
      "Snazzy jeans SS27 trend, hourly fashion 2026-12-15 00:00 EST, NouGenAi premium, gate review 69.8, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: neckline center point deep V read instead of rounded deep U; hips fuller than canon 42; gate review 69.8",
    ],
    flaw: "neckline center point deep V read instead of rounded deep U; hips fuller than canon 42; gate review 69.8",
  },
  {
    id: "snazzyjeans-swim",
    name: "Snazzy Jeans Swim",
    img: lookSnazzyJeansSwim,
    alt: "Kaedra on a marina dock at night with boats, harbor lights and buildings behind, green dominant swim-style two-piece set with indigo panels, sequin floral embroidery, gold trim and gold hardware, high-cut leg and a rounded U neckline, gold drop earrings, gold N pendant, gold ankle-strap heeled sandals, canonical thigh tattoo visible, arms crossed at her waist, legs crossed",
    pieces: [
      "Green dominant swim-style two-piece set",
      "Indigo panels with sequin floral embroidery",
      "Gold trim and gold hardware",
      "High-cut leg",
      "Rounded U neckline",
      "Gold drop earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Canonical thigh tattoo visible",
      "Marina dock at night, boats, harbor lights and buildings behind",
      "Snazzy jeans SS27 trend, hourly fashion 2026-12-15 00:00 EST, swim two-piece, gate review 67.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; green dominant instead of indigo; gold drop earrings instead of shard earrings; gate review 67.7",
    ],
    flaw: "hips fuller than canon 42; green dominant instead of indigo; gold drop earrings instead of shard earrings; gate review 67.7",
  },
  {
    id: "snazzyjeans-lingerie",
    name: "Snazzy Jeans Lingerie",
    img: lookSnazzyJeansLingerie,
    alt: "Kaedra on a marina boardwalk in daylight with palm trees, a skyline and yachts behind, purple satin and ivory lace top with thin straps, gold hardware and a pointed V neckline, embellished dark green jeans with gold floral embroidery, green circuitry stitching and purple shard panels, gold diamond drop earrings, gold N pendant, gold ankle-strap heeled sandals, one hand behind her head and the other on her thigh, legs crossed",
    pieces: [
      "Purple satin and ivory lace top",
      "Thin straps and gold hardware",
      "Pointed V neckline",
      "Embellished dark green jeans instead of a matching lace and satin bottom",
      "Gold floral embroidery, green circuitry stitching and purple shard panels",
      "Gold diamond drop earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Marina boardwalk in daylight, palm trees, skyline and yachts behind",
      "Snazzy jeans SS27 trend, hourly fashion 2026-12-15 00:00 EST, lingerie, gate review 55.4, shelf fail for slot",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: garment substitution, jeans instead of matching lace and satin bottom; pointed V neckline instead of rounded deep U; gate review 55.4",
    ],
    flaw: "garment substitution, jeans instead of matching lace and satin bottom; pointed V neckline instead of rounded deep U; gate review 55.4",
  },
  {
    id: "gingham-mimic",
    name: "Gingham Mimic",
    img: lookGinghamMimic,
    alt: "Kaedra on a rainy Paris street at night with Haussmann buildings, green neon and wet pavement reflections behind, red and ivory gingham sleeveless fitted mini dress with a wide rounded scoop U neckline, navy sash belt with gold buckle, gold pointed pumps with gold buckle detail, violet crystal shard earrings, gold N pendant, one hand in her hair and the other across her waist, legs crossed",
    pieces: [
      "Red and ivory gingham sleeveless fitted mini dress",
      "Wide rounded scoop U neckline",
      "Navy sash belt with gold buckle",
      "Gold pointed pumps with gold buckle detail",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Rainy Paris street at night, Haussmann buildings, green neon and wet pavement reflections behind",
      "Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, mimic v2, gate review 36.9",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 36.9",
    ],
    flaw: "hips fuller than canon 42; gate review 36.9",
  },
  {
    id: "gingham-premium",
    name: "Gingham Premium",
    img: lookGinghamPremium,
    alt: "Kaedra under a covered Palm Beach arcade at twilight with arches, lanterns, palm trees and shopfronts behind, shard purple satin sleeveless mini dress with faceted purple cups, gold trim, a rounded deep U neckline, red and ivory gingham side panels, green circuitry stitching and gold hardware, gold and purple shard earrings, gold ankle-strap heeled sandals, one hand at her collarbone, legs crossed",
    pieces: [
      "Shard purple satin sleeveless mini dress",
      "Faceted purple cups with gold trim",
      "Rounded deep U neckline",
      "Red and ivory gingham side panels",
      "Green circuitry stitching",
      "Gold hardware and gold buttons",
      "Gold and purple shard earrings",
      "Gold ankle-strap heeled sandals",
      "Covered Palm Beach arcade at twilight, arches, lanterns, palm trees and shopfronts behind",
      "Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, NouGenAi premium, gate review 57.4, rounded deep U held, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 57.4",
    ],
    flaw: "hips fuller than canon 42; gate review 57.4",
  },
  {
    id: "gingham-swim",
    name: "Gingham Swim",
    img: lookGinghamSwim,
    alt: "Kaedra on wide Washington DC stone steps at night with stone buildings and architectural uplights behind, red and ivory gingham swim-style two-piece set with navy trim, mint green side panels, a green and pink gingham band, gold hardware and a rounded scoop U neckline, gold triangle shard earrings, gold N pendant, gold ankle-strap heeled sandals, arms relaxed at her sides, legs crossed",
    pieces: [
      "Red and ivory gingham swim-style two-piece set",
      "Navy trim and mint green side panels",
      "Green and pink gingham band",
      "Rounded scoop U neckline",
      "Gold hardware",
      "Gold triangle shard earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Wide Washington DC stone steps at night, stone buildings and architectural uplights behind",
      "Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, swim two-piece v2, gate accept 75.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 75.3",
    ],
    flaw: "hips fuller than canon 42; gate accept 75.3",
  },
  {
    id: "gingham-lingerie",
    name: "Gingham Lingerie",
    img: lookGinghamLingerie,
    alt: "Kaedra on a tree lined Tokyo avenue in daylight with shopfronts and palm trees behind, red gingham and deep purple satin lace lingerie two-piece set with ivory lace panels, navy trim and straps, gold hardware and pointed plunge cups, purple crystal shard earrings, gold N pendant, gold ankle-strap heeled sandals, one hand behind her head, legs crossed",
    pieces: [
      "Red gingham and deep purple satin lace lingerie two-piece set",
      "Ivory lace panels",
      "Navy trim and straps",
      "Pointed plunge cups",
      "Gold hardware",
      "Purple crystal shard earrings",
      "Gold N pendant",
      "Gold ankle-strap heeled sandals",
      "Tree lined Tokyo avenue in daylight, shopfronts and palm trees behind",
      "Gingham SS27 trend, hourly fashion 2026-12-14 18:00 EST, lingerie, gate accept 99.7, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, canonical tattoos preserved as in her reference, no billboard lettering",
      "Railed with flaw: pointed plunge neckline instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
    ],
    flaw: "pointed plunge neckline instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
  },
  {
    id: "softservepastels-mimic",
    name: "Soft Serve Pastels Mimic",
    img: lookSoftServePastelsMimic,
    alt: "Kaedra in a rainy Tokyo arcade at night with wet pavement, green neon, lanterns, shopfronts and vending machines behind, lilac satin sleeveless mini dress with a deep V neckline, butter yellow sash belt with gold buckle and hanging sash end, baby blue panel and baby blue lace hem, butter yellow pointed heels with gold detail, violet crystal shard earrings, gold N pendant, arms relaxed at her sides, legs crossed",
    pieces: [
      "Lilac satin sleeveless mini dress",
      "Deep V neckline",
      "Butter yellow sash belt with gold buckle and hanging sash end",
      "Baby blue panel and baby blue lace hem",
      "Butter yellow pointed heels with gold detail",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Rainy Tokyo arcade at night, wet pavement, green neon, lanterns, shopfronts and vending machines behind",
      "Soft serve pastels SS27 trend, hourly fashion 2026-12-14 12:00 EST, mimic v2, gate accept 78.6",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 78.6",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 78.6",
  },
  {
    id: "softservepastels-premium",
    name: "Soft Serve Pastels Premium",
    img: lookSoftServePastelsPremium,
    alt: "Kaedra on a Paris rooftop at twilight with the Eiffel Tower, rooftops and city lights behind, shard purple satin sleeveless mini dress with lilac and butter yellow panels, green circuitry stitching, gold hardware, a rounded deep U neckline with gold trim, a gold belt and a pastel lace hem, gold and green ankle-strap heeled sandals, purple shard earrings, gold N pendant, one hand raised to her shoulder, legs apart",
    pieces: [
      "Shard purple satin sleeveless mini dress with lilac and butter yellow panels",
      "Green circuitry stitching",
      "Rounded deep U neckline with gold trim",
      "Gold hardware and gold belt",
      "Pastel lace hem",
      "Gold and green ankle-strap heeled sandals",
      "Purple shard earrings",
      "Gold N pendant",
      "Paris rooftop at twilight, Eiffel Tower, rooftops and city lights behind",
      "Soft serve pastels SS27 trend, hourly fashion 2026-12-14 12:00 EST, NouGenAi premium v2, gate accept 98.0, rounded deep U fixed, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 98.0",
    ],
    flaw: "hips fuller than canon 42; gate accept 98.0",
  },
  {
    id: "softservepastels-swim",
    name: "Soft Serve Pastels Swim",
    img: lookSoftServePastelsSwim,
    alt: "Kaedra on New York stone steps in daylight with a stone building facade and city street behind, lilac and butter yellow swim-style two-piece set with baby blue trim, lace detail and gold hardware, pointed V cups, gold ankle-strap heeled sandals, gold triangle earrings, one hand in her hair and the other at her hip, legs crossed",
    pieces: [
      "Lilac and butter yellow swim-style two-piece set",
      "Baby blue trim and lace detail",
      "Pointed V cups",
      "Gold hardware",
      "Gold ankle-strap heeled sandals",
      "Gold triangle earrings",
      "New York stone steps in daylight, stone building facade and city street behind",
      "Soft serve pastels SS27 trend, hourly fashion 2026-12-14 12:00 EST, swim two-piece v2, gate accept 71.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V cups instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gold N not visible; gate accept 71.5",
    ],
    flaw: "pointed V cups instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings; gold N not visible; gate accept 71.5",
  },
  {
    id: "softservepastels-lingerie",
    name: "Soft Serve Pastels Lingerie",
    img: lookSoftServePastelsLingerie,
    alt: "Kaedra on a covered Palm Beach marina walkway in rain with boats, water and palm trees behind, butter yellow satin and lilac lace lingerie two-piece set with baby pink trim and gold hardware, pointed V cups, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, both hands raised behind her head, legs crossed",
    pieces: [
      "Butter yellow satin and lilac lace lingerie two-piece set",
      "Baby pink trim",
      "Pointed V cups",
      "Gold hardware",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Covered Palm Beach marina walkway in rain, boats, water and palm trees behind",
      "Soft serve pastels SS27 trend, hourly fashion 2026-12-14 12:00 EST, lingerie v2, gate review 54.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V cups instead of rounded deep U; hips fuller than canon 42; gate review 54.3",
    ],
    flaw: "pointed V cups instead of rounded deep U; hips fuller than canon 42; gate review 54.3",
  },
  {
    id: "fancyfootwork-mimic",
    name: "Fancy Footwork Embellished Mules Mimic",
    img: lookFancyFootworkMimic,
    alt: "Kaedra on a cobblestone Paris street with Haussmann buildings, cafe chairs and planters behind, red satin sleeveless mini dress with black side panels and black trim, a pointed deep V neckline and an ivory satin sash tied in a bow at the waist, red tights, black socks, black embellished satin mules with ivory rosettes, purple jeweled cabochons and gold buckle chain detail, violet crystal shard earrings, gold N pendant, arms crossed, legs crossed",
    pieces: [
      "Red satin sleeveless mini dress with black side panels and black trim",
      "Pointed deep V neckline",
      "Ivory satin sash tied in a bow at the waist",
      "Red tights and black socks",
      "Black embellished satin mules with ivory rosettes and purple jeweled cabochons",
      "Gold buckle and chain detail on the mules",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Cobblestone Paris street, Haussmann buildings, cafe chairs and planters behind",
      "Fancy footwork SS27 trend, embellished satin mules with rosettes and jeweled cabochons, hourly fashion 2026-12-14 10:00 EST, mimic, gate accept 70.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.2",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.2",
  },
  {
    id: "fancyfootwork-premium",
    name: "Fancy Footwork Embellished Mules Premium",
    img: lookFancyFootworkPremium,
    alt: "Kaedra on a city sidewalk beside a reflective glass facade with skyline reflections behind, shard purple satin sleeveless mini dress with green circuitry embroidery, red side panels, a rounded deep U neckline with gold trim and a gold belt, sheer black tights with green, red and purple circuitry pattern, green socks with gold pattern, purple embellished satin mules with gold rosettes, jeweled cabochons and pearl drops, gold triangle shard earrings, gold N pendant, both hands raised behind her head, legs crossed",
    pieces: [
      "Shard purple satin sleeveless mini dress with green circuitry embroidery",
      "Red side panels",
      "Rounded deep U neckline with gold trim",
      "Gold belt",
      "Sheer black tights with green, red and purple circuitry pattern",
      "Green socks with gold pattern",
      "Purple embellished satin mules with gold rosettes and jeweled cabochons",
      "Pearl drops on the mules",
      "Gold triangle shard earrings",
      "Gold N pendant",
      "City sidewalk beside a reflective glass facade, skyline reflections behind",
      "Fancy footwork SS27 trend, embellished satin mules with rosettes and jeweled cabochons, hourly fashion 2026-12-14 10:00 EST, NouGenAi premium, gate review 57.5, rounded deep U fixed, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 57.5",
    ],
    flaw: "hips fuller than canon 42; gate review 57.5",
  },
  {
    id: "fancyfootwork-swim",
    name: "Fancy Footwork Embellished Mules Swim",
    img: lookFancyFootworkSwim,
    alt: "Kaedra on a palm lined luxury shopping street with storefronts and background signage behind, red and ivory satin swim-style two-piece set with gold bead trim, sheer green and blue lace leggings, ivory socks with jeweled charms, red embellished satin heeled mules with large rosettes and blue jeweled cabochons, gold shard earrings, arms relaxed at her sides, legs apart",
    pieces: [
      "Red and ivory satin swim-style two-piece set",
      "Gold bead trim",
      "Sheer green and blue lace leggings",
      "Ivory socks with jeweled charms",
      "Red embellished satin heeled mules with large rosettes and blue jeweled cabochons",
      "Gold shard earrings",
      "Palm lined luxury shopping street, storefronts and background signage behind",
      "Fancy footwork SS27 trend, embellished satin mules with rosettes and jeweled cabochons, hourly fashion 2026-12-14 10:00 EST, swim two-piece, gate accept 95.4",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips and thighs fuller than canon 42; gold N not visible; background signage lettering; gate accept 95.4",
    ],
    flaw: "hips and thighs fuller than canon 42; gold N not visible; background signage lettering; gate accept 95.4",
  },
  {
    id: "fancyfootwork-lingerie",
    name: "Fancy Footwork Embellished Mules Lingerie",
    img: lookFancyFootworkLingerie,
    alt: "Kaedra on a rainy rooftop terrace at night with lanterns, green neon and a lit city skyline behind, burgundy red satin and purple lace lingerie two-piece set with rose embroidery, green piping, gold hardware and a deep V at the center, green and purple socks, purple embellished satin mules with rosettes and jeweled cabochons, gold shard spike earrings, gold N pendant, both hands raised behind her head, legs apart, green rim light",
    pieces: [
      "Burgundy red satin and purple lace lingerie two-piece set",
      "Rose embroidery with green piping",
      "Deep V at the center",
      "Gold hardware",
      "Green and purple socks",
      "Purple embellished satin mules with rosettes and jeweled cabochons",
      "Gold shard spike earrings",
      "Gold N pendant",
      "Rainy rooftop terrace at night, lanterns, green neon and lit city skyline behind, green rim light",
      "Fancy footwork SS27 trend, embellished satin mules with rosettes and jeweled cabochons, hourly fashion 2026-12-14 10:00 EST, lingerie, gate reject 38.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: neckline deep V at center instead of rounded deep U; hips fuller than canon 42; gate reject 38.5",
    ],
    flaw: "neckline deep V at center instead of rounded deep U; hips fuller than canon 42; gate reject 38.5",
  },
  {
    id: "practicalmatters-mimic",
    name: "Practical Matters Shell Windbreaker Mimic",
    img: lookPracticalMattersMimic,
    alt: "Kaedra in a rainy Tokyo night arcade with wet stone pavement, green neon, paper lanterns and lit shopfronts behind, ivory, navy and red color block shell windbreaker with clear transparent lower panels, gold zip hardware and drawcord toggles worn open over an ivory satin fitted midi dress with a pointed deep V neckline, black ankle-strap heeled sandals with gold detail, violet crystal shard earring, gold N pendant, both hands raised behind her head, legs apart, green neon rim light",
    pieces: [
      "Ivory, navy and red color block shell windbreaker with clear transparent lower panels, worn open",
      "Gold zip hardware and drawcord toggles",
      "Ivory satin fitted midi dress",
      "Pointed deep V neckline",
      "Black ankle-strap heeled sandals with gold detail",
      "Violet crystal shard earring",
      "Gold N pendant",
      "Rainy Tokyo night arcade, wet stone pavement, green neon, paper lanterns and lit shopfronts behind, green neon rim light",
      "Practical matters SS27 shell windbreaker trend, hourly fashion 2026-12-14 08:00 EST, mimic, gate review 56.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate review 56.7",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate review 56.7",
  },
  {
    id: "practicalmatters-premium",
    name: "Practical Matters Shell Windbreaker Premium",
    img: lookPracticalMattersPremium,
    alt: "Kaedra on wide stone steps in daylight with a stone building facade, bare trees and a city street behind, shard purple geometric faceted shell windbreaker with green circuitry trim, gold zip hardware and drawcord toggles worn open over a shard purple satin knee length dress with a rounded deep U neckline and green circuitry stitching, gold ankle-strap heeled sandals, violet crystal shard drop earrings, gold N pendant, one hand resting at her waist and the other arm relaxed at her side, legs crossed",
    pieces: [
      "Shard purple geometric faceted shell windbreaker with green circuitry trim, worn open",
      "Gold zip hardware and drawcord toggles",
      "Shard purple satin knee length dress with green circuitry stitching",
      "Rounded deep U neckline",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard drop earrings",
      "Gold N pendant",
      "Wide stone steps in daylight, stone building facade, bare trees and city street behind",
      "Practical matters SS27 shell windbreaker trend, hourly fashion 2026-12-14 08:00 EST, NouGenAi premium, gate review 62.0, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; waist less slim than canon 27; gate review 62.0",
    ],
    flaw: "hips fuller than canon 42; waist less slim than canon 27; gate review 62.0",
  },
  {
    id: "practicalmatters-swim",
    name: "Practical Matters Shell Windbreaker Swim",
    img: lookPracticalMattersSwim,
    alt: "Kaedra on wide stone steps in daylight with a stone balustrade, classical building facade and city rooftops behind, olive green glossy cropped shell windbreaker with gold zip hardware and drawcord toggles worn open over a red, ivory and navy color block swim-style two-piece set with a rounded deep U scoop top, gold trim and a high-cut leg, red ankle-strap heeled sandals with gold detail, violet crystal shard drop earrings, gold N pendant, one hand holding her collar and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Olive green glossy cropped shell windbreaker with gold zip hardware and drawcord toggles, worn open",
      "Red, ivory and navy color block swim-style two-piece set",
      "Rounded deep U scoop top with gold trim",
      "High-cut leg with gold trim",
      "Red ankle-strap heeled sandals with gold detail",
      "Violet crystal shard drop earrings",
      "Gold N pendant",
      "Wide stone steps in daylight, stone balustrade, classical building facade and city rooftops behind, green rim light",
      "Practical matters SS27 shell windbreaker trend, hourly fashion 2026-12-14 08:00 EST, swim two-piece, gate accept 75.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 75.8",
    ],
    flaw: "hips fuller than canon 42; gate accept 75.8",
  },
  {
    id: "regency-mimic",
    name: "Regency Costume Drama Mimic",
    img: lookRegencyMimic,
    alt: "Kaedra on a wet pier boardwalk at dusk with green neon, lit lamp posts, harbor water and distant shore lights behind, burgundy regency military tailcoat with gold braid and gold buttons worn open over an ivory satin corset dress with a rounded deep U neckline, boned button front bodice and full gathered midi skirt, ivory buckle Mary Jane flats, violet crystal shard earrings, gold N pendant, gold bracelet, arms relaxed at her sides, legs crossed mid stride, green rim light",
    pieces: [
      "Burgundy regency military tailcoat with gold braid and gold buttons, worn open",
      "Ivory satin corset dress with boned button front bodice",
      "Rounded deep U neckline",
      "Full gathered ivory satin midi skirt",
      "Ivory buckle Mary Jane flats",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Wet pier boardwalk at dusk, green neon, lit lamp posts, harbor water and distant shore lights behind, green rim light",
      "Regency costume drama SS27 trend, hourly fashion 2026-12-14 06:00 EST, mimic, gate accept 98.9",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "regency-premium",
    name: "Regency Costume Drama Premium",
    img: lookRegencyPremium,
    alt: "Kaedra beside a reflective glass facade in daylight with blue sky and city buildings reflected behind, long burgundy velvet regency tailcoat with gold braid, gold buttons and gold trim worn open over a shard purple satin dress with a rounded deep U neckline, green circuitry corset bodice with gold busk hardware and a full gathered purple mini skirt, burgundy buckle loafers, gold triangle shard earrings, gold N pendant, gold bracelet, one hand raised to her collar and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Long burgundy velvet regency tailcoat with gold braid, gold buttons and gold trim, worn open",
      "Shard purple satin dress with full gathered mini skirt",
      "Rounded deep U neckline",
      "Green circuitry corset bodice with gold busk hardware",
      "Burgundy buckle loafers",
      "Gold triangle shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Reflective glass facade in daylight, blue sky and city buildings reflected behind, green rim light",
      "Regency costume drama SS27 trend, hourly fashion 2026-12-14 06:00 EST, NouGenAi premium, gate review 50.9, visual clean, rounded deep U, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "regency-swim",
    name: "Regency Costume Drama Swim",
    img: lookRegencySwim,
    alt: "Kaedra on a tree lined regency street with white townhouses, black railings and palm trees behind, ivory, burgundy and purple color block satin swim-style two-piece set with deep V cups, gold trim, gold strap hardware, a corset waist panel with gold busk detail and a high-cut leg, matching color block buckle flats, gold triangle shard earrings, gold N pendant, arms crossed at her waist, legs crossed, green rim light",
    pieces: [
      "Ivory, burgundy and purple color block satin swim-style two-piece set",
      "Deep V cups with gold trim and gold strap hardware",
      "Corset waist panel with gold busk detail",
      "High-cut leg",
      "Matching color block buckle flats",
      "Gold triangle shard earrings",
      "Gold N pendant",
      "Tree lined regency street, white townhouses, black railings and palm trees behind, green rim light",
      "Regency costume drama SS27 trend, hourly fashion 2026-12-14 06:00 EST, swim two-piece, gate accept 74.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.5",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.5",
  },
  {
    id: "regency-lingerie",
    name: "Regency Costume Drama Lingerie",
    img: lookRegencyLingerie,
    alt: "Kaedra on a rooftop terrace at dusk with a railing, planters and a lit city skyline behind, deep purple and ivory lace lingerie two-piece set with deep V lace cups, a green circuitry corset panel with ivory satin stripes and gold trim, lace briefs with burgundy ribbon bows and gold buckle hardware, purple satin Mary Jane heels with gold buckles, gold and crystal shard drop earrings, gold N pendant, one hand raised into her hair and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple and ivory lace lingerie two-piece set",
      "Deep V lace cups",
      "Green circuitry corset panel with ivory satin stripes and gold trim",
      "Lace briefs with burgundy ribbon bows and gold buckle hardware",
      "Purple satin Mary Jane heels with gold buckles",
      "Gold and crystal shard drop earrings",
      "Gold N pendant",
      "Rooftop terrace at dusk, railing, planters and lit city skyline behind, green rim light",
      "Regency costume drama SS27 trend, hourly fashion 2026-12-14 06:00 EST, lingerie, gate accept 73.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 73.8",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 73.8",
  },
  {
    id: "dalmatian-mimic",
    name: "Dalmatian Print Mimic",
    img: lookDalmatianMimic,
    alt: "Kaedra on a wet city street at night with lit shopfronts, street lamps and green neon behind, ivory cap-sleeve dalmatian print fitted midi dress with black spots, a rounded deep U neckline and a black feather fringe waist panel with gold hardware, matching dalmatian print handbag with gold clasp, gold loafers, violet crystal shard earrings, gold N pendant, gold bracelet, arms crossed low with one hand on her forearm and the other on her thigh, legs crossed, green rim light",
    pieces: [
      "Ivory cap-sleeve dalmatian print fitted midi dress with black spots",
      "Rounded deep U neckline",
      "Black feather fringe waist panel with gold hardware",
      "Matching dalmatian print handbag with gold clasp",
      "Gold loafers",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Wet city street at night, lit shopfronts, street lamps and green neon behind, green rim light",
      "Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST, mimic, gate accept 98.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 98.8",
    ],
    flaw: "hips fuller than canon 42; gate accept 98.8",
  },
  {
    id: "dalmatian-premium",
    name: "Dalmatian Print Premium",
    img: lookDalmatianPremium,
    alt: "Kaedra on a rainy rooftop terrace under a concrete and glass canopy with a city skyline and sunset behind, shard purple sleeveless fitted midi dress with green circuitry embroidery, dalmatian print panels at the waist and sides, a rounded deep U neckline with gold trim and gold zip hardware, matching dalmatian print clutch with green trim, dalmatian print loafers with gold bit detail, gold shard earrings, gold N pendant, one arm raised behind her head and the other behind her back, legs crossed, green rim light",
    pieces: [
      "Shard purple sleeveless fitted midi dress with green circuitry embroidery",
      "Dalmatian print panels at the waist and sides",
      "Rounded deep U neckline with gold trim",
      "Gold zip hardware",
      "Matching dalmatian print clutch with green trim",
      "Dalmatian print loafers with gold bit detail",
      "Gold shard earrings",
      "Gold N pendant",
      "Rainy rooftop terrace under a concrete and glass canopy, city skyline and sunset behind, green rim light",
      "Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST, NouGenAi premium, gate accept 79.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 79.1",
    ],
    flaw: "hips fuller than canon 42; gate accept 79.1",
  },
  {
    id: "dalmatian-swim",
    name: "Dalmatian Print Swim",
    img: lookDalmatianSwim,
    alt: "Kaedra on a rooftop pool terrace at night with a lit city skyline, string lights and palm plants behind, ivory dalmatian print swim-style two-piece set with black spots, purple side panels, gold trim and gold strap hardware and a high-cut leg, matching dalmatian print and purple handbag on the ledge, gold heeled sandals, large gold shard earrings, gold N pendant, both arms raised and crossed above her head, legs crossed, angled face, green rim light",
    pieces: [
      "Ivory dalmatian print swim-style two-piece set with black spots",
      "Purple side panels with gold trim",
      "Gold strap hardware and high-cut leg",
      "Matching dalmatian print and purple handbag",
      "Gold heeled sandals",
      "Large gold shard earrings",
      "Gold N pendant",
      "Rooftop pool terrace at night, lit city skyline, string lights and palm plants behind, green rim light",
      "Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST, swim two-piece, gate review 44.5, angled face",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 44.5, angled face",
    ],
    flaw: "hips fuller than canon 42; gate review 44.5, angled face",
  },
  {
    id: "dalmatian-lingerie",
    name: "Dalmatian Print Lingerie",
    img: lookDalmatianLingerie,
    alt: "Kaedra on a wooden marina dock at twilight with moored boats, masts and harbor lights behind, deep purple satin and lace lingerie two-piece set with dalmatian print lace panels, green circuitry lace detail, gold hardware and a deep V center neckline, purple pointed heels, violet crystal shard earrings, gold N pendant, one hand on her hip and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple satin and lace lingerie two-piece set",
      "Dalmatian print lace panels",
      "Green circuitry lace detail",
      "Gold hardware",
      "Deep V center neckline",
      "Purple pointed heels",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Wooden marina dock at twilight, moored boats, masts and harbor lights behind, green rim light",
      "Dalmatian print SS27 trend, hourly fashion 2026-12-14 04:00 EST, lingerie, gate accept 99.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.7",
  },
  {
    id: "ocean-mimic",
    name: "Ocean Mimic",
    img: lookOceanMimic,
    alt: "Kaedra under a covered beachfront arcade at night with stone arches, hanging Edison bulbs, palm trees and the dark ocean behind, azure and seafoam liquid drape maxi dress with a pointed deep V neckline, wrap drape bodice, coral bead and shell waist embellishment and a flowing sheer train, gold ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, one hand raised behind her head and the other arm behind her back, legs crossed, green neon rim light",
    pieces: [
      "Azure and seafoam liquid drape maxi dress",
      "Pointed deep V neckline with wrap drape bodice",
      "Coral bead and shell waist embellishment",
      "Flowing sheer train with wave print",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Covered beachfront arcade at night, stone arches, hanging Edison bulbs, palm trees and dark ocean behind, green neon rim light",
      "A drop in the ocean SS27 trend, hourly fashion 2026-12-14 02:00 EST, mimic, gate review 63.6",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate review 63.6",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate review 63.6",
  },
  {
    id: "ocean-premium",
    name: "Ocean Premium",
    img: lookOceanPremium,
    alt: "Kaedra on a waterfront promenade at golden hour with harbor water, a city skyline and sunset behind, shard purple liquid drape gown with green circuitry embroidery, a pointed deep V neckline framed in gold hardware, coral bead and shell detail at the shoulders and waist, a high leg slit with gold trim and a flowing train, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, arms crossed low with one hand resting on her thigh, legs crossed",
    pieces: [
      "Shard purple liquid drape gown with green circuitry embroidery",
      "Pointed deep V neckline framed in gold hardware",
      "Coral bead and shell detail at the shoulders and waist",
      "High leg slit with gold trim and flowing train",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Waterfront promenade at golden hour, harbor water, city skyline and sunset behind",
      "A drop in the ocean SS27 trend, hourly fashion 2026-12-14 02:00 EST, NouGenAi premium, gate accept 98.5, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; gate accept 98.5",
    ],
    flaw: "deep V instead of rounded deep U; gate accept 98.5",
  },
  {
    id: "ocean-swim",
    name: "Ocean Swim",
    img: lookOceanSwim,
    alt: "Kaedra under a grand covered arcade at night with stone columns, lit lanterns and city buildings behind, turquoise and seafoam swim-style two-piece set with coral pink color block panels, coral bead trim, shell detail, gold trim and a high-cut leg, gold ankle-strap heeled sandals with coral bead and shell drops, large gold shard earrings, gold N pendant, both arms raised wide, legs apart, green rim light",
    pieces: [
      "Turquoise and seafoam swim-style two-piece set with coral pink color block panels",
      "Coral bead trim with shell detail",
      "Gold trim and high-cut leg",
      "Gold ankle-strap heeled sandals with coral bead and shell drops",
      "Large gold shard earrings",
      "Gold N pendant",
      "Grand covered arcade at night, stone columns, lit lanterns and city buildings behind, green rim light",
      "A drop in the ocean SS27 trend, hourly fashion 2026-12-14 02:00 EST, swim two-piece, gate review 40.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 40.8",
    ],
    flaw: "hips fuller than canon 42; gate review 40.8",
  },
  {
    id: "ocean-lingerie",
    name: "Ocean Lingerie",
    img: lookOceanLingerie,
    alt: "Kaedra on a marina boardwalk at night with moored sailboats, masts and harbor lights behind, deep purple satin and lace lingerie two-piece set with coral bead trim, shell embroidery, a small green circuitry accent and gold hardware, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, gold bracelet, one hand raised to her shoulder strap and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple satin and lace lingerie two-piece set",
      "Coral bead trim with shell embroidery",
      "Small green circuitry accent",
      "Gold hardware",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Marina boardwalk at night, moored sailboats, masts and harbor lights behind, green rim light",
      "A drop in the ocean SS27 trend, hourly fashion 2026-12-14 02:00 EST, lingerie, gate reject 46.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate reject 46.1",
    ],
    flaw: "hips fuller than canon 42; gate reject 46.1",
  },
  {
    id: "asymmodular-mimic-nyc",
    name: "Asymmetrical Modular Mimic NYC",
    img: lookAsymModularMimicNyc,
    alt: "Kaedra on a New York City rooftop terrace edge at night with city lights and a lit skyline behind, ivory asymmetric fitted dress with a rounded deep U neckline, black deconstructed collar panel with gold zips, burnt orange accent panel, diagonal gold zips and a tieable side hem bow, gold heels, violet crystal shard earrings, gold N pendant, gold bracelet, one arm crossed at her waist and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Ivory asymmetric fitted dress with diagonal gold zips",
      "Rounded deep U neckline",
      "Black deconstructed collar panel with gold zips",
      "Burnt orange accent panel",
      "Tieable side hem bow",
      "Gold heels",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "New York City rooftop terrace edge at night, city lights and lit skyline behind, green rim light",
      "Asymmetrical modular construction SS27 trend, hourly fashion 2026-12-14 00:00 EST, mimic, gate accept 98.6, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "asymmodular-premium-dubai",
    name: "Asymmetrical Modular Premium Dubai",
    img: lookAsymModularPremiumDubai,
    alt: "Kaedra beside reflective glass in Dubai daylight with blue sky and city buildings reflected behind, shard purple asymmetric satin dress with green circuitry embroidery, a rounded deep U neckline trimmed in green circuitry, adjustable gold zips, a deconstructed collar, an asymmetric wrap skirt and a tieable gold hem bow, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, gold bracelet, one hand resting on her thigh and legs crossed, green rim light",
    pieces: [
      "Shard purple asymmetric satin dress with green circuitry embroidery",
      "Rounded deep U neckline trimmed in green circuitry",
      "Adjustable gold zips",
      "Deconstructed collar",
      "Asymmetric wrap skirt with tieable gold hem bow",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Beside reflective glass in Dubai daylight, blue sky and city buildings reflected behind, green rim light",
      "Asymmetrical modular construction SS27 trend, hourly fashion 2026-12-14 00:00 EST, NouGenAi premium, gate accept 99.6, shelf pass, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "asymmodular-swim-paris",
    name: "Asymmetrical Modular Swim Paris",
    img: lookAsymModularSwimParis,
    alt: "Kaedra on a Paris rooftop terrace at night with city lights, rooftops and a distant lit tower behind, purple and gold color block swim-style two-piece top with green accents, thin straps, gold strap hardware, an asymmetric gold zip detail and rounded deep U cups, matching high-cut two-piece bottom with gold and green side panels and tie side bows, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, both arms raised and crossed above her head, legs crossed, green neon rim light",
    pieces: [
      "Purple and gold color block swim-style two-piece top with green accents",
      "Thin straps with gold strap hardware",
      "Asymmetric gold zip detail across the top",
      "Rounded deep U cups",
      "Matching high-cut two-piece bottom with gold and green side panels and tie side bows",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Paris rooftop terrace at night, city lights, rooftops and a distant lit tower behind, green neon rim light",
      "Asymmetrical modular construction SS27 trend, hourly fashion 2026-12-14 00:00 EST, swim two-piece, gate accept 74.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 74.0",
    ],
    flaw: "hips fuller than canon 42; gate accept 74.0",
  },
  {
    id: "asymmodular-lingerie-palmbeach",
    name: "Asymmetrical Modular Lingerie Palm Beach",
    img: lookAsymModularLingeriePalmBeach,
    alt: "Kaedra under a covered Palm Beach arcade at night with stone columns, hanging lanterns, palm trees and shopfronts behind, deep purple satin and lace lingerie top with purple lace trim, green circuitry lace motif, thin straps with gold hardware, rounded deep U cups and an asymmetric satin drape panel tied at one hip, matching deep purple satin bottom with lace trim, green circuitry lace motif, tieable satin side ribbons and gold zip hardware, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, both hands raised to her shoulders, legs apart, green rim light",
    pieces: [
      "Deep purple satin and lace lingerie top with purple lace trim",
      "Green circuitry lace motif on the top",
      "Thin straps with gold hardware",
      "Rounded deep U cups",
      "Asymmetric satin drape panel tied at one hip",
      "Matching deep purple satin bottom with lace trim and green circuitry lace motif",
      "Tieable satin side ribbons with gold zip hardware",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Covered Palm Beach arcade at night, stone columns, hanging lanterns, palm trees and shopfronts behind, green rim light",
      "Asymmetrical modular construction SS27 trend, hourly fashion 2026-12-14 00:00 EST, lingerie, gate accept 78.6, shelf pass, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "lacecrochet-mimic-dc",
    name: "Lace Crochet Mimic DC",
    img: lookLaceCrochetMimicDc,
    alt: "Kaedra under a covered Washington DC arcade at night with stone columns, hanging lanterns, warm practical lights and a green neon strip behind, ivory crochet openwork fitted midi dress with broderie anglaise floral detail, gold trim and a pointed deep V neckline trimmed in gold, gold ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, gold bracelet, one hand on her hip and the other arm relaxed at her side, legs apart, green rim light",
    pieces: [
      "Ivory crochet openwork fitted midi dress with broderie anglaise floral detail",
      "Gold trim and gold side button detail",
      "Pointed deep V neckline trimmed in gold",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Covered Washington DC arcade at night, stone columns, hanging lanterns, warm practical lights and a green neon strip behind, green rim light",
      "Lace crochet openwork SS27 trend, hourly fashion 2026-12-13 22:00 EST, mimic, gate accept 98.9, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.9; shelf pass",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.9; shelf pass",
  },
  {
    id: "lacecrochet-premium-london",
    name: "Lace Crochet Premium London",
    img: lookLaceCrochetPremiumLondon,
    alt: "Kaedra on a wet London street at night with black cabs, glowing shopfronts, street lamps and neon reflections on wet pavement behind, purple satin fitted dress with ivory crochet lace overlay, large purple shard panels, green circuitry embroidery, gold trim, gold waist buckles and a pointed deep V neckline with a lace point trimmed in gold, violet crystal shard earrings, gold N pendant, gold bracelet, one hand raised into her hair and the other arm relaxed at her side, green rim light",
    pieces: [
      "Purple satin fitted dress with ivory crochet lace overlay",
      "Large purple shard panels with costume plastic shard shine",
      "Green circuitry embroidery",
      "Gold trim and gold waist buckles",
      "Pointed deep V neckline with a lace point trimmed in gold",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Wet London street at night, black cabs, glowing shopfronts, street lamps and neon reflections on wet pavement behind, green rim light",
      "Lace crochet openwork SS27 trend, hourly fashion 2026-12-13 22:00 EST, NouGenAi premium, gate accept 99.0, v2, shelf fail",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; shelf fail costume plastic shard shine; gate accept 99.0",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; shelf fail costume plastic shard shine; gate accept 99.0",
  },
  {
    id: "lacecrochet-swim-tokyo",
    name: "Lace Crochet Swim Tokyo",
    img: lookLaceCrochetSwimTokyo,
    alt: "Kaedra on pale stone steps in Tokyo daylight with a stone wall, city buildings and trees behind, ivory crochet openwork swim-style two-piece top with violet color block panels, gold trim, gold strap hardware and a rounded deep U neckline, matching high-cut two-piece bottom with violet side panels, gold trim and gold hip hardware, gold ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, gold bracelet, arms crossed at her waist, legs apart",
    pieces: [
      "Ivory crochet openwork swim-style two-piece top with violet color block panels",
      "Gold trim and gold strap hardware",
      "Rounded deep U neckline",
      "Matching high-cut two-piece bottom with violet side panels, gold trim and gold hip hardware",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Pale stone steps in Tokyo daylight, stone wall, city buildings and trees behind",
      "Lace crochet openwork SS27 trend, hourly fashion 2026-12-13 22:00 EST, swim two-piece, gate accept 75.4, v2, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 75.4; shelf pass",
    ],
    flaw: "hips fuller than canon 42; gate accept 75.4; shelf pass",
  },
  {
    id: "polkadots-mimic-london",
    name: "Polka Dots Mimic London",
    img: lookPolkaDotsMimicLondon,
    alt: "Kaedra on London night stone steps with historic stone buildings, balustrade and warm street lamps behind, black satin fitted midi dress with large white polka dots and small violet dots, gold trim, gold strap buckles, gold waist trim and a pointed deep V neckline trimmed in gold, black ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, one hand raised into her hair and the other arm crossed at her waist, legs crossed, green rim light",
    pieces: [
      "Black satin fitted midi dress with large white polka dots and small violet dots",
      "Gold trim, gold strap buckles and gold waist trim",
      "Pointed deep V neckline trimmed in gold",
      "Black ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "London night stone steps, historic stone buildings, balustrade and warm street lamps behind, green rim light",
      "Polka dots SS27 trend, hourly fashion 2026-12-13 20:00 EST, mimic, gate accept 98.7, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
  },
  {
    id: "polkadots-premium-tokyo",
    name: "Polka Dots Premium Tokyo",
    img: lookPolkaDotsPremiumTokyo,
    alt: "Kaedra in a Tokyo glass atrium in drizzle with rain streaked glass, city buildings, tiled roofs and trees behind, purple satin fitted midi dress with white and emerald polka dots, green circuitry embroidery, purple shard panels, gold piping, gold strap buckles and a rounded deep U neckline trimmed in gold, black heeled sandals with gold hardware, gold and purple shard earrings, gold N pendant, gold bracelets, both hands raised into her hair, legs crossed, green rim light",
    pieces: [
      "Purple satin fitted midi dress with white and emerald polka dots",
      "Green circuitry embroidery and purple shard panels",
      "Gold piping and gold strap buckles",
      "Rounded deep U neckline trimmed in gold",
      "Black heeled sandals with gold hardware",
      "Gold and purple shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "Tokyo glass atrium in drizzle, rain streaked glass, city buildings, tiled roofs and trees behind, green rim light",
      "Polka dots SS27 trend, hourly fashion 2026-12-13 20:00 EST, NouGenAi premium, gate accept 98.3, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 98.3; shelf pass",
    ],
    flaw: "hips fuller than canon 42; gate accept 98.3; shelf pass",
  },
  {
    id: "polkadots-swim-dc",
    name: "Polka Dots Swim DC",
    img: lookPolkaDotsSwimDc,
    alt: "Kaedra on a Washington DC marina boardwalk at night with wooden decking, moored boats, harbor water, dock lights and warm practical lights behind, black and white polka dot swim-style two-piece top with violet and blue color block panels, gold trim, gold strap hardware and a pointed deep V neckline, matching high-cut two-piece bottom with violet and blue side panels, gold trim and gold hip hardware, gold heeled sandals, gold shard earrings, gold N pendant, one hand raised and the other hand resting on her thigh, legs crossed, green rim light",
    pieces: [
      "Black and white polka dot swim-style two-piece top with violet and blue color block panels",
      "Gold trim and gold strap hardware",
      "Pointed deep V neckline",
      "Matching high-cut two-piece bottom with violet and blue side panels, gold trim and gold hip hardware",
      "Gold heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Washington DC marina boardwalk at night, wooden decking, moored boats, harbor water, dock lights and warm practical lights behind, green rim light",
      "Polka dots SS27 trend, hourly fashion 2026-12-13 20:00 EST, swim two-piece, gate accept 98.7, v2, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.7; shelf pass",
  },
  {
    id: "polkadots-lingerie-lakeworth",
    name: "Polka Dots Lingerie Lake Worth",
    img: lookPolkaDotsLingerieLakeWorth,
    alt: "Kaedra under a covered Lake Worth pier arcade at night with wooden beams, string lights, concrete pillars, harbor water and dock lights behind, deep purple lace and satin lingerie top with white polka dots, emerald circuitry embroidery, lace trim, gold hardware and a lace cup neckline, matching deep purple satin bottom with white polka dots, emerald circuitry embroidery, lace side panels and gold hip hardware, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, one hand at her strap and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple lace and satin lingerie top with white polka dots and lace trim",
      "Emerald circuitry embroidery and gold hardware on the top",
      "Lace cup neckline",
      "Matching deep purple satin bottom with white polka dots, emerald circuitry embroidery, lace side panels and gold hip hardware",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Covered Lake Worth pier arcade at night, wooden beams, string lights, concrete pillars, harbor water and dock lights behind, green rim light",
      "Polka dots SS27 trend, hourly fashion 2026-12-13 20:00 EST, lingerie, gate accept 74.0, v2, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: neckline not rounded deep U; hips fuller than canon 42; gate accept 74.0; shelf pass",
    ],
    flaw: "neckline not rounded deep U; hips fuller than canon 42; gate accept 74.0; shelf pass",
  },
  {
    id: "statementskirt-mimic-tokyo",
    name: "Statement Skirt Mimic Tokyo",
    img: lookStatementSkirtMimicTokyo,
    alt: "Kaedra under a covered Tokyo terrace in the rain with wet stone paving, wooden beams, bamboo, traditional tiled roofs, a wet street and city buildings behind, violet satin fitted top with thin gold-trimmed straps and a rounded deep U scoop neckline trimmed in gold, sculptural pleated A-line statement skirt in violet satin with scarlet and gold pleated panels and gold buckle hardware at the waist, scarlet ankle-strap heeled sandals with gold buckles, violet crystal shard earrings, gold N pendant, gold bracelet, one hand on her hip and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Violet satin fitted top with thin gold-trimmed straps",
      "Rounded deep U scoop neckline trimmed in gold",
      "Sculptural pleated A-line statement skirt in violet satin with scarlet and gold pleated panels",
      "Gold buckle hardware at the skirt waist",
      "Scarlet ankle-strap heeled sandals with gold buckles",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Covered Tokyo terrace in the rain, wet stone paving, wooden beams, bamboo, traditional tiled roofs, wet street and city buildings behind, green rim light",
      "Statement skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, mimic, gate accept 99.2, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "statementskirt-premium-miami",
    name: "Statement Skirt Premium Miami",
    img: lookStatementSkirtPremiumMiami,
    alt: "Kaedra in a Miami Beach hotel porte-cochere at twilight with stone columns, hanging lanterns, palm trees, potted plants, warm practical lighting and city buildings behind, deep purple satin sleeveless fitted top with emerald circuitry embroidery, gold trim, gold side buckle hardware and a rounded deep U keyhole neckline trimmed in gold, matching deep purple pleated statement skirt with emerald circuitry embroidery, gold trim and gold buckle hardware at the waist, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, one hand raised into her hair and the other arm behind her back, legs crossed, green rim light",
    pieces: [
      "Deep purple satin sleeveless fitted top with emerald circuitry embroidery and gold trim",
      "Rounded deep U keyhole neckline trimmed in gold",
      "Gold side buckle hardware on the top",
      "Matching deep purple pleated statement skirt with emerald circuitry embroidery and gold trim",
      "Gold buckle hardware at the skirt waist",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Miami Beach hotel porte-cochere at twilight, stone columns, hanging lanterns, palm trees, potted plants, warm practical lighting and city buildings behind, green rim light",
      "Statement skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, NouGenAi premium, gate accept 99.1, shelf pass, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "statementskirt-swim-dc",
    name: "Statement Skirt Swim DC",
    img: lookStatementSkirtSwimDc,
    alt: "Kaedra on a Washington DC lamplit promenade at night with stone paving, street lamps, trees, city buildings and warm practical lights behind, blue, violet and scarlet color-block swim-style two-piece top with thin gold-trimmed straps, gold hardware and a pointed plunge neckline, matching high-cut two-piece bottom with gold trim, gold hip hardware and pleated scarlet, violet and blue statement panels at both hips, gold ankle-strap heeled sandals, gold shard triangle earrings, gold N pendant, one hand behind her head and the other hand resting on her thigh, legs crossed, green rim light",
    pieces: [
      "Blue, violet and scarlet color-block swim-style two-piece top with thin gold-trimmed straps and gold hardware",
      "Pointed plunge neckline",
      "Matching high-cut two-piece bottom with gold trim and gold hip hardware",
      "Pleated scarlet, violet and blue statement panels at both hips",
      "Gold ankle-strap heeled sandals",
      "Gold shard triangle earrings",
      "Gold N pendant",
      "Washington DC lamplit promenade at night, stone paving, street lamps, trees, city buildings and warm practical lights behind, green rim light",
      "Statement skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, swim two-piece, gate accept 98.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 98.2",
    ],
    flaw: "hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 98.2",
  },
  {
    id: "statementskirt-lingerie-london",
    name: "Statement Skirt Lingerie London",
    img: lookStatementSkirtLingerieLondon,
    alt: "Kaedra on a London marina boardwalk at night with wooden decking, moored boats, dock lights, harbor water and city lights behind, deep purple lace and scarlet satin lingerie top with thin straps, lace trim, green circuitry embroidery, gold hardware and a pointed plunge neckline, matching scarlet satin bottom with deep purple lace trim, pleated lace panels at both hips and gold hardware, gold ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, gold bracelets, one hand at her collarbone and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple lace and scarlet satin lingerie top with thin straps and lace trim",
      "Green circuitry embroidery and gold hardware on the top",
      "Pointed plunge neckline",
      "Matching scarlet satin bottom with deep purple lace trim and gold hardware",
      "Pleated lace panels at both hips",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "London marina boardwalk at night, wooden decking, moored boats, dock lights, harbor water and city lights behind, green rim light",
      "Statement skirt SS27 trend, hourly fashion 2026-12-13 18:00 EST, lingerie, gate accept 95.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 95.1",
    ],
    flaw: "hips fuller than canon 42; pointed plunge neckline instead of rounded deep U; gate accept 95.1",
  },
  {
    id: "royalberry-mimic-tokyo",
    name: "Royalberry Mimic Tokyo",
    img: lookRoyalberryMimicTokyo,
    alt: "Kaedra on a covered Tokyo marina walkway in the rain with wet stone paving, moored boats, harbor water, city buildings and warm walkway lights behind, deep purple satin sleeveless fitted top with a rounded deep U scoop neckline trimmed in gold, berry red satin mini skirt with gold waist trim and gold pocket piping, berry red pointed pumps with gold buckle detail, violet crystal shard earrings, gold N pendant, gold bracelet, both arms relaxed at her sides, legs crossed, green rim light",
    pieces: [
      "Deep purple satin sleeveless fitted top",
      "Rounded deep U scoop neckline trimmed in gold",
      "Berry red satin mini skirt with gold waist trim and gold pocket piping",
      "Berry red pointed pumps with gold buckle detail",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Covered Tokyo marina walkway in the rain, wet stone paving, moored boats, harbor water, city buildings and warm walkway lights behind, green rim light",
      "Royalberry purple with berry red SS27 trend, hourly fashion 2026-12-13 16:00 EST, mimic, gate accept 99.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips and thighs fuller than canon 42 against 27 waist; gate accept 99.5",
    ],
    flaw: "hips and thighs fuller than canon 42 against 27 waist; gate accept 99.5",
  },
  {
    id: "royalberry-premium-palmbeach",
    name: "Royalberry Premium Palm Beach",
    img: lookRoyalberryPremiumPalmBeach,
    alt: "Kaedra on a Palm Beach Island plaza walkway in daylight with palm trees, pale stone paving, plaza buildings, cafe seating and waterfront behind, shard purple satin sleeveless cropped top with green circuitry accents, gold trim, gold hardware and a rounded deep U scoop neckline, berry red satin mini skirt with gold waist trim, gold piping and gold buckle hardware, gold pointed pumps, violet crystal shard drop earrings, gold N pendant, one hand on her hip and the other arm relaxed at her side, legs crossed, green rim light",
    pieces: [
      "Shard purple satin sleeveless cropped top with green circuitry accents",
      "Rounded deep U scoop neckline with gold trim and gold hardware",
      "Berry red satin mini skirt with gold waist trim, gold piping and gold buckle hardware",
      "Gold pointed pumps",
      "Violet crystal shard drop earrings",
      "Gold N pendant",
      "Palm Beach Island plaza walkway in daylight, palm trees, pale stone paving, plaza buildings, cafe seating and waterfront behind, green rim light",
      "Royalberry purple with berry red SS27 trend, hourly fashion 2026-12-13 16:00 EST, NouGenAi premium, gate accept 82.6, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips and thighs fuller than canon 42 against 27 waist; partial background sign lettering; gate accept 82.6; shelf pass",
    ],
    flaw: "hips and thighs fuller than canon 42 against 27 waist; partial background sign lettering; gate accept 82.6; shelf pass",
  },
  {
    id: "royalberry-swim-london",
    name: "Royalberry Swim London",
    img: lookRoyalberrySwimLondon,
    alt: "Kaedra beside a London glass facade at night with green neon, wet stone paving, city buildings, street lights and a red double decker bus behind, deep purple swim-style two-piece top with thin straps, gold hardware and a rounded deep U scoop neckline, berry red high-cut two-piece bottom with gold trim and gold hardware, gold ankle-strap heeled sandals, violet crystal shard drop earrings, gold N pendant, gold bracelets, both hands raised behind her head, legs crossed, green rim light",
    pieces: [
      "Deep purple swim-style two-piece top with thin straps and gold hardware",
      "Rounded deep U scoop neckline",
      "Berry red high-cut two-piece bottom with gold trim and gold hardware",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard drop earrings",
      "Gold N pendant",
      "Gold bracelets",
      "London glass facade at night, green neon, wet stone paving, city buildings, street lights and a red double decker bus behind, green rim light",
      "Royalberry purple with berry red SS27 trend, hourly fashion 2026-12-13 16:00 EST, swim two-piece, gate review 35.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips and thighs fuller than canon 42 against 27 waist; gate review verdict; gate review 35.7",
    ],
    flaw: "hips and thighs fuller than canon 42 against 27 waist; gate review verdict; gate review 35.7",
  },
  {
    id: "royalberry-lingerie-dc",
    name: "Royalberry Lingerie DC",
    img: lookRoyalberryLingerieDc,
    alt: "Kaedra on a Washington DC plaza in daylight with stone paving, classical columned buildings, trees and a tall obelisk behind, deep purple lace and berry red satin lingerie top with thin straps, lace trim, green circuitry embroidery, gold hardware and a pointed deep V neckline, matching berry red satin bottom with deep purple lace trim, green circuitry embroidery and gold hardware, gold geometric shard earrings, gold N pendant, arms crossed, legs apart, green rim light",
    pieces: [
      "Deep purple lace and berry red satin lingerie top with thin straps and lace trim",
      "Green circuitry embroidery and gold hardware on the top",
      "Pointed deep V neckline",
      "Matching berry red satin bottom with deep purple lace trim, green circuitry embroidery and gold hardware",
      "Gold geometric shard earrings",
      "Gold N pendant",
      "Washington DC plaza in daylight, stone paving, classical columned buildings, trees and a tall obelisk behind, green rim light",
      "Royalberry purple with berry red SS27 trend, hourly fashion 2026-12-13 16:00 EST, lingerie, gate accept 98.7, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips and thighs fuller than canon 42 against 27 waist; gate accept 98.7; shelf pass",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips and thighs fuller than canon 42 against 27 waist; gate accept 98.7; shelf pass",
  },
  {
    id: "tailoredjacket-mimic-tokyo",
    name: "Tailored Jacket Mimic Tokyo",
    img: lookTailoredJacketMimicTokyo,
    alt: "Kaedra on a covered Tokyo terrace at night in the rain with wet stone paving, a glass railing, green neon, city lights, towers and a traditional tiled roof behind, charcoal cropped tailored jacket with defined shoulders, neat lapels and gold statement buttons worn open over a cream fitted top with a rounded deep U scoop neckline, charcoal tailored mini skirt, black pointed pumps with gold heel detail, violet crystal shard earrings, gold N pendant, gold bracelet, arms crossed, legs crossed, green rim light",
    pieces: [
      "Charcoal cropped tailored jacket with defined shoulders and neat lapels",
      "Gold statement buttons on the jacket",
      "Cream fitted top with a rounded deep U scoop neckline",
      "Charcoal tailored mini skirt",
      "Black pointed pumps with gold heel detail",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Covered Tokyo terrace at night in the rain, wet stone paving, glass railing, green neon, city lights, towers and a traditional tiled roof behind, green rim light",
      "Tailored jackets SS27 trend, hourly fashion 2026-12-13 14:00 EST, mimic, gate accept 77.4, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "tailoredjacket-premium-nyc",
    name: "Tailored Jacket Premium NYC",
    img: lookTailoredJacketPremiumNyc,
    alt: "Kaedra on New York City stone steps in daylight with stone buildings and a city street behind, shard purple cropped tailored jacket with a geometric shard pattern, defined shoulders, neat lapels, gold piping, gold statement buttons and green circuitry accents worn open over a purple satin fitted top with a pointed deep V neckline, matching purple shard tailored mini skirt with gold buckle hardware and front slits, gold ankle-strap heeled sandals, gold geometric earrings, gold bracelet, one hand behind her head and the other hand on her hip, legs crossed, green rim light",
    pieces: [
      "Shard purple cropped tailored jacket with a geometric shard pattern, defined shoulders and neat lapels",
      "Gold piping, gold statement buttons and green circuitry accents on the jacket",
      "Purple satin fitted top with a pointed deep V neckline",
      "Matching purple shard tailored mini skirt with gold buckle hardware and front slits",
      "Gold ankle-strap heeled sandals",
      "Gold geometric earrings",
      "Gold bracelet",
      "New York City stone steps in daylight, stone buildings and a city street behind, green rim light",
      "Tailored jackets SS27 trend, hourly fashion 2026-12-13 14:00 EST, NouGenAi premium, gate accept 75.6, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; gold N pendant missing; earrings gold geometric instead of violet crystal shard; gate accept 75.6; shelf pass",
    ],
    flaw: "pointed deep V instead of rounded deep U; gold N pendant missing; earrings gold geometric instead of violet crystal shard; gate accept 75.6; shelf pass",
  },
  {
    id: "tailoredjacket-swim-miami",
    name: "Tailored Jacket Swim Miami",
    img: lookTailoredJacketSwimMiami,
    alt: "Kaedra on a Miami Beach boardwalk in daylight with a white railing, sand, ocean, boats, palm trees, beach buildings and a lifeguard stand behind, teal cropped tailored jacket with defined shoulders, neat lapels, gold piping and gold statement buttons worn open over a burgundy swim-style two-piece top with gold trim and a rounded deep U scoop neckline, matching teal high-cut two-piece bottom with gold trim, gold ankle-strap heeled sandals, violet crystal shard earrings, gold N pendant, both arms relaxed at her sides, legs apart",
    pieces: [
      "Teal cropped tailored jacket with defined shoulders and neat lapels, worn open",
      "Gold piping and gold statement buttons on the jacket",
      "Burgundy swim-style two-piece top with gold trim",
      "Rounded deep U scoop neckline",
      "Matching teal high-cut two-piece bottom with gold trim",
      "Gold ankle-strap heeled sandals",
      "Violet crystal shard earrings",
      "Gold N pendant",
      "Miami Beach boardwalk in daylight, white railing, sand, ocean, boats, palm trees, beach buildings and a lifeguard stand behind",
      "Tailored jackets SS27 trend, hourly fashion 2026-12-13 14:00 EST, swim two-piece, gate accept 98.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips and thighs fuller than canon 42 against 27 waist; gate accept 98.8",
    ],
    flaw: "hips and thighs fuller than canon 42 against 27 waist; gate accept 98.8",
  },
  {
    id: "tailoredjacket-lingerie-london",
    name: "Tailored Jacket Lingerie London",
    img: lookTailoredJacketLingerieLondon,
    alt: "Kaedra in a covered London arcade at night with stone columns, hanging lanterns, shopfronts, wet stone paving and green neon behind, purple cropped tailored jacket with defined shoulders, neat lapels, gold piping and gold statement buttons worn open over a purple lace and satin lingerie top with lace trim, green circuitry embroidery and a pointed plunge neckline, matching purple satin bottom with lace trim, green circuitry embroidery and gold hardware, gold shard triangle earrings, gold N pendant, one arm crossed low and the other hand resting on her thigh, one knee bent, green rim light",
    pieces: [
      "Purple cropped tailored jacket with defined shoulders and neat lapels, worn open",
      "Gold piping and gold statement buttons on the jacket",
      "Purple lace and satin lingerie top with lace trim and green circuitry embroidery",
      "Pointed plunge neckline",
      "Matching purple satin bottom with lace trim, green circuitry embroidery and gold hardware",
      "Gold shard triangle earrings",
      "Gold N pendant",
      "Covered London arcade at night, stone columns, hanging lanterns, shopfronts, wet stone paving and green neon behind, green rim light",
      "Tailored jackets SS27 trend, hourly fashion 2026-12-13 14:00 EST, lingerie, gate accept 99.1, shelf pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed plunge instead of rounded deep U; hips fuller than canon 42; earrings gold shard triangles instead of violet crystal shard; gate accept 99.1; shelf pass",
    ],
    flaw: "pointed plunge instead of rounded deep U; hips fuller than canon 42; earrings gold shard triangles instead of violet crystal shard; gate accept 99.1; shelf pass",
  },
  {
    id: "fringebenefits-mimic-tokyo",
    name: "Fringe Benefits Mimic Tokyo",
    img: lookFringeBenefitsMimicTokyo,
    alt: "Kaedra on a rain slick Tokyo terrace at night under tiled eaves with a green neon strip, wet stone floor, city lights and towers behind, black fitted sleeveless top with a rounded deep U neckline trimmed in gold and layered black and gold fringe tiers across the bodice, black elliptical fringed mini skirt with layered black and gold fringe tiers and gold buckle hardware at the waist, black pointed ankle-strap pumps with gold buckle detail, violet shard earrings, gold N pendant, one hand at her collarbone and the other behind her back, legs crossed, green rim light",
    pieces: [
      "Black fitted sleeveless top with layered black and gold fringe tiers across the bodice",
      "Rounded deep U neckline trimmed in gold",
      "Black elliptical fringed mini skirt with layered black and gold fringe tiers",
      "Gold buckle hardware at the skirt waist",
      "Black pointed ankle-strap pumps with gold buckle detail",
      "Violet shard earrings",
      "Gold N pendant",
      "Rain slick Tokyo terrace at night, tiled eaves, green neon strip, wet stone floor, city lights and towers behind, green rim light",
      "Fringe benefits SS27 trend, tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST, mimic, gate accept 83.7, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "fringebenefits-premium-lantana",
    name: "Fringe Benefits Premium Lantana",
    img: lookFringeBenefitsPremiumLantana,
    alt: "Kaedra on a sunny Lantana Beach rooftop terrace with palm trees, a glass railing, beach, ocean, boats and a city skyline behind, purple satin fitted sleeveless top with green circuitry embroidery, gold trim and a rounded deep U scoop neckline, purple satin elliptical midi skirt with layered purple, magenta and green fringe and tassel tiers, green circuitry embroidery, gold chains, buckles and hardware at the waist, gold ankle-strap heeled sandals, purple shard earrings, gold N pendant, both arms extended out to her sides, legs crossed, green rim light",
    pieces: [
      "Purple satin fitted sleeveless top with green circuitry embroidery and gold trim",
      "Rounded deep U scoop neckline",
      "Purple satin elliptical midi skirt with layered purple, magenta and green fringe and tassel tiers",
      "Green circuitry embroidery, gold chains, buckles and hardware at the waist",
      "Gold ankle-strap heeled sandals",
      "Purple shard earrings",
      "Gold N pendant",
      "Sunny Lantana Beach rooftop terrace, palm trees, glass railing, beach, ocean, boats and city skyline behind, green rim light",
      "Fringe benefits SS27 trend, tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST, NouGenAi premium, gate accept 95.3, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "fringebenefits-swim-dc",
    name: "Fringe Benefits Swim DC",
    img: lookFringeBenefitsSwimDc,
    alt: "Kaedra on a Washington DC city sidewalk in daylight beside a glass facade with city buildings and trees behind, blue and purple swim-style two-piece top with thin gold chain straps, gold trim, a rounded deep U scoop neckline and blue and purple fringe tiers under the bust, matching blue and purple high-cut two-piece bottom with gold trim, gold hip hardware and long blue and purple fringe panels at both outer hips, gold strappy ankle-strap heeled sandals, clear shard earrings, gold N pendant, gold bracelet, one arm raised overhead and the other hand on her hip, legs crossed, green rim light",
    pieces: [
      "Blue and purple swim-style two-piece top with thin gold chain straps and gold trim",
      "Rounded deep U scoop neckline with blue and purple fringe tiers under the bust",
      "Matching blue and purple high-cut two-piece bottom with gold trim and gold hip hardware",
      "Long blue and purple fringe panels at both outer hips",
      "Gold strappy ankle-strap heeled sandals",
      "Clear shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Washington DC city sidewalk in daylight, glass facade, city buildings and trees behind, green rim light",
      "Fringe benefits SS27 trend, tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST, swim two-piece, gate review 61.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 61.7",
    ],
    flaw: "hips fuller than canon 42; gate review 61.7",
  },
  {
    id: "fringebenefits-lingerie-paris",
    name: "Fringe Benefits Lingerie Paris",
    img: lookFringeBenefitsLingerieParis,
    alt: "Kaedra on a Paris marina boardwalk at dusk with moored boats, masts, string lights, water and Paris buildings behind, purple satin lingerie top with burgundy lace trim, gold embroidery, thin straps with gold hardware, lace cups meeting in a pointed deep V and purple fringe lace trim along the hem, burgundy satin shorts bottom with lace trim, green circuitry embroidery, gold waist hardware and purple fringe tassels along the leg edges, purple and gold T-strap heeled sandals, gold shard earrings, gold N pendant, gold bracelet, one hand in her hair and the other at her side, legs crossed, green rim light",
    pieces: [
      "Purple satin lingerie top with burgundy lace trim, gold embroidery and thin straps with gold hardware",
      "Lace cups meeting in a pointed deep V",
      "Purple fringe lace trim along the top hem",
      "Burgundy satin shorts bottom with lace trim and green circuitry embroidery",
      "Gold waist hardware and purple fringe tassels along the leg edges",
      "Purple and gold T-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Paris marina boardwalk at dusk, moored boats, masts, string lights, water and Paris buildings behind, green rim light",
      "Fringe benefits SS27 trend, tactile layered fringe tiers, hourly fashion 2026-12-13 12:00 EST, lingerie, gate accept 74.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.1",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42; gate accept 74.1",
  },
  {
    id: "balloonsilhouette-mimic-dubai",
    name: "Balloon Silhouette Mimic Dubai",
    img: lookBalloonSilhouetteMimicDubai,
    alt: "Kaedra under a covered Dubai arcade at night with stone arches, hanging lanterns, shopfronts, tiled stone floor and a city skyline through the arch behind, sky blue long sleeve ribbed fitted crop top with a rounded deep U neckline and gold cuff buttons, sky blue balloon bubble skirt to the knee with the hem curving inward over a white lining and gold buckle straps at the waist, black pointed pumps with gold buckle detail, violet shard earrings, gold N pendant, both arms relaxed at her sides, legs crossed, green rim light",
    pieces: [
      "Sky blue long sleeve ribbed fitted crop top",
      "Rounded deep U neckline, gold cuff buttons",
      "Sky blue balloon bubble skirt to the knee, hem curving inward over a white lining",
      "Gold buckle straps at the skirt waist",
      "Black pointed pumps with gold buckle detail",
      "Violet shard earrings",
      "Gold N pendant",
      "Covered Dubai arcade at night, stone arches, hanging lanterns, shopfronts, tiled stone floor, city skyline through the arch, green rim light",
      "Balloon silhouettes SS27 trend, hourly fashion 2026-12-13 10:00 EST, mimic, gate reject 49.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gate reject 49.7",
    ],
    flaw: "gate reject 49.7",
  },
  {
    id: "balloonsilhouette-premium-nyc",
    name: "Balloon Silhouette Premium NYC",
    img: lookBalloonSilhouettePremiumNyc,
    alt: "Kaedra on a New York City waterfront boardwalk in daylight with a railing, river, boats, bridge and city skyline behind, purple shard satin fitted top with green circuitry traces, gold trim and a rounded deep U neckline, purple and magenta shard panel balloon bubble skirt with the hem curving inward, green circuitry trim and gold buckle hardware, gold ankle-strap pointed heels, purple and gold shard earrings, gold N pendant, one hand behind her head and the other at her collarbone, legs crossed, green rim light",
    pieces: [
      "Purple shard satin fitted top with green circuitry traces",
      "Rounded deep U neckline with gold trim",
      "Purple and magenta shard panel balloon bubble skirt, hem curving inward",
      "Green circuitry trim and gold buckle hardware on the skirt",
      "Gold ankle-strap pointed heels",
      "Purple and gold shard earrings",
      "Gold N pendant",
      "New York City waterfront boardwalk in daylight, railing, river, boats, bridge and city skyline behind, green rim light",
      "Balloon silhouettes SS27 trend, hourly fashion 2026-12-13 10:00 EST, NouGenAi premium, gate review 50.3, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "balloonsilhouette-swim-london",
    name: "Balloon Silhouette Swim London",
    img: lookBalloonSilhouetteSwimLondon,
    alt: "Kaedra on a London riverfront promenade at golden hour with a railing, sun glitter on the water, a bridge and city skyline behind, green and magenta color block swim-style two-piece top with thin straps, gold trim and a curved deep U neckline, matching high-cut two-piece bottom with gold trim and gold hip hardware, green and magenta balloon bubble overskirt panels at the hips, gold strappy ankle-strap heeled sandals, gold shard earrings, gold N pendant, both arms relaxed at her sides, legs apart, green rim light",
    pieces: [
      "Green and magenta color block swim-style two-piece top with thin straps and gold trim",
      "Curved deep U neckline",
      "Matching high-cut two-piece bottom with gold trim and gold hip hardware",
      "Green and magenta balloon bubble overskirt panels at the hips",
      "Gold strappy ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "London riverfront promenade at golden hour, railing, sun glitter on the water, bridge and city skyline behind, green rim light",
      "Balloon silhouettes SS27 trend, hourly fashion 2026-12-13 10:00 EST, swim two-piece, gate accept 78.8, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "waistchain-mimic-london",
    name: "Waist Chain Mimic London",
    img: lookWaistChainMimicLondon,
    alt: "Kaedra on a London rooftop terrace under a cloudy sky with the city skyline, stone buildings, a railing and potted olive trees behind, ivory satin slip midi dress with thin straps and a rounded deep U cowl neckline, a thin gold waist chain slung low with a pendant drop, black pointed pumps with gold stiletto heels, purple shard earrings, gold N pendant, one arm across her waist and the other at her side, legs crossed, green rim light",
    pieces: [
      "Ivory satin slip midi dress with thin straps",
      "Rounded deep U cowl neckline",
      "Thin gold waist chain slung low with a pendant drop",
      "Black pointed pumps with gold stiletto heels",
      "Purple shard earrings",
      "Gold N pendant",
      "London rooftop terrace under a cloudy sky, city skyline, stone buildings, railing and potted olive trees behind, green rim light",
      "Waist chains and low belts SS27 trend, hourly fashion 2026-12-13 08:00 EST, mimic, gate accept 94.6, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "waistchain-premium-miami",
    name: "Waist Chain Premium Miami",
    img: lookWaistChainPremiumMiami,
    alt: "Kaedra on a Miami Beach promenade with palm trees, beachfront buildings, cafe tables, sand and ocean behind, purple shard satin midi dress with green circuitry traces, gold trim and a rounded deep U neckline, layered gold waist chains slung low with green links and purple shard drops, gold ankle-strap heeled sandals, purple shard earrings, gold N pendant, gold bracelets, one hand raised and the other on her hip, legs crossed, green rim light",
    pieces: [
      "Purple shard satin midi dress with green circuitry traces",
      "Rounded deep U neckline with gold trim",
      "Layered gold waist chains slung low with green links and purple shard drops",
      "Gold ankle-strap heeled sandals",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "Miami Beach promenade, palm trees, beachfront buildings, cafe tables, sand and ocean behind, green rim light",
      "Waist chains and low belts SS27 trend, hourly fashion 2026-12-13 08:00 EST, NouGenAi premium, gate review 64.2, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "waistchain-swim-tokyo",
    name: "Waist Chain Swim Tokyo",
    img: lookWaistChainSwimTokyo,
    alt: "Kaedra on a Tokyo waterfront promenade at night with wet stone paving, lanterns, city lights, green neon and a railing behind, blue satin swim-style two-piece top with gold trim and triangle cups meeting in a pointed V, matching purple high-cut two-piece bottom with gold trim, layered gold waist chains slung low, gold strappy heeled sandals with ankle straps, gold shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Blue satin swim-style two-piece top with gold trim",
      "Triangle cups meeting in a pointed V",
      "Matching purple high-cut two-piece bottom with gold trim",
      "Layered gold waist chains slung low",
      "Gold strappy heeled sandals with ankle straps",
      "Gold shard earrings",
      "Gold N pendant",
      "Tokyo waterfront promenade at night, wet stone paving, lanterns, city lights, green neon and a railing behind, green rim light",
      "Waist chains and low belts SS27 trend, hourly fashion 2026-12-13 08:00 EST, swim two-piece, gate review 58.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate review 58.2",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate review 58.2",
  },
  {
    id: "waistchain-lingerie-dc",
    name: "Waist Chain Lingerie DC",
    img: lookWaistChainLingerieDc,
    alt: "Kaedra on a Washington DC stone plaza at golden hour with classical columns, wide steps and stone buildings behind, purple satin lingerie top with green circuitry lace trim, thin straps and lace cups meeting at a pointed center, matching purple satin bottom with green circuitry lace trim, layered gold waist chains slung low, gold ankle-strap heeled sandals, gold shard earrings, gold N pendant, both arms behind her back, legs crossed, green rim light",
    pieces: [
      "Purple satin lingerie top with green circuitry lace trim and thin straps",
      "Lace cups meeting at a pointed center",
      "Matching purple satin bottom with green circuitry lace trim",
      "Layered gold waist chains slung low",
      "Gold ankle-strap heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Washington DC stone plaza at golden hour, classical columns, wide steps and stone buildings behind, green rim light",
      "Waist chains and low belts SS27 trend, hourly fashion 2026-12-13 08:00 EST, lingerie, gate accept 88.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 88.0",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 88.0",
  },
  {
    id: "newcapri-mimic-glassfacade",
    name: "New Capri Mimic Glass Facade",
    img: lookNewCapriMimicGlassFacade,
    alt: "Kaedra beside a city glass facade at night with city lights, wet pavement and a green neon strip behind, black sleeveless fitted crop top with a rounded deep U neckline trimmed in gold, a cream center panel with gold and tan piping and gold bar hardware at the waist, black high-waist capri trousers with a cream side stripe, cream and gold zip pocket trim, gold ring and button hardware, black pointed heels with gold detail, purple shard earrings, gold N pendant, one hand raised to the glass, the other at her side, legs together, green rim light",
    pieces: [
      "Black sleeveless fitted crop top with a cream center panel",
      "Rounded deep U neckline trimmed in gold, with gold and tan piping",
      "Gold bar hardware at the waist",
      "Black high-waist capri trousers with a cream side stripe",
      "Cream and gold zip pocket trim, gold ring and button hardware on the trousers",
      "Black pointed heels with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "City glass facade at night, city lights, wet pavement and a green neon strip, green rim light",
      "New Capri SS27 trend, hourly fashion 2026-12-13 06:00 EST, mimic, gate review 50.6",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 50.6",
    ],
    flaw: "hips fuller than canon 42; gate review 50.6",
  },
  {
    id: "newcapri-premium-arcade",
    name: "New Capri Premium Arcade",
    img: lookNewCapriPremiumArcade,
    alt: "Kaedra in a covered shopping arcade at night in the rain with wet stone paving, shopfronts, hanging lanterns and green neon behind, purple geometric shard panel cap sleeve top with green circuitry trim, gold trim, gold buckle strap hardware and a pointed deep V neckline with a gold zip, pointed gold trimmed hem, matching purple capri trousers with geometric shard panels, green circuitry side stripe and gold zip pocket hardware, purple shard earrings, gold N pendant, gold bracelet, one hand in her hair, the other arm crossed low, legs apart with one knee bent, green rim light",
    pieces: [
      "Purple geometric shard panel cap sleeve top with green circuitry trim and gold trim",
      "Pointed deep V neckline with a gold zip",
      "Gold buckle strap hardware and a pointed gold trimmed hem",
      "Matching purple capri trousers with geometric shard panels",
      "Green circuitry side stripe and gold zip pocket hardware on the trousers",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Covered shopping arcade at night in the rain, wet stone paving, shopfronts, hanging lanterns and green neon, green rim light",
      "New Capri SS27 trend, hourly fashion 2026-12-13 06:00 EST, NouGenAi premium, gate accept 99.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; gate accept 99.1",
    ],
    flaw: "pointed deep V instead of rounded deep U; gate accept 99.1",
  },
  {
    id: "newcapri-swim-stonesteps",
    name: "New Capri Swim Stone Steps",
    img: lookNewCapriSwimStoneSteps,
    alt: "Kaedra on wide stone steps with a stone balustrade and classical stone buildings behind in daylight, green swim-style two-piece top with peach and pale blue side panels, gold trim, a rounded deep U neckline and gold buckle strap hardware, matching green capri trousers with peach and pale blue side panels, gold piping, gold zip and buckle hardware, gold strappy heeled sandals with buckle detail, gold shard earrings, gold N pendant, one hand resting on her thigh, the other at her side, legs apart on the steps",
    pieces: [
      "Green swim-style two-piece top with peach and pale blue side panels and gold trim",
      "Rounded deep U neckline with gold buckle strap hardware",
      "Matching green capri trousers with peach and pale blue side panels and gold piping",
      "Gold zip and buckle hardware on the trousers",
      "Gold strappy heeled sandals with buckle detail",
      "Gold shard earrings",
      "Gold N pendant",
      "Wide stone steps with a stone balustrade and classical stone buildings behind in daylight",
      "New Capri SS27 trend, hourly fashion 2026-12-13 06:00 EST, swim two-piece, gate accept 98.9",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution capri trousers instead of swim bottom; gate accept 98.9",
    ],
    flaw: "garment substitution capri trousers instead of swim bottom; gate accept 98.9",
  },
  {
    id: "newcapri-lingerie-boardwalk",
    name: "New Capri Lingerie Boardwalk",
    img: lookNewCapriLingerieBoardwalk,
    alt: "Kaedra walking on a seaside boardwalk at dusk with palm trees, street lamps, railings, ocean and city lights behind, purple satin lingerie top with green circuitry lace trim, thin straps and cups meeting in a pointed neckline, black satin capri trousers with purple and green circuitry lace side panels, gold piping and gold clasp hardware at the waist, gold strappy heeled sandals with ankle straps, purple shard earrings, gold N pendant, one hand raised to her shoulder, the other at her side, legs crossed in a step, green rim light",
    pieces: [
      "Purple satin lingerie top with green circuitry lace trim and thin straps",
      "Pointed neckline where the cups meet",
      "Black satin capri trousers with purple and green circuitry lace side panels and gold piping",
      "Gold clasp hardware at the waist of the trousers",
      "Gold strappy heeled sandals with ankle straps",
      "Purple shard earrings",
      "Gold N pendant",
      "Seaside boardwalk at dusk, palm trees, street lamps, railings, ocean and city lights, green rim light",
      "New Capri SS27 trend, hourly fashion 2026-12-13 06:00 EST, lingerie, gate review 60.6",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution capri trousers instead of lingerie bottom; pointed neckline; hips fuller than canon 42; gate review 60.6",
    ],
    flaw: "garment substitution capri trousers instead of lingerie bottom; pointed neckline; hips fuller than canon 42; gate review 60.6",
  },
  {
    id: "goingforgold-mimic-lantana",
    name: "Going for Gold Mimic Lantana",
    img: lookGoingForGoldMimicLantana,
    alt: "Kaedra on wide wet stone steps at Lantana Beach at night with uplights, palm trees, beach buildings, ocean and green neon circuitry behind, liquid gold satin sleeveless fitted top with a pointed deep V neckline, gold jacquard tailored trousers with a floral motif, gold pointed heels with ankle straps and buckle detail, purple shard earrings, gold N pendant, both arms behind her back, legs crossed in a step, green rim light",
    pieces: [
      "Liquid gold satin sleeveless fitted top",
      "Pointed deep V neckline",
      "Gold jacquard tailored trousers with a floral motif",
      "Gold pointed heels with ankle straps and buckle detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Lantana Beach at night, wide wet stone steps with uplights, palm trees, ocean and green neon circuitry, green rim light",
      "Going for Gold gilded SS27 trend, hourly fashion 2026-12-13 04:00 EST, mimic, gate review 65.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate review 65.5",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate review 65.5",
  },
  {
    id: "goingforgold-premium-paris",
    name: "Going for Gold Premium Paris",
    img: lookGoingForGoldPremiumParis,
    alt: "Kaedra walking along a tree lined Paris avenue in daylight with stone buildings, storefronts and a palm tree behind, liquid gold satin fitted top with a rounded deep U scoop neckline and gold strap hardware, purple shard jacquard tailored trousers with magenta geometric panels, gold buckles, gold zip pockets and green circuitry trim, gold heeled sandals, purple shard earrings, gold N pendant, gold bracelets, both arms at her sides, legs crossed in a step",
    pieces: [
      "Liquid gold satin fitted top with gold strap hardware",
      "Rounded deep U scoop neckline",
      "Purple shard jacquard tailored trousers with magenta geometric panels",
      "Gold buckles, gold zip pockets and green circuitry trim on the trousers",
      "Gold heeled sandals",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "Tree lined Paris avenue in daylight, stone buildings, storefronts and a palm tree behind",
      "Going for Gold gilded SS27 trend, hourly fashion 2026-12-13 04:00 EST, NouGenAi premium, gate accept 78.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 78.3",
    ],
    flaw: "hips fuller than canon 42; gate accept 78.3",
  },
  {
    id: "goingforgold-swim-nyc",
    name: "Going for Gold Swim NYC",
    img: lookGoingForGoldSwimNyc,
    alt: "Kaedra beside a glass facade in New York City at night with wet pavement, city lights, a yellow taxi and blurred background signage behind, green satin swim-style two-piece top with triangle cups meeting in a pointed V, gold trim and gold strap hardware, matching green high-cut two-piece bottom with gold trim and gold hip hardware, gold strappy heeled sandals with ankle straps, gold geometric shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Green satin swim-style two-piece top with triangle cups and gold strap hardware",
      "Pointed V where the cups meet, with gold trim",
      "Matching green high-cut two-piece bottom with gold trim and gold hip hardware",
      "Gold strappy heeled sandals with ankle straps",
      "Gold geometric shard earrings",
      "Gold N pendant",
      "New York City glass facade at night, wet pavement, city lights, a yellow taxi and blurred background signage, green rim light",
      "Going for Gold gilded SS27 trend, hourly fashion 2026-12-13 04:00 EST, swim two-piece, gate review 59.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U; hips fuller than canon 42; background signage lettering; gate review 59.2",
    ],
    flaw: "pointed V instead of rounded deep U; hips fuller than canon 42; background signage lettering; gate review 59.2",
  },
  {
    id: "goingforgold-lingerie-tokyo",
    name: "Going for Gold Lingerie Tokyo",
    img: lookGoingForGoldLingerieTokyo,
    alt: "Kaedra in a Tokyo glass atrium at night with rain streaked panes, city lights and hanging bulbs behind, purple satin lingerie top with gold lace embroidery, thin straps, gold hardware and cups meeting in a pointed V, green circuitry trim under the bust, matching purple satin bottom with gold lace embroidery, green circuitry trim and gold hip strap hardware, gold heeled sandals with ankle straps, geometric shard earrings, gold N pendant, gold bracelets, both arms extended at her sides, legs crossed, green rim light",
    pieces: [
      "Purple satin lingerie top with gold lace embroidery and thin straps",
      "Pointed V where the cups meet, with gold hardware",
      "Green circuitry trim under the bust",
      "Matching purple satin bottom with gold lace embroidery, green circuitry trim and gold hip strap hardware",
      "Gold heeled sandals with ankle straps",
      "Geometric shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "Tokyo glass atrium at night, rain streaked panes, city lights and hanging bulbs, green rim light",
      "Going for Gold gilded SS27 trend, hourly fashion 2026-12-13 04:00 EST, lingerie, gate reject 35.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U; hips fuller than canon 42; gate reject 35.3",
    ],
    flaw: "pointed V instead of rounded deep U; hips fuller than canon 42; gate reject 35.3",
  },
  {
    id: "plastics-mimic-paris",
    name: "Plastics Mimic Paris",
    img: lookPlasticsMimicParis,
    alt: "Kaedra in a Paris glass atrium at blue hour with stone buildings, hanging lamps and potted trees behind, clear glossy trench coat worn open with gold buttons over an ivory fitted halter top with a rounded deep U neckline and gold strap hardware, glossy pink sculptural folded mini skirt, gold ankle-strap heels, gold shard earrings, gold N pendant, arms behind her back, legs apart, green rim light",
    pieces: [
      "Clear glossy trench coat worn open with gold buttons",
      "Ivory fitted halter top with a rounded deep U neckline and gold strap hardware",
      "Glossy pink sculptural folded mini skirt",
      "Gold ankle-strap heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Paris glass atrium at blue hour, stone buildings, hanging lamps and potted trees behind, green rim light",
      "Plastics glossy SS27 trend, hourly fashion 2026-12-13 02:00 EST, mimic, gate accept 98.7, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "plastics-premium-tokyo",
    name: "Plastics Premium Tokyo",
    img: lookPlasticsPremiumTokyo,
    alt: "Kaedra under a covered Tokyo terrace in the rain at golden hour with a wet city skyline behind, purple shard gloss NouGenAi premium sculptural dress with green circuitry traces, gold trim, a rounded deep U neckline, gold belt hardware and a front slit, matching glossy purple trench coat worn open with gold buttons and gold buckle cuffs, purple pointed heels with gold ankle straps, gold shard earrings, gold N pendant, gold cuff bracelet, one arm across her waist and the other at her side, legs crossed in a step",
    pieces: [
      "Purple shard gloss NouGenAi premium sculptural dress with green circuitry traces",
      "Rounded deep U neckline with gold trim and gold belt hardware",
      "Front slit in the sculptural skirt",
      "Matching glossy purple trench coat worn open with gold buttons and gold buckle cuffs",
      "Purple pointed heels with gold ankle straps",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold cuff bracelet",
      "Covered Tokyo terrace in the rain at golden hour, wet city skyline behind",
      "Plastics glossy SS27 trend, hourly fashion 2026-12-13 02:00 EST, NouGenAi premium, gate accept 97.2, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "plastics-swim-lakeworth",
    name: "Plastics Swim Lake Worth",
    img: lookPlasticsSwimLakeWorth,
    alt: "Kaedra on wet pavement at Lake Worth Pier at night with pier lights, railings and green neon reflections behind, glossy pink swim-style two-piece top with a rounded deep U neckline, gold trim and gold chain straps, matching glossy pink high-cut bottom with gold trim and gold hip hardware, glossy pink trench coat worn open with gold trim, gold buttons and gold buckle cuffs, pink and gold strappy heels, gold shard earrings, gold N pendant, both arms at her sides, legs crossed, green rim light",
    pieces: [
      "Glossy pink swim-style two-piece top with gold chain straps",
      "Rounded deep U neckline with gold trim",
      "Matching glossy pink high-cut two-piece bottom with gold trim and gold hip hardware",
      "Glossy pink trench coat worn open with gold trim, gold buttons and gold buckle cuffs",
      "Pink and gold strappy heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Lake Worth Pier at night, wet pavement, pier lights, railings and green neon reflections, green rim light",
      "Plastics glossy SS27 trend, hourly fashion 2026-12-13 02:00 EST, swim two-piece, gate review 56.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 56.0",
    ],
    flaw: "hips fuller than canon 42; gate review 56.0",
  },
  {
    id: "aloha-mimic-lantana",
    name: "Aloha Mimic Lantana",
    img: lookAlohaMimicLantana,
    alt: "Kaedra under a hotel porte-cochere at night with stone columns, hanging lanterns, palm trees and green neon behind, teal hibiscus aloha shirt worn open over an ivory ribbed deep V top with gold strap hardware, ivory tailored shorts with a gold button and gold buckle details, gold heeled sandals, purple shard earrings, gold N pendant, gold bracelet, both hands at her waist, legs crossed, green rim light",
    pieces: [
      "Teal hibiscus aloha shirt worn open",
      "Ivory ribbed deep V top with gold strap hardware",
      "Ivory tailored shorts with a gold button and gold buckle details",
      "Gold heeled sandals",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Hotel porte-cochere at night, stone columns, hanging lanterns, palm trees and green neon, green rim light",
      "Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST, mimic, gate accept 98.6",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.6",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 98.6",
  },
  {
    id: "aloha-premium-paris",
    name: "Aloha Premium Paris",
    img: lookAlohaPremiumParis,
    alt: "Kaedra under a Paris stone arcade in the rain at night with wet pavement, hanging lanterns and green neon behind, purple silk NouGenAi premium aloha shirt with green circuitry traces, hibiscus detail, gold trim, gold buttons and a deep V opening, tailored plum trousers with gold zips and a gold buckle, black heeled sandals with gold buckle detail, gold geometric shard earrings, gold N pendant, gold bracelet, one hand at her collar and the other extended at her side, legs crossed, green rim light",
    pieces: [
      "Purple silk NouGenAi premium aloha shirt with green circuitry traces",
      "Hibiscus detail with gold trim, gold buttons and a deep V opening",
      "Tailored plum trousers with gold zips and a gold buckle",
      "Black heeled sandals with gold buckle detail",
      "Gold geometric shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Paris stone arcade in the rain at night, wet pavement, hanging lanterns and green neon, green rim light",
      "Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST, NouGenAi premium, gate accept 82.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 82.8",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 82.8",
  },
  {
    id: "aloha-swim-dc",
    name: "Aloha Swim DC",
    img: lookAlohaSwimDc,
    alt: "Kaedra under a covered stone arcade at night with arches, hanging lamps, string lights and green neon circuitry behind, pink hibiscus swim-style two-piece top with gold trim, thin straps, gold strap hardware and a rounded deep U neckline, matching lime hibiscus high-cut bottom with gold trim and gold hip hardware, gold heeled sandals, gold shard earrings, gold N pendant, gold bracelets, both hands raised into her hair, legs crossed, green rim light",
    pieces: [
      "Pink hibiscus swim-style two-piece top with thin straps",
      "Rounded deep U neckline with gold trim and gold strap hardware",
      "Matching lime hibiscus high-cut two-piece bottom with gold trim and gold hip hardware",
      "Gold heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold bracelets",
      "Covered stone arcade at night, arches, hanging lamps, string lights and green neon circuitry, green rim light",
      "Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST, swim two-piece, gate accept 98.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 98.5",
    ],
    flaw: "hips fuller than canon 42; gate accept 98.5",
  },
  {
    id: "aloha-lingerie-tokyo",
    name: "Aloha Lingerie Tokyo",
    img: lookAlohaLingerieTokyo,
    alt: "Kaedra on a palm-lined Tokyo street in daylight with storefronts and trees behind, teal satin lingerie set with purple hibiscus lace embroidery, gold lace trim, gold hardware and a rounded deep U neckline, matching teal satin bottom with purple lace panels and gold hip hardware, open purple hibiscus overshirt with gold beaded trim, dark heeled sandals with gold detail, gold shard earrings, gold N pendant, gold bracelet, both arms at her sides, legs crossed",
    pieces: [
      "Teal satin lingerie top with purple hibiscus lace embroidery",
      "Rounded deep U neckline with gold lace trim and gold hardware",
      "Matching teal satin bottom with purple lace panels and gold hip hardware",
      "Open purple hibiscus overshirt with gold beaded trim",
      "Dark heeled sandals with gold detail",
      "Gold shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Palm-lined Tokyo street in daylight, storefronts and trees behind",
      "Aloha attire SS27 trend, hourly fashion 2026-12-13 00:00 EST, lingerie, gate accept 98.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate accept 98.7",
    ],
    flaw: "hips fuller than canon 42; gate accept 98.7",
  },
  {
    id: "tuxedo-mimic-lantana",
    name: "Tuxedo Mimic Lantana",
    img: lookTuxedoMimicLantana,
    alt: "Kaedra under a hotel porte-cochere at night with stone columns, hanging lanterns, palm planters, wet pavement and green neon circuitry behind, black tuxedo suit with wide ivory satin shawl lapels, a deep V opening, gold buttons and a wide ivory cummerbund sash with a gold buckle, black tailored trousers with an ivory satin side stripe, black pointed pumps with gold detail, violet shard earrings, gold N pendant, gold bracelet, both arms at her sides, legs crossed, green rim light",
    pieces: [
      "Black tuxedo jacket with wide ivory satin shawl lapels",
      "Deep V opening with gold buttons",
      "Wide ivory cummerbund sash with gold trim and a gold buckle",
      "Black tailored trousers with an ivory satin side stripe",
      "Black pointed pumps with gold detail",
      "Violet shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Hotel porte-cochere at night, stone columns, hanging lanterns, wet pavement and green neon circuitry, green rim light",
      "Tuxedo dressing SS27 trend, hourly fashion 2026-12-12 22:00 EST, mimic, gate accept 70.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.5",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 70.5",
  },
  {
    id: "tuxedo-premium-dubai",
    name: "Tuxedo Premium Dubai",
    img: lookTuxedoPremiumDubai,
    alt: "Kaedra on a stone plaza in Dubai at golden hour with lattice stone buildings, palm trees and a lit skyline behind, deep purple NouGenAi premium tuxedo suit with green circuitry traces, gold-trimmed lapels, a deep V opening, gold buttons and a wide gold cummerbund sash, purple tailored trousers, gold pointed pumps, gold shard earrings, gold N pendant, one hand behind her head and the other at her side, legs crossed, green rim light",
    pieces: [
      "Deep purple NouGenAi premium tuxedo jacket with green circuitry traces",
      "Gold-trimmed lapels with a deep V opening and gold buttons",
      "Wide gold cummerbund sash at the waist",
      "Gold-trimmed flap pockets with gold buttons",
      "Purple tailored trousers",
      "Gold pointed pumps",
      "Gold shard earrings",
      "Gold N pendant",
      "Dubai stone plaza at golden hour, lattice stone buildings, palm trees and skyline behind, green rim light",
      "Tuxedo dressing SS27 trend, hourly fashion 2026-12-12 22:00 EST, NouGenAi premium, gate reject 48.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate reject 48.7",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate reject 48.7",
  },
  {
    id: "tuxedo-swim-london",
    name: "Tuxedo Swim London",
    img: lookTuxedoSwimLondon,
    alt: "Kaedra on a London rooftop terrace at night with a lit skyline, glass railing, planters and a green neon strip behind, green swim-style two-piece with ivory satin tuxedo lapels, gold trim, a deep V opening with a gold center clasp and a matching high-cut bottom with a wide gold cummerbund waistband and pink and ivory side panels, gold heeled sandals, gold shard earrings, gold N pendant, one hand at her lapel and the other on her thigh, legs apart, green rim light",
    pieces: [
      "Green swim-style two-piece top with ivory satin tuxedo lapels",
      "Deep V opening with gold trim and a gold center clasp",
      "Matching high-cut two-piece bottom in green with pink and ivory side panels",
      "Wide gold cummerbund waistband",
      "Gold heeled sandals",
      "Gold shard earrings",
      "Gold N pendant",
      "London rooftop terrace at night, lit skyline, glass railing, planters and green neon strip, green rim light",
      "Tuxedo dressing SS27 trend, hourly fashion 2026-12-12 22:00 EST, swim two-piece, gate accept 99.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.8",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate accept 99.8",
  },
  {
    id: "tuxedo-lingerie-nyc",
    name: "Tuxedo Lingerie NYC",
    img: lookTuxedoLingerieNyc,
    alt: "Kaedra on a wooden marina dock at night with moored yachts, masts, dock lights and a green neon strip behind, purple satin and lace lingerie set with black satin tuxedo lapels, green circuitry embroidery, a deep V opening with a gold clasp, a burgundy cummerbund waist sash with gold hardware and a matching purple satin bottom with black lace trim and gold hip hardware, black pointed pumps with gold detail, purple shard earrings, gold N pendant, gold bracelet, one hand in her hair and the other across her waist, legs crossed, green rim light",
    pieces: [
      "Purple satin and lace lingerie top with black satin tuxedo lapels",
      "Green circuitry embroidery along the lapels",
      "Deep V opening with a gold center clasp",
      "Burgundy cummerbund waist sash with gold hardware",
      "Matching purple satin bottom with black lace trim, green circuitry embroidery and gold hip hardware",
      "Black pointed pumps with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Wooden marina dock at night, moored yachts, masts, dock lights and green neon strip, green rim light",
      "Tuxedo dressing SS27 trend, hourly fashion 2026-12-12 22:00 EST, lingerie, gate review 70.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate review 70.0",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate review 70.0",
  },
  {
    id: "trimmings-mimic-marina",
    name: "Trimmings Mimic Marina",
    img: lookTrimmingsMimicMarina,
    alt: "Kaedra on a marina boardwalk at night with moored boats, dock lights and a green neon strip behind, black embellished dinner jacket with red beaded floral appliques and black feather trim worn open over a black lace deep V top, black tailored mini skirt with a gold front zip and gold zip pockets, black ankle-strap heels with gold detail, violet shard earrings, gold N pendant, one hand holding her lapel and the other at her side, legs crossed, green rim light",
    pieces: [
      "Black embellished dinner jacket with red beaded floral appliques",
      "Black feather trim at the shoulders, lapels and cuffs",
      "Black lace deep V top under the open jacket",
      "Black tailored mini skirt with a gold front zip and gold zip pockets",
      "Black ankle-strap heels with gold detail",
      "Violet shard earrings",
      "Gold N pendant",
      "Marina boardwalk at night, moored boats, dock lights and green neon, green rim light",
      "All the trimmings embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST, mimic, gate review 64.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; gate review 64.2",
    ],
    flaw: "deep V instead of rounded deep U; gate review 64.2",
  },
  {
    id: "trimmings-premium-dubai",
    name: "Trimmings Premium Dubai",
    img: lookTrimmingsPremiumDubai,
    alt: "Kaedra beside a Dubai glass facade at night with a lit skyline behind, purple shard-pattern NouGenAi premium tailored jacket with green circuitry traces, purple and gold beaded floral appliques, gold trim, gold buttons, a deep V opening and purple and gold fringe at the hem and cuffs, gold ankle-strap heels, gold shard earring, gold N pendant, one hand in her hair and the other at her side, legs apart, green rim light",
    pieces: [
      "Purple shard-pattern NouGenAi premium tailored jacket",
      "Green circuitry traces across the purple panels",
      "Purple and gold beaded floral appliques",
      "Gold trim and gold buttons with a deep V opening",
      "Purple and gold fringe at the hem and cuffs",
      "Gold ankle-strap heels",
      "Gold shard earring",
      "Gold N pendant",
      "Dubai glass facade at night, lit skyline behind, green rim light",
      "All the trimmings embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST, NouGenAi premium, gate review 43.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gate review 43.1",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gate review 43.1",
  },
  {
    id: "trimmings-swim-marina",
    name: "Trimmings Swim Marina",
    img: lookTrimmingsSwimMarina,
    alt: "Kaedra under a covered marina walkway in the rain at dusk with a glass railing, green neon strip, moored boats and wet pavement behind, green and black swim-style two-piece with pink and purple beaded floral appliques, pink and purple feather trim, gold trim and gold hardware, thin straps and a matching high-cut bottom, gold ankle-strap heels, gold shard earrings, gold N pendant, one arm behind her head and the other on her thigh, legs crossed, face in three-quarter turn, green rim light",
    pieces: [
      "Green and black swim-style two-piece top with thin straps",
      "Pink and purple beaded floral appliques",
      "Pink and purple feather trim under the cups and at the hip",
      "Gold trim and gold hardware at the straps and hips",
      "Matching high-cut two-piece bottom in green and black",
      "Gold ankle-strap heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Covered marina walkway in the rain at dusk, glass railing, green neon and wet pavement, green rim light",
      "All the trimmings embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST, swim two-piece, gate review 26.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 26.7",
    ],
    flaw: "hips fuller than canon 42; gate review 26.7",
  },
  {
    id: "trimmings-lingerie-nyc",
    name: "Trimmings Lingerie NYC",
    img: lookTrimmingsLingerieNyc,
    alt: "Kaedra on wet pavement beside a New York City glass facade at night with lit towers behind, purple satin lingerie set with purple lace trim, green circuitry embroidery, purple feather trim, gold charms and gold hardware, thin straps and a matching bottom with lace side panels, gold ankle-strap heels, gold shard earring, gold N pendant, both arms overhead with wrists crossed, legs crossed, green rim light",
    pieces: [
      "Purple satin lingerie top with purple lace trim",
      "Green circuitry embroidery across the cups",
      "Purple feather trim with gold charms under the cups",
      "Gold hardware at the straps and hips",
      "Matching purple satin bottom with lace side panels",
      "Gold ankle-strap heels",
      "Gold shard earring",
      "Gold N pendant",
      "New York City glass facade at night, lit towers and wet pavement behind, green rim light",
      "All the trimmings embellished SS27 trend, hourly fashion 2026-12-12 20:00 EST, lingerie, gate accept 83.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V read instead of rounded deep U; hips fuller than canon 42; gate accept 83.0",
    ],
    flaw: "deep V read instead of rounded deep U; hips fuller than canon 42; gate accept 83.0",
  },
  {
    id: "youthquake-mimic-arcade",
    name: "Youthquake Mimic Arcade",
    img: lookYouthquakeMimicArcade,
    alt: "Kaedra under a covered stone arcade at night with arches, columns, hanging lamps, green neon circuitry and a wet lamplit street behind, sleeveless ivory A-line mini dress with black side panels, a red panel down one side of the flared skirt, gold trim, a deep V neckline and gold buttons at the waist, black pointed heels with gold detail, purple shard earrings, gold N pendant, gold cuff bracelet, one hand on her hip and the other at her side, legs crossed, green rim light",
    pieces: [
      "Sleeveless ivory A-line mini dress with a flared skirt",
      "Black side panels and a red panel down one side of the skirt",
      "Deep V neckline with gold trim",
      "Gold trim at the waist with gold buttons and a gold hem line",
      "Black pointed heels with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold cuff bracelet",
      "Covered stone arcade at night, arches, columns, hanging lamps, green neon circuitry and wet street behind, green rim light",
      "Youthquake SS27 A-line trend, hourly fashion 2026-12-12 18:00 EST, mimic, gate accept 87.8",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; gate accept 87.8",
    ],
    flaw: "deep V instead of rounded deep U; gate accept 87.8",
  },
  {
    id: "youthquake-premium-boardwalk",
    name: "Youthquake Premium Boardwalk",
    img: lookYouthquakePremiumBoardwalk,
    alt: "Kaedra on a waterfront boardwalk at golden hour with railings, water, a city skyline and a suspension bridge behind, sleeveless deep purple NouGenAi premium A-line mini dress with green circuitry traces, red side panels, a rounded deep U neckline with gold trim and gold toggle closures, a gold front zip and gold zip pockets on the flared skirt, gold ankle-strap heels, gold triangle earrings, gold N pendant, one hand raised and the other on her skirt, legs crossed, green rim light",
    pieces: [
      "Sleeveless deep purple NouGenAi premium A-line mini dress with a flared skirt",
      "Green circuitry traces across the purple panels",
      "Red side panels with gold piping",
      "Rounded deep U neckline with gold trim and gold toggle closures",
      "Gold front zip and gold zip pockets on the skirt",
      "Gold ankle-strap heels",
      "Gold triangle earrings",
      "Gold N pendant",
      "Waterfront boardwalk at golden hour, railings, water, city skyline and suspension bridge behind, green rim light",
      "Youthquake SS27 A-line trend, hourly fashion 2026-12-12 18:00 EST, NouGenAi premium, gate accept 87.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of purple shard earrings; gate accept 87.5",
    ],
    flaw: "gold triangle earrings instead of purple shard earrings; gate accept 87.5",
  },
  {
    id: "youthquake-swim-pier",
    name: "Youthquake Swim Pier",
    img: lookYouthquakeSwimPier,
    alt: "Kaedra on stone steps above the water at dusk with a pier, moored boats, lanterns and green neon circuitry behind, swim-style two-piece in red and black panels with gold trim and gold hardware at the straps and hips, a deep V plunge neckline and a matching high-cut bottom, gold ankle-strap heels, gold drop earrings, gold N pendant, both arms raised overhead with wrists crossed, legs crossed, green rim light",
    pieces: [
      "Swim-style two-piece top in red and black panels",
      "Deep V plunge neckline with gold trim and gold strap hardware",
      "Matching high-cut two-piece bottom in red and black with gold hip hardware",
      "Gold ankle-strap heels",
      "Gold drop earrings",
      "Gold N pendant",
      "Stone steps above the water at dusk, pier, boats, lanterns and green neon circuitry behind, green rim light",
      "Youthquake SS27 A-line trend, hourly fashion 2026-12-12 18:00 EST, swim two-piece, gate review 34.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; deep V plunge instead of rounded deep U; gate review 34.5",
    ],
    flaw: "hips fuller than canon 42; deep V plunge instead of rounded deep U; gate review 34.5",
  },
  {
    id: "clash-mimic-tokyo",
    name: "Clash Mimic Tokyo",
    img: lookClashMimicTokyo,
    alt: "Kaedra on a wet lamplit Tokyo promenade at dusk with cherry blossom trees, street lamps and a green neon strip behind, sleeveless fitted knee-length dress clashing red and blush floral front panels with navy plaid side panels, gold trim, a rounded deep U neckline and gold bar closures down one side, red pointed heels with gold detail, purple shard earrings, gold N pendant, one hand on her hip and the other at her side, legs crossed, green rim light",
    pieces: [
      "Sleeveless fitted knee-length dress in clashing mixed patterns",
      "Red and blush floral front panels sharing the red thread",
      "Navy plaid side panels",
      "Rounded deep U neckline with gold trim",
      "Gold bar closures down one side",
      "Red pointed heels with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Wet lamplit Tokyo promenade at dusk, cherry blossom trees, street lamps and green neon, green rim light",
      "Clash-conscious mixed patterns trend, hourly fashion 2026-12-12 16:00 EST, mimic, gate 89.4 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "clash-premium-lantana",
    name: "Clash Premium Lantana",
    img: lookClashPremiumLantana,
    alt: "Kaedra on pale stone steps at Lantana Beach with dune grass, sand, ocean and a lifeguard hut behind, sleeveless fitted knee-length NouGenAi premium dress clashing purple floral panels with green circuitry traces against brown plaid panels, a rounded deep U neckline, gold buckle straps, a gold-buckled waist belt and gold hip hardware, gold ankle-strap heels, large purple shard earrings, gold N pendant, one hand on her thigh and the other at her side, legs apart on the steps",
    pieces: [
      "Sleeveless fitted knee-length NouGenAi premium dress in clashing mixed patterns",
      "Purple floral panels with green circuitry traces",
      "Brown plaid side panels",
      "Rounded deep U neckline",
      "Gold buckle straps, gold-buckled waist belt and gold hip hardware",
      "Gold ankle-strap heels",
      "Large purple shard earrings",
      "Gold N pendant",
      "Lantana Beach pale stone steps, dune grass, sand and ocean behind",
      "Clash-conscious mixed patterns trend, hourly fashion 2026-12-12 16:00 EST, NouGenAi premium, gate 98.6 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "clash-swim-nyc",
    name: "Clash Swim NYC",
    img: lookClashSwimNyc,
    alt: "Kaedra on a New York City rooftop at golden hour with the skyline, water towers and railings behind, swim-style two-piece split between red navy plaid and blush floral panels sharing the red thread, gold trim, thin gold chain straps, a rounded deep U neckline and a matching high-cut bottom with gold hip hardware, gold ankle-strap heels, purple shard earrings, gold N pendant, one hand raised into her hair and the other across her waist, legs crossed",
    pieces: [
      "Swim-style two-piece top split between red navy plaid and blush floral panels",
      "Rounded deep U neckline with gold trim and thin gold chain straps",
      "Matching high-cut two-piece bottom with gold trim and gold hip hardware",
      "Gold ankle-strap heels",
      "Purple shard earrings",
      "Gold N pendant",
      "New York City rooftop at golden hour, skyline and water towers behind",
      "Clash-conscious mixed patterns trend, hourly fashion 2026-12-12 16:00 EST, swim two-piece v2, gate review 69.4",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42; gate review 69.4",
    ],
    flaw: "hips fuller than canon 42; gate review 69.4",
  },
  {
    id: "clash-lingerie-london",
    name: "Clash Lingerie London",
    img: lookClashLingerieLondon,
    alt: "Kaedra under a covered London terrace in the rain at night with historic buildings, string lights and green neon behind, blush satin lingerie set with purple floral lace, green circuitry embroidery, a plaid underband, deep V cups and gold hardware, matching blush satin bottom with purple lace and green circuitry embroidery, black pointed heels with gold detail, purple shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Blush satin lingerie top with purple floral lace and green circuitry embroidery",
      "Deep V cups with gold hardware and a plaid underband",
      "Matching blush satin bottom with purple lace and green circuitry embroidery",
      "Gold hardware at the straps and hips",
      "Black pointed heels with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Covered London terrace in the rain at night, historic buildings, string lights and green neon, green rim light",
      "Clash-conscious mixed patterns trend, hourly fashion 2026-12-12 16:00 EST, lingerie, gate reject 32.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gate reject 32.0 face drift; deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "gate reject 32.0 face drift; deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "waftcore-mimic-penthouse",
    name: "Waftcore Mimic Penthouse",
    img: lookWaftcoreMimicPenthouse,
    alt: "Kaedra in a marble penthouse lobby at night with floor-to-ceiling windows, city lights, globe pendant lamps and green neon behind, ivory, blush pink and mint sheer chiffon floor-length gown with layered ruffled flutter sleeves, a gold-trimmed deep scoop neckline, a gold chain belt and a flowing high-low ruffled skirt, gold ankle-strap heels, violet shard drop earrings, gold N pendant, both hands raised to her collarbone, legs crossed, green rim light",
    pieces: [
      "Ivory, blush pink and mint sheer chiffon floor-length gown",
      "Layered ruffled flutter sleeves in sheer chiffon",
      "Gold-trimmed deep scoop neckline",
      "Gold chain belt with charm hardware at the waist",
      "Flowing high-low layered ruffled chiffon skirt",
      "Gold ankle-strap heels",
      "Violet shard drop earrings",
      "Gold N pendant",
      "Marble penthouse lobby at night, floor-to-ceiling windows, globe pendant lamps and green neon, green rim light",
      "Waftcore light-as-air layers SS27 trend, hourly fashion 2026-12-12 14:00 EST, mimic, gate review 67.2",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gate review 67.2",
    ],
    flaw: "gate review 67.2",
  },
  {
    id: "waftcore-premium-penthouse",
    name: "Waftcore Premium Penthouse",
    img: lookWaftcorePremiumPenthouse,
    alt: "Kaedra in a penthouse interior at night with floor-to-ceiling windows, city lights and purple velvet seating behind, shard purple sheer floor-length gown with green circuitry traces, layered costume crystal shard panels across the bodice and skirt, a deep V neckline with gold trim, gold buckle straps and a high thigh slit, gold ankle-strap heels, violet shard drop earrings, gold N pendant, one hand behind her head and the other across her waist, legs crossed, green rim light",
    pieces: [
      "Shard purple sheer floor-length gown with green circuitry traces",
      "Layered costume crystal shard panels across the bodice and skirt",
      "Deep V neckline with gold trim",
      "Gold buckle hardware at the straps and hips",
      "High thigh slit with flowing sheer skirt panels",
      "Gold ankle-strap heels",
      "Violet shard drop earrings",
      "Gold N pendant",
      "Penthouse interior at night, floor-to-ceiling windows, city lights and purple velvet seating, green rim light",
      "Waftcore light-as-air layers SS27 trend, hourly fashion 2026-12-12 14:00 EST, NouGenAi premium, gate review 62.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; costume crystal panels shelf fail; gate review 62.7",
    ],
    flaw: "deep V instead of rounded deep U; costume crystal panels shelf fail; gate review 62.7",
  },
  {
    id: "waftcore-swim-penthouse",
    name: "Waftcore Swim Penthouse",
    img: lookWaftcoreSwimPenthouse,
    alt: "Kaedra on lit stone steps on a penthouse terrace at night with planters, tropical leaves and city lights behind, ivory and mint swim-style two-piece with gold trim and deep V cups, matching high-cut bottom, sheer mint and ivory tulle wrap skirt knotted at the waist with flowing pleated panels, gold ankle-strap heels, violet shard earrings, gold N pendant, both hands behind her head, legs apart, green rim light",
    pieces: [
      "Ivory and mint swim-style two-piece top with gold trim",
      "Deep V cups with gold center hardware",
      "Matching high-cut two-piece bottom with gold trim",
      "Sheer mint and ivory tulle wrap skirt knotted at the waist",
      "Flowing pleated tulle panels to the floor",
      "Gold ankle-strap heels",
      "Violet shard earrings",
      "Gold N pendant",
      "Lit stone steps on a penthouse terrace at night, planters and city lights, green rim light",
      "Waftcore light-as-air layers SS27 trend, hourly fashion 2026-12-12 14:00 EST, swim two-piece, gate 99.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "waftcore-lingerie-penthouse",
    name: "Waftcore Lingerie Penthouse",
    img: lookWaftcoreLingeriePenthouse,
    alt: "Kaedra under a hotel porte-cochere at night with hanging lanterns, stone columns and wet pavement behind, ivory satin lingerie set with blush pink lace trim, purple circuitry embroidery, deep V cups and gold hardware, matching satin lace bottom, open sheer purple floor-length robe with blush pink lace and green circuitry embroidery, gold ankle-strap heels, gold geometric earrings, gold N pendant, one arm across her waist and the other at her side, legs crossed, green rim light",
    pieces: [
      "Ivory satin lingerie top with blush pink lace trim and purple circuitry embroidery",
      "Deep V cups with gold hardware straps and center clasp",
      "Matching ivory satin bottom with blush pink lace and gold hardware",
      "Open sheer purple floor-length robe with blush pink lace trim",
      "Green circuitry embroidery on the robe sleeves and hem",
      "Gold ankle-strap heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Hotel porte-cochere at night, hanging lanterns, stone columns and wet pavement, green rim light",
      "Waftcore light-as-air layers SS27 trend, hourly fashion 2026-12-12 14:00 EST, lingerie, gate 72.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; shard earrings missing",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; shard earrings missing",
  },
  {
    id: "statementskirt-mimic-penthouse",
    name: "Statement Skirt Mimic Penthouse",
    img: lookStatementSkirtMimicPenthouse,
    alt: "Kaedra under a hotel porte-cochere at night with stone columns, wall lanterns and green neon circuitry behind, purple fitted short-sleeve knit top with a rounded deep U neckline, cream pleated A-line midi skirt with a paper-bag belted waist, gold buckles, cream lace overlay and blue floral beadwork, purple ankle-strap heels with gold detail, violet shard earrings, gold N pendant, both hands behind her back, legs apart, green rim light",
    pieces: [
      "Purple fitted short-sleeve knit top",
      "Rounded deep U neckline",
      "Cream pleated A-line midi statement skirt with paper-bag belted waist and gold buckles",
      "Cream lace overlay with blue floral beadwork",
      "Purple ankle-strap heels with gold detail",
      "Violet shard earrings",
      "Gold N pendant",
      "Hotel porte-cochere at night, stone columns, wall lanterns and green neon circuitry, green rim light",
      "Statement skirt trend, hourly fashion 2026-12-12 12:00 EST, mimic, gate 99.4 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "statementskirt-premium-penthouse",
    name: "Statement Skirt Premium Penthouse",
    img: lookStatementSkirtPremiumPenthouse,
    alt: "Kaedra on a marina boardwalk at night with lit yachts and harbor lights behind, shard purple sleeveless fitted knit top with green circuitry traces, gold trim and a rounded deep U neckline, shard purple pleated knee-length statement skirt with green circuitry traces, translucent shard panels and gold belt hardware, gold ankle-strap heels, purple and gold shard earrings, gold N pendant, gold bracelet, one hand at her collarbone and the other at her side, legs crossed, green rim light",
    pieces: [
      "Shard purple sleeveless fitted knit top with green circuitry traces",
      "Rounded deep U neckline with gold trim",
      "Shard purple pleated knee-length statement skirt with green circuitry traces and translucent shard panels",
      "Gold belt hardware at the waist and hips",
      "Gold ankle-strap heels",
      "Purple and gold shard earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Marina boardwalk at night, lit yachts and harbor lights, green rim light",
      "Statement skirt trend, hourly fashion 2026-12-12 12:00 EST, NouGenAi premium, gate 99.8 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "statementskirt-swim-penthouse",
    name: "Statement Skirt Swim Penthouse",
    img: lookStatementSkirtSwimPenthouse,
    alt: "Kaedra in a penthouse interior at night with floor-to-ceiling windows, city lights and green neon behind, burgundy, cream and chartreuse color block knit swim-style two-piece with gold trim and a deep rounded curve between the cups, matching high-cut bottom, open cream pleated floral wrap skirt overlay with green and blue floral embroidery and a gold chain belt covering her hips, gold ankle-strap heels, gold shard earrings, gold N pendant, curly hair pulled up by both hands overhead, legs crossed, green rim light",
    pieces: [
      "Burgundy, cream and chartreuse color block knit swim-style two-piece top with gold trim",
      "Deep rounded curve between the cups",
      "Matching high-cut two-piece bottom with gold trim",
      "Open cream pleated floral wrap skirt overlay with green and blue floral embroidery and gold chain belt",
      "Gold ankle-strap heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Penthouse interior at night, floor-to-ceiling windows, city lights and green neon, green rim light",
      "Statement skirt trend, hourly fashion 2026-12-12 12:00 EST, swim two-piece, gate 95.5 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pleated wrap skirt overlay covers hips, hair curly pulled up not long wavy down",
    ],
    flaw: "pleated wrap skirt overlay covers hips, hair curly pulled up not long wavy down",
  },
  {
    id: "statementskirt-lingerie-penthouse",
    name: "Statement Skirt Lingerie Penthouse",
    img: lookStatementSkirtLingeriePenthouse,
    alt: "Kaedra on a rooftop terrace at night with a lit city skyline and glass railing behind, purple satin lingerie top with cream lace trim, green circuitry embroidery, triangle lace cups forming a V and gold hardware, burgundy pleated satin wrap skirt bottom with cream lace overlay and a gold tie belt instead of a lingerie bottom, gold ankle-strap heels, gold shard earrings, gold N pendant, one hand on her thigh and the other at her side, legs apart, green rim light",
    pieces: [
      "Purple satin lingerie top with cream lace trim and green circuitry embroidery",
      "Triangle lace cups forming a V with gold hardware",
      "Burgundy pleated satin wrap skirt bottom with cream lace overlay and gold tie belt",
      "Gold ankle-strap heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Rooftop terrace at night, lit city skyline and glass railing, green rim light",
      "Statement skirt trend, hourly fashion 2026-12-12 12:00 EST, lingerie, gate 98.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution pleated satin wrap skirt bottom not lingerie bottom, triangle V not rounded deep U",
    ],
    flaw: "garment substitution pleated satin wrap skirt bottom not lingerie bottom, triangle V not rounded deep U",
  },
  {
    id: "boldbrights-premium-penthouse",
    name: "Bold Brights Premium Penthouse",
    img: lookBoldBrightsPremiumPenthouse,
    alt: "Kaedra on a marina boardwalk at night with lit yachts, harbor lights and lanterns behind, shard purple, magenta and cobalt satin sleeveless midi dress with green circuitry traces, gold piping, a rounded deep U keyhole neckline, gold buckle hardware at the shoulders, waist and hips, gold ankle-strap heels, gold triangle shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Shard purple, magenta and cobalt satin sleeveless midi dress with green circuitry traces",
      "Rounded deep U keyhole neckline with gold piping",
      "Gold buckle hardware at the shoulders, waist and hips",
      "Fitted color block pencil midi skirt with gold piping",
      "Gold ankle-strap heels",
      "Gold triangle shard earrings",
      "Gold N pendant",
      "Marina boardwalk at night, lit yachts and harbor lanterns behind, green rim light",
      "Bold brights trend, hourly fashion 2026-12-12 10:00 EST, NouGenAi premium, gate 99.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "boldbrights-swim-penthouse",
    name: "Bold Brights Swim Penthouse",
    img: lookBoldBrightsSwimPenthouse,
    alt: "Kaedra on a wet city street at night with lit shopfronts and green neon behind, magenta, blush pink, cobalt and gold color block swim-style two-piece with deep V triangle cups, gold trim and gold buckle straps, matching high-cut bottom with gold buckle sides, gold ankle-strap heels, gold triangle shard drop earrings, gold N pendant, gold bracelet, one arm raised overhead and the other hand on her hip, legs apart, green rim light",
    pieces: [
      "Magenta, blush pink, cobalt and gold color block swim-style two-piece top",
      "Deep V triangle cups with gold trim and gold buckle straps",
      "Matching high-cut color block two-piece bottom with gold buckle sides",
      "Gold ankle-strap heels",
      "Gold triangle shard drop earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Wet city street at night, lit shopfronts and green neon behind, green rim light",
      "Bold brights trend, hourly fashion 2026-12-12 10:00 EST, swim two-piece, gate 46.7 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "boldbrights-lingerie-penthouse",
    name: "Bold Brights Lingerie Penthouse",
    img: lookBoldBrightsLingeriePenthouse,
    alt: "Kaedra in a penthouse interior at night with floor-to-ceiling windows, city lights and green circuitry neon behind, magenta satin lingerie set with purple lace trim, green circuitry embroidery and gold hardware, rounded deep U lace cups, matching satin lace bottom, purple ankle-strap heels with gold detail, gold faceted shard earrings, gold N pendant, one hand at her collarbone and the other arm extended at her side, legs apart, green rim light",
    pieces: [
      "Magenta satin lingerie top with purple lace trim and green circuitry embroidery",
      "Rounded deep U lace cups with gold hardware straps",
      "Matching magenta satin bottom with purple lace trim and green circuitry embroidery",
      "Gold hardware at the straps and hips",
      "Purple ankle-strap heels with gold detail",
      "Gold faceted shard earrings",
      "Gold N pendant",
      "Penthouse interior at night, floor-to-ceiling windows, city lights and green circuitry neon, green rim light",
      "Bold brights trend, hourly fashion 2026-12-12 10:00 EST, lingerie, gate 51.3 review, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "plaid-mimic-penthouse",
    name: "Plaid Mimic Penthouse",
    img: lookPlaidMimicPenthouse,
    alt: "Kaedra on a penthouse terrace at night with a glass railing, city lights and lit trees behind, red, green and navy tartan plaid long-sleeve shirt dress with gold buttons, a deep V neckline, a gold-buckled waistband and a pleated midi skirt, navy pointed heels with gold buckles, violet shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Red, green and navy tartan plaid long-sleeve shirt dress",
      "Deep V button-front neckline with gold buttons",
      "Gold triple-buckle waistband",
      "Pleated plaid midi skirt",
      "Navy pointed heels with gold buckles",
      "Violet shard earrings",
      "Gold N pendant",
      "Penthouse terrace at night, glass railing, city lights and lit trees, green rim light",
      "Mad for Plaid SS27 trend, Vogue spring 2027 trends, hourly fashion 2026-12-12 08:00 EST, mimic, gate 98.5 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U",
    ],
    flaw: "deep V instead of rounded deep U",
  },
  {
    id: "plaid-premium-penthouse",
    name: "Plaid Premium Penthouse",
    img: lookPlaidPremiumPenthouse,
    alt: "Kaedra under a columned penthouse entrance at night with wall lanterns, green neon and light rain behind, shard purple and burgundy plaid sleeveless midi dress with green circuitry traces, gold piping, a deep V neckline, gold buckle hardware at the shoulders and hips, gold ankle-strap heels, purple shard drop earrings, gold N pendant, one hand at her collarbone and the other across her waist, legs crossed, green rim light",
    pieces: [
      "Shard purple and burgundy plaid sleeveless midi dress with green circuitry traces",
      "Deep V neckline with gold piping",
      "Gold buckle hardware at the shoulders and hips",
      "Fitted plaid pencil midi skirt with green circuitry traces",
      "Gold ankle-strap heels",
      "Purple shard drop earrings",
      "Gold N pendant",
      "Columned penthouse entrance at night, wall lanterns, green neon and light rain, green rim light",
      "Mad for Plaid SS27 trend, Vogue spring 2027 trends, hourly fashion 2026-12-12 08:00 EST, NouGenAi premium, gate 99.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "plaid-swim-penthouse",
    name: "Plaid Swim Penthouse",
    img: lookPlaidSwimPenthouse,
    alt: "Kaedra on a penthouse rooftop terrace at night with a city skyline, lit trees and string lights behind, red, navy and green tartan plaid swim-style two-piece with deep V triangle cups, gold trim and gold chain straps, matching high-cut bottom with gold buckle sides, gold ankle-strap heels, gold geometric earrings, gold N pendant, both arms behind her back, legs apart, green rim light",
    pieces: [
      "Red, navy and green tartan plaid swim-style two-piece top",
      "Deep V triangle cups with gold trim and gold chain straps",
      "Matching high-cut plaid two-piece bottom with gold buckle sides",
      "Gold ankle-strap heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Penthouse rooftop terrace at night, city skyline, lit trees and string lights, green rim light",
      "Mad for Plaid SS27 trend, Vogue spring 2027 trends, hourly fashion 2026-12-12 08:00 EST, swim two-piece, gate 99.2 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V triangle cups instead of rounded deep U",
    ],
    flaw: "deep V triangle cups instead of rounded deep U",
  },
  {
    id: "plaid-lingerie-penthouse",
    name: "Plaid Lingerie Penthouse",
    img: lookPlaidLingeriePenthouse,
    alt: "Kaedra on lit stone steps on a penthouse terrace at night with planters, trees and city lights behind, purple and olive plaid satin lace lingerie top with green circuitry lace trim and gold hardware, a knee-length purple and olive plaid pencil skirt with gold buckle straps and purple lace hem instead of a lingerie bottom, gold ankle-strap heels, gold geometric earrings, gold N pendant, both arms at her sides, legs crossed, green rim light",
    pieces: [
      "Purple and olive plaid satin lace lingerie top with green circuitry lace trim",
      "Gold hardware straps and center clasp",
      "Knee-length purple and olive plaid pencil skirt with gold buckle straps",
      "Purple lace hem with green circuitry embroidery",
      "Gold ankle-strap heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Lit stone steps on a penthouse terrace at night, planters and city lights, green rim light",
      "Mad for Plaid SS27 trend, Vogue spring 2027 trends, hourly fashion 2026-12-12 08:00 EST, lingerie, gate 97.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution, knee-length plaid pencil skirt instead of lingerie bottom; hips fuller than canon 42",
    ],
    flaw: "garment substitution, knee-length plaid pencil skirt instead of lingerie bottom; hips fuller than canon 42",
  },
  {
    id: "drapedjersey-mimic-penthouse",
    name: "Draped Jersey Mimic Penthouse",
    img: lookDrapedJerseyMimicPenthouse,
    alt: "Kaedra on a penthouse rooftop terrace at night with city lights and warm pendant lamps behind, mango draped jersey asymmetric midi dress with a rounded deep U cowl neckline, gold buckle strap, plum and moss pleated wrap panel draped across the hip, gold ankle-strap heels, violet shard earrings, gold N pendant, both arms raised overhead, legs crossed, green rim light",
    pieces: [
      "Mango draped jersey asymmetric midi dress",
      "Rounded deep U cowl neckline with gold buckle strap",
      "Plum and moss pleated wrap panel draped across the hip",
      "Asymmetric draped hem with pleated underlayer",
      "Gold ankle-strap heels",
      "Violet shard earrings",
      "Gold N pendant",
      "Penthouse rooftop terrace at night, city lights and warm pendant lamps, green rim light",
      "Draped jersey soft drapery SS27 trend, hourly fashion 2026-12-12 06:00 EST, mimic, gate 89.7 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42 through drape volume",
    ],
    flaw: "hips fuller than canon 42 through drape volume",
  },
  {
    id: "drapedjersey-premium-penthouse",
    name: "Draped Jersey Premium Penthouse",
    img: lookDrapedJerseyPremiumPenthouse,
    alt: "Kaedra on a wet city street at night with lit shopfronts and green neon behind, shard purple draped satin floor-length dress with green circuitry traces, rounded deep U neckline with gold trim, gold buckle hardware at the shoulders and hips, pleated mango, plum and blue drape panels, high thigh slit, gold ankle-strap heels, purple shard drop earrings, gold N pendant, one hand in her hair and the other at her side, green rim light",
    pieces: [
      "Shard purple draped satin floor-length dress with green circuitry traces",
      "Rounded deep U neckline with gold trim",
      "Gold buckle hardware at the shoulders and hips",
      "Pleated mango, plum and blue draped panels",
      "High thigh slit with draped wrap skirt",
      "Gold ankle-strap heels",
      "Purple shard drop earrings",
      "Gold N pendant",
      "Wet city street at night, lit shopfronts and green neon, green rim light",
      "Draped jersey soft drapery SS27 trend, hourly fashion 2026-12-12 06:00 EST, NouGenAi premium, gate 95.9 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "drapedjersey-swim-penthouse",
    name: "Draped Jersey Swim Penthouse",
    img: lookDrapedJerseySwimPenthouse,
    alt: "Kaedra on lit stone steps on a penthouse terrace at night with a pool edge, glass doors and city skyline behind, pink and teal color block swim-style two-piece with a pointed V triangle top with gold trim and center clasp, draped jersey side panels, high-cut bottom with gold buckle straps, gold platform heels, gold geometric earrings, gold N pendant, one hand raised and the other on her thigh, green rim light",
    pieces: [
      "Pink and teal color block swim-style two-piece top",
      "Pointed V triangle top with gold trim and center clasp",
      "Draped jersey side panels at the hips",
      "Matching high-cut two-piece bottom with gold buckle straps",
      "Gold platform ankle-strap heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Penthouse terrace at night, lit stone steps, pool edge and city skyline, green rim light",
      "Draped jersey soft drapery SS27 trend, hourly fashion 2026-12-12 06:00 EST, swim two-piece, gate review 53.5",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U; hips fuller than 42; gold geometric earrings instead of shard",
    ],
    flaw: "pointed V instead of rounded deep U; hips fuller than 42; gold geometric earrings instead of shard",
  },
  {
    id: "drapedjersey-lingerie-penthouse",
    name: "Draped Jersey Lingerie Penthouse",
    img: lookDrapedJerseyLingeriePenthouse,
    alt: "Kaedra outside a lit hotel entrance at night with marble columns, wall sconces and a city street behind, plum and purple satin lace lingerie set with green circuitry embroidery, pointed V plunge lace cups with gold hardware, gold draped pleat panels at the shoulder and hip, gold ankle-strap heels, gold geometric earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Plum and purple satin lace lingerie top with green circuitry embroidery",
      "Pointed V plunge lace cups with gold hardware straps",
      "Gold draped pleat panel at the shoulder",
      "Matching satin lace bottom with gold hardware",
      "Gold draped pleat panel at the hip",
      "Gold ankle-strap heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Lit hotel entrance at night, marble columns and city street behind, green rim light",
      "Draped jersey soft drapery SS27 trend, hourly fashion 2026-12-12 06:00 EST, lingerie, gate review 59.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V plunge instead of rounded deep U; hips fuller than 42; gold geometric earrings",
    ],
    flaw: "pointed V plunge instead of rounded deep U; hips fuller than 42; gold geometric earrings",
  },
  {
    id: "crochet-mimic-palmbeach",
    name: "Crochet Mimic Palm Beach",
    img: lookCrochetMimicPalmBeach,
    alt: "Kaedra on stone steps in Palm Beach at night with palm trees and lit villas behind, cream granny square crochet floor-length dress with multicolor floral squares, short sleeves with scalloped trim and a shallow rounded scoop neckline, gold ankle-strap heels, violet shard drop earrings, gold N pendant, one hand at her collar and the other at her side, green rim light",
    pieces: [
      "Cream granny square crochet floor-length dress with multicolor floral squares",
      "Short sleeves with scalloped crochet trim",
      "Shallow rounded scoop neckline with scalloped trim",
      "Scalloped crochet hem",
      "Gold ankle-strap heels",
      "Violet shard drop earrings",
      "Gold N pendant",
      "Stone steps in Palm Beach at night, palm trees and lit villas, green rim light",
      "Crochet textures trend, hourly fashion 2026-12-12 04:00 EST, mimic, gate review 62.0",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: shallow rounded scoop not rounded deep U; hips fuller than canon 42; weak face match, gate review 62.0",
    ],
    flaw: "shallow rounded scoop not rounded deep U; hips fuller than canon 42; weak face match, gate review 62.0",
  },
  {
    id: "crochet-premium-dubai",
    name: "Crochet Premium Dubai",
    img: lookCrochetPremiumDubai,
    alt: "Kaedra on a glass terrace in Dubai in daylight with towers behind, shard purple crochet sleeveless floor-length dress with green circuitry traces, gold chain trim, pointed deep V neckline, openwork geometric crochet panels, gold buckle details and a chunky loop hem, gold ankle-strap heels, gold shard earrings, gold N pendant, one hand in her hair and the other across her waist, green rim light",
    pieces: [
      "Shard purple crochet sleeveless floor-length dress with green circuitry traces",
      "Openwork geometric crochet panels",
      "Pointed deep V neckline with gold chain trim",
      "Gold buckle details and chunky loop hem",
      "Gold ankle-strap heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Glass terrace in Dubai in daylight, towers behind, green rim light",
      "Crochet textures trend, hourly fashion 2026-12-12 04:00 EST, NouGenAi premium, gate review 26.3",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V not rounded deep U; hips fuller than canon 42; gate review 26.3",
    ],
    flaw: "pointed deep V not rounded deep U; hips fuller than canon 42; gate review 26.3",
  },
  {
    id: "crochet-swim-paris",
    name: "Crochet Swim Paris",
    img: lookCrochetSwimParis,
    alt: "Kaedra on a cobblestone quay in Paris at dusk with the river and Haussmann buildings behind, yellow, teal and periwinkle granny square crochet swim-style two-piece with a pointed triangle top on gold chain straps and a high-cut bottom with gold chain trim, gold strappy heels, gold shard earrings, gold N pendant, one hand on her hip and the other on her thigh, legs crossed, green rim light",
    pieces: [
      "Yellow, teal and periwinkle granny square crochet swim-style two-piece top",
      "Pointed triangle top with gold chain straps and gold trim",
      "Matching high-cut crochet two-piece bottom with gold chain trim",
      "Gold strappy heels",
      "Gold shard earrings",
      "Gold N pendant",
      "Cobblestone quay in Paris at dusk, river and Haussmann buildings behind, green rim light",
      "Crochet textures trend, hourly fashion 2026-12-12 04:00 EST, swim two-piece, gate review 67.1",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed triangle V not rounded deep U; hips fuller than canon 42; gate review 67.1",
    ],
    flaw: "pointed triangle V not rounded deep U; hips fuller than canon 42; gate review 67.1",
  },
  {
    id: "crochet-lingerie-dc",
    name: "Crochet Lingerie DC",
    img: lookCrochetLingerieDc,
    alt: "Kaedra in a waist-up frame in a Washington DC lounge at night with city lights and a green neon curve behind, deep purple satin camisole top with purple lace trim and a pointed center lace V neckline, thin straps with gold hardware, violet shard drop earrings, gold N pendant, both hands behind her head, bottom not visible, green rim light",
    pieces: [
      "Deep purple satin camisole top",
      "Purple lace trim with a pointed center lace V neckline",
      "Thin straps with gold hardware",
      "Violet shard drop earrings",
      "Gold N pendant",
      "Washington DC lounge at night, city lights and green neon curve behind, green rim light",
      "Waist-up framing, bottom not visible",
      "Crochet textures trend, hourly fashion 2026-12-12 04:00 EST, lingerie waist-up rotation, gate accept 98.7",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: waist-up framing; pointed center lace V not rounded deep U; crochet motif weak; gate accept 98.7",
    ],
    flaw: "waist-up framing; pointed center lace V not rounded deep U; crochet motif weak; gate accept 98.7",
  },
  {
    id: "aquatic-mimic-london",
    name: "Aquatic Mimic London",
    img: lookAquaticMimicLondon,
    alt: "Kaedra on a wet London riverside promenade at night with street lamps and a river railing behind, cerulean blue and pearl aqua satin color block sleeveless midi dress with a rounded deep U neckline, gold chain trim at the shoulders, gold buckle details at the hips and green piping, gold pointed heels, violet shard earrings, gold N pendant, both hands behind her head, legs crossed, green rim light",
    pieces: [
      "Cerulean blue and pearl aqua satin color block sleeveless midi dress",
      "Rounded deep U neckline with green piping",
      "Gold chain trim at the shoulders",
      "Gold buckle details at the hips",
      "Gold pointed heels",
      "Violet shard earrings",
      "Gold N pendant",
      "Wet London riverside promenade at night, street lamps and river railing, green rim light",
      "Aquatic blue-green trend, hourly fashion 2026-12-12 02:00 EST, mimic, gate 99.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42 against the 27 waist",
    ],
    flaw: "hips fuller than canon 42 against the 27 waist",
  },
  {
    id: "aquatic-premium-nyc",
    name: "Aquatic Premium NYC",
    img: lookAquaticPremiumNyc,
    alt: "Kaedra on a New York City street at night beside a glass facade with lit skyscrapers and a yellow cab behind, shard purple satin long-sleeve floor-length gown with green circuitry traces, aqua and teal geometric shard panels with gold trim, pointed deep V neckline, gold front zip and high front slit, gold pointed heels, purple shard earrings, gold N pendant, hands behind her back",
    pieces: [
      "Shard purple satin long-sleeve floor-length gown with green circuitry traces",
      "Aqua and teal geometric shard panels with gold trim",
      "Pointed deep V neckline",
      "Gold front zip, gold hardware and high front slit",
      "Gold pointed heels",
      "Purple shard earrings",
      "Gold N pendant",
      "New York City street at night, glass facade, lit skyscrapers and yellow cab, green rim light",
      "Aquatic blue-green trend, hourly fashion 2026-12-12 02:00 EST, NouGenAi premium, gate 99.4 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "pointed deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "aquatic-swim-miami",
    name: "Aquatic Swim Miami",
    img: lookAquaticSwimMiami,
    alt: "Kaedra under a covered Miami arcade at night with stone columns, hanging bulbs and green neon behind, cerulean blue and pearl aqua swim-style two-piece with a triangle cup top with gold trim and a high-cut bottom with gold buckle straps at the hips, gold strappy heels, gold triangle earrings, gold N pendant, gold bracelet, wide stance with arms at her sides, green rim light",
    pieces: [
      "Cerulean blue and pearl aqua swim-style two-piece top",
      "Triangle cup top with thin straps and gold trim",
      "Matching high-cut two-piece bottom with gold buckle straps at the hips",
      "Gold strappy heels",
      "Gold triangle earrings",
      "Gold N pendant and gold bracelet",
      "Covered Miami arcade at night, stone columns, hanging bulbs and green neon, green rim light",
      "Aquatic blue-green trend, hourly fashion 2026-12-12 02:00 EST, swim two-piece, gate 82.5 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: triangle cup instead of rounded deep U; gold triangle earrings instead of shard earrings; hips fuller than canon 42",
    ],
    flaw: "triangle cup instead of rounded deep U; gold triangle earrings instead of shard earrings; hips fuller than canon 42",
  },
  {
    id: "aquatic-lingerie-dubai",
    name: "Aquatic Lingerie Dubai",
    img: lookAquaticLingerieDubai,
    alt: "Kaedra in a waist-up frame in a Dubai plaza in daylight open shade with palm trees and towers behind, pearl aqua and cerulean blue satin camisole top with lucite green scalloped lace trim, blue lace side panels, thin straps with gold hardware and a scalloped lace center point at the neckline, clear crystal shard earrings, gold N pendant, bottom not visible",
    pieces: [
      "Pearl aqua and cerulean blue satin camisole top",
      "Lucite green scalloped lace trim with a center lace point",
      "Blue lace side panels",
      "Thin straps with gold hardware",
      "Clear crystal shard earrings",
      "Gold N pendant",
      "Dubai plaza in daylight open shade, palm trees and towers behind",
      "Waist-up framing, bottom not visible",
      "Aquatic blue-green trend, hourly fashion 2026-12-12 02:00 EST, lingerie waist-up rotation, gate 98.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: scalloped lace center point reads deep V instead of rounded deep U",
    ],
    flaw: "scalloped lace center point reads deep V instead of rounded deep U",
  },
  {
    id: "ornate-mimic-dubai",
    name: "Ornate Mimic Dubai",
    img: lookOrnateMimicDubai,
    alt: "Kaedra on a palm-lined promenade in Dubai in daylight, vivid magenta satin floor-length dress with cap sleeves, rounded deep U neckline, gold embroidery and orange beaded floral applique, gold buckle details at the waist and hips, gold heeled sandals, violet shard earrings, gold N pendant, one arm raised overhead",
    pieces: [
      "Vivid magenta satin floor-length fitted dress with cap sleeves",
      "Rounded deep U neckline with gold embroidery",
      "Orange beaded floral applique with gold leaf embroidery",
      "Gold buckle details at the waist and hips",
      "Gold heeled sandals",
      "Violet shard earrings",
      "Gold N pendant",
      "Palm-lined promenade in Dubai in daylight",
      "Ornate embellished trend, hourly fashion 2026-12-12 00:00 EST, mimic, gate 87.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "ornate-premium-miami",
    name: "Ornate Premium Miami",
    img: lookOrnatePremiumMiami,
    alt: "Kaedra on a wet Miami street at night with neon shopfronts and palm trees behind, shard purple satin gown with green circuitry traces, gold embroidery and gold hardware, geometric shard panels at the shoulders and hips, deep V neckline, high slit, gold pointed heels, purple shard earrings, gold N pendant, green rim light",
    pieces: [
      "Shard purple satin gown with green circuitry traces",
      "Gold embroidery and gold hardware",
      "Geometric shard panels at the shoulders, hips and hem",
      "Deep V neckline and high slit",
      "Gold pointed heels",
      "Purple shard earrings",
      "Gold N pendant",
      "Wet Miami street at night, neon shopfronts and palm trees, green rim light",
      "Ornate embellished trend, hourly fashion 2026-12-12 00:00 EST, NouGenAi premium, gate 50.4 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "ornate-swim-london",
    name: "Ornate Swim London",
    img: lookOrnateSwimLondon,
    alt: "Kaedra on a wet London street at night with lit shopfronts and a street lamp behind, magenta and orange swim-style two-piece with gold embroidery and floral applique, pointed V triangle top, high-cut bottom with gold hardware straps, gold strappy heels, thin gold dangle earrings, gold N pendant, green neon rim light",
    pieces: [
      "Magenta and orange swim-style two-piece top",
      "Pointed V triangle top with thin gold straps",
      "Gold embroidery and orange floral applique",
      "Matching high-cut two-piece bottom with gold hardware straps",
      "Gold strappy heels",
      "Thin gold dangle earrings",
      "Gold N pendant",
      "Wet London street at night, lit shopfronts and street lamp, green neon rim light",
      "Ornate embellished trend, hourly fashion 2026-12-12 00:00 EST, swim two-piece, gate 87.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U; shard earrings missing; hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U; shard earrings missing; hips fuller than canon 42",
  },
  {
    id: "ornate-lingerie-nyc",
    name: "Ornate Lingerie NYC",
    img: lookOrnateLingerieNyc,
    alt: "Kaedra in a waist-up frame against a New York City night skyline with green circuitry glow, deep shard purple and magenta satin camisole top with ornate gold embroidery, beaded floral applique, lace trim, thin straps with gold hardware, pointed deep V sweetheart neckline, gold shard earrings, gold N pendant, bottom not visible",
    pieces: [
      "Deep shard purple and magenta satin camisole top",
      "Ornate gold embroidery with beaded floral applique",
      "Lace trim and thin straps with gold hardware",
      "Pointed deep V sweetheart neckline",
      "Gold shard earrings",
      "Gold N pendant",
      "New York City night skyline, green circuitry glow, warm gold rim light",
      "Waist-up framing, bottom not visible",
      "Ornate embellished trend, hourly fashion 2026-12-12 00:00 EST, lingerie, gate 99.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V sweetheart instead of rounded deep U; waist-up framing, bottom not visible",
    ],
    flaw: "pointed deep V sweetheart instead of rounded deep U; waist-up framing, bottom not visible",
  },
  {
    id: "equestrian-mimic-miami",
    name: "Equestrian Mimic Miami",
    img: lookEquestrianMimicMiami,
    alt: "Kaedra in front of a rain-streaked glass facade in Miami at night with city lights and palm trees behind, cognac leather riding jacket with brass hardware over a cream fitted top with a deep V neckline, chocolate tailored trousers tucked into tall dark riding boots, plaid countryside scarf over one shoulder, purple shard earrings, gold N pendant, green neon rim light",
    pieces: [
      "Cognac leather riding jacket with brass hardware",
      "Cream fitted top with deep V neckline",
      "Chocolate tailored trousers tucked into tall dark riding boots",
      "Plaid countryside scarf over one shoulder",
      "Purple shard earrings",
      "Gold N pendant",
      "Rain-streaked glass facade in Miami at night, city lights and palm trees, green neon rim light",
      "Equestrian coded SS27 trend (Tasoni SS27 Runway Report, JW Anderson, Marie Adam-Leenaerdt and Loewe riding jackets, leather, boots and countryside textiles), hourly fashion 2026-12-11 22:00 EST, mimic, gate 98.2 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42",
  },
  {
    id: "equestrian-premium-nyc",
    name: "Equestrian Premium NYC",
    img: lookEquestrianPremiumNyc,
    alt: "Kaedra under a lantern-lit stone arcade in New York City at night with a wet street and lit shopfronts behind, shard purple tailored riding jacket with green circuitry traces, gold trim and bit hardware, deep V jacket opening, matching purple trousers with gold piping, tall black riding boots with gold buckles, purple shard drop earrings, gold N pendant, green rim light",
    pieces: [
      "Shard purple tailored riding jacket with green circuitry traces",
      "Gold trim and bit hardware",
      "Deep V jacket opening",
      "Matching purple trousers with gold piping",
      "Tall black riding boots with gold buckles",
      "Purple shard drop earrings",
      "Gold N pendant",
      "Lantern-lit stone arcade in New York City at night, wet street and lit shopfronts, green rim light",
      "Equestrian coded SS27 trend (Tasoni SS27 Runway Report, JW Anderson, Marie Adam-Leenaerdt and Loewe riding jackets, leather, boots and countryside textiles), hourly fashion 2026-12-11 22:00 EST, NouGenAi premium, gate 99.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U",
    ],
    flaw: "deep V instead of rounded deep U",
  },
  {
    id: "equestrian-swim-dubai",
    name: "Equestrian Swim Dubai",
    img: lookEquestrianSwimDubai,
    alt: "Kaedra on a palm-lined street in Dubai at golden hour, cognac and brown color block swim-style two-piece with brass bit hardware at the strap, center and hips, deep V triangle top, high-cut leg, gold strappy heels, gold geometric earrings, gold N pendant",
    pieces: [
      "Cognac and brown color block swim-style two-piece top",
      "Deep V triangle top with thin straps",
      "Brass bit hardware at strap, center and hips",
      "Matching high-cut two-piece bottom",
      "Gold strappy heels",
      "Gold geometric earrings",
      "Gold N pendant",
      "Palm-lined street in Dubai at golden hour",
      "Equestrian coded SS27 trend (Tasoni SS27 Runway Report, JW Anderson, Marie Adam-Leenaerdt and Loewe riding jackets, leather, boots and countryside textiles), hourly fashion 2026-12-11 22:00 EST, swim two-piece, gate 77.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V triangle top instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of purple shard earrings",
    ],
    flaw: "deep V triangle top instead of rounded deep U; hips fuller than canon 42; gold geometric earrings instead of purple shard earrings",
  },
  {
    id: "equestrian-lingerie-london",
    name: "Equestrian Lingerie London",
    img: lookEquestrianLingerieLondon,
    alt: "Kaedra in a waist-up frame outside a lit London hotel entrance at night in the rain, shard purple satin and black lace lingerie top with cognac leather straps and brass bit hardware at the center, deep V sweetheart neckline, gold triangle drop earrings, gold N pendant, green rim light, bottom not visible",
    pieces: [
      "Shard purple satin and black lace lingerie top",
      "Cognac leather straps with brass bit hardware at the center",
      "Deep V sweetheart neckline",
      "Gold triangle drop earrings",
      "Gold N pendant",
      "Lit London hotel entrance at night in the rain, green rim light",
      "Waist-up framing, bottom not visible",
      "Equestrian coded SS27 trend (Tasoni SS27 Runway Report, JW Anderson, Marie Adam-Leenaerdt and Loewe riding jackets, leather, boots and countryside textiles), hourly fashion 2026-12-11 22:00 EST, lingerie, gate 99.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V sweetheart instead of rounded deep U; gold triangle drop earrings instead of shard earrings; waist-up framing, bottom not visible",
    ],
    flaw: "deep V sweetheart instead of rounded deep U; gold triangle drop earrings instead of shard earrings; waist-up framing, bottom not visible",
  },
  {
    id: "peplum-mimic-dc",
    name: "Peplum Mimic DC",
    img: lookPeplumMimicDc,
    alt: "Kaedra on a Washington DC rooftop at night with the lit skyline and monuments behind, burnt orange tailored peplum jacket with gold trim and a dramatic flared peplum over a matching bustier and slim trousers, gold heels, large faceted violet shard drop earrings, gold N pendant, green neon rim light",
    pieces: [
      "Burnt orange tailored peplum jacket with gold trim and dramatic flared peplum",
      "Matching bustier top with deep plunge neckline",
      "Matching slim trousers with dark side stripe",
      "Gold buckle hardware and gold bracelet",
      "Gold pointed heels",
      "Large faceted violet shard drop earrings",
      "Gold N pendant",
      "Washington DC rooftop at night, lit skyline and monuments, green neon rim light",
      "Unexpected Peplums trend, architectural peplum SS27, hourly fashion 2026-12-11 20:00 EST, mimic, gate 47.1 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V/U hybrid instead of rounded deep U; large faceted violet shard drop earrings instead of small studs; hips fuller than 42 through peplum volume",
    ],
    flaw: "deep V/U hybrid instead of rounded deep U; large faceted violet shard drop earrings instead of small studs; hips fuller than 42 through peplum volume",
  },
  {
    id: "peplum-premium-palmbeach",
    name: "Peplum Premium Palm Beach",
    img: lookPeplumPremiumPalmBeach,
    alt: "Kaedra under a Palm Beach arcade at night with lanterns and lit shopfronts, hands behind her head, shard purple satin peplum jacket with green circuitry traces, gold trim and angular flared peplum over brown trousers, deep V neckline, large gold triangle drop earrings, gold N pendant, green rim light",
    pieces: [
      "Shard purple satin peplum jacket with green circuitry traces and gold trim",
      "Angular flared peplum with gold buckle hardware",
      "Deep V neckline over black top",
      "Brown slim trousers with gold buckle belt",
      "Large gold triangle drop earrings",
      "Gold N pendant",
      "Palm Beach arcade at night, lanterns and lit shopfronts, green rim light",
      "Unexpected Peplums trend, architectural peplum SS27, hourly fashion 2026-12-11 20:00 EST, NouGenAi premium, gate 98.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; large gold triangle drop earrings; hips fuller than 42 through peplum volume",
    ],
    flaw: "deep V instead of rounded deep U; large gold triangle drop earrings; hips fuller than 42 through peplum volume",
  },
  {
    id: "peplum-swim-tokyo",
    name: "Peplum Swim Tokyo",
    img: lookPeplumSwimTokyo,
    alt: "Kaedra in a wide stance on a palm-lined Tokyo street in daylight, burnt orange and peach swim-style two-piece with corseted peplum top, flared peplum waist with gold trim and high-cut bottom, gold strappy heels, gold triangular hoop earrings, gold N pendant",
    pieces: [
      "Burnt orange and peach corseted peplum swim-style two-piece top",
      "Flared peplum waist with gold trim and gold buckle hardware",
      "Rounded deep U neckline",
      "Matching high-cut two-piece bottom with gold buckles",
      "Gold strappy heels",
      "Gold triangular hoop earrings",
      "Gold N pendant",
      "Palm-lined Tokyo street in daylight",
      "Unexpected Peplums trend, architectural peplum SS27, hourly fashion 2026-12-11 20:00 EST, swim two-piece, gate 88.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangular hoops/drops instead of shard earrings",
    ],
    flaw: "gold triangular hoops/drops instead of shard earrings",
  },
  {
    id: "peplum-lingerie-london",
    name: "Peplum Lingerie London",
    img: lookPeplumLingerieLondon,
    alt: "Kaedra on a London riverside pavement at night with lit buildings and a street lamp, shard purple satin and lace lingerie set with corseted peplum top, green circuitry embroidery, gold trim and lace peplum hem, matching bottom, purple pointed heels, large faceted shard drop earrings, gold N pendant, green rim light",
    pieces: [
      "Shard purple satin and lace corseted peplum lingerie top",
      "Green circuitry embroidery and gold trim",
      "Lace peplum hem with gold hardware",
      "Deep V/sweetheart plunge neckline",
      "Matching purple lace-trimmed bottom",
      "Purple pointed heels with gold hardware",
      "Large faceted shard drop earrings",
      "Gold N pendant",
      "London riverside pavement at night, lit buildings, green rim light",
      "Unexpected Peplums trend, architectural peplum SS27, hourly fashion 2026-12-11 20:00 EST, lingerie, gate 68.7 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V/sweetheart plunge instead of rounded deep U; large faceted shard drop earrings; hips and thighs fuller than 42",
    ],
    flaw: "deep V/sweetheart plunge instead of rounded deep U; large faceted shard drop earrings; hips and thighs fuller than 42",
  },
  {
    id: "polkadot-mimic-lantana",
    name: "Polka Dot Mimic Lantana",
    img: lookPolkadotMimicLantana,
    alt: "Kaedra under a covered boardwalk in Lantana at dusk with string lights and the beach behind, black fit-and-flare midi dress with ivory coin polka dots, pointed deep V neckline, gold buckle details at the waist, black pointed pumps with gold bows, gold triangle drop earrings, gold N pendant, green neon rim light",
    pieces: [
      "Black fit-and-flare midi dress with ivory coin polka dots",
      "Pointed deep V neckline",
      "Gold buckle details at the waist",
      "Black pointed pumps with gold bows",
      "Gold triangle drop earrings",
      "Gold N pendant",
      "Covered boardwalk in Lantana at dusk, string lights, beach behind",
      "Polka dots trend, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher), hourly fashion 2026-12-11 18:00 EST, mimic, gate 55.7 review (embed 37.7, geometry 97.8)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed deep V instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
    ],
    flaw: "pointed deep V instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
  },
  {
    id: "polkadot-premium-london",
    name: "Polka Dot Premium London",
    img: lookPolkadotPremiumLondon,
    alt: "Kaedra on a wet London street at night with lit shopfronts behind, coordinated two-piece set in shard purple satin with green circuitry dot panels and gold trim, bustier crop top and wide-leg trousers, gold strappy heels, purple and gold shard-style earrings, gold N pendant, green rim light",
    pieces: [
      "Shard purple satin bustier crop top with green circuitry dot panels",
      "Matching wide-leg trousers with green circuitry traces and gold trim",
      "Gold hardware and buckles",
      "Gold strappy heels",
      "Purple and gold shard-style earrings",
      "Gold N pendant",
      "Wet London street at night, lit shopfronts",
      "Polka dots trend, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher), hourly fashion 2026-12-11 18:00 EST, NouGenAi premium v2, gate 54.1 review (embed 36.4, geometry 95.6)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution, coordinated two-piece set instead of the premium dress build",
    ],
    flaw: "garment substitution, coordinated two-piece set instead of the premium dress build",
  },
  {
    id: "polkadot-swim-nyc",
    name: "Polka Dot Swim NYC",
    img: lookPolkadotSwimNyc,
    alt: "Kaedra on a waterfront promenade in New York City at night with skyline lights and a bridge behind, black and ivory coin polka dot swim-style two-piece with burgundy panels and gold trim, high-cut leg, black strappy heels, gold triangle drop earrings, gold N pendant, green neon rim light",
    pieces: [
      "Black and ivory coin polka dot swim-style two-piece top with burgundy panels",
      "Gold trim and hardware",
      "Matching high-cut two-piece bottom, burgundy and black polka dot panels",
      "Black strappy heels",
      "Gold triangle drop earrings",
      "Gold N pendant",
      "Waterfront promenade in New York City at night, skyline and bridge lights",
      "Polka dots trend, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher), hourly fashion 2026-12-11 18:00 EST, swim two-piece, gate 85.0 accept (embed 81.0, geometry 94.4)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
    ],
    flaw: "pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
  },
  {
    id: "polkadot-lingerie-tokyo",
    name: "Polka Dot Lingerie Tokyo",
    img: lookPolkadotLingerieTokyo,
    alt: "Kaedra on a rooftop terrace in Tokyo in daylight with the city skyline behind, ivory and black polka dot lace and satin lingerie set with purple satin panels, green circuitry embroidery and gold hardware, gold strappy heels, gold triangle drop earrings, gold N pendant",
    pieces: [
      "Ivory and black polka dot lace and satin lingerie set",
      "Purple satin panels with green circuitry embroidery",
      "Black and ivory lace trim",
      "Gold hardware",
      "Gold strappy heels",
      "Gold triangle drop earrings",
      "Gold N pendant",
      "Rooftop terrace in Tokyo in daylight, city skyline",
      "Polka dots trend, leading statement print FW26/27, black and ivory coin dots (WGSN catwalk confirmations Mar 20 2026 via Pouted and Noor Magazine, FASHION Magazine fall 2026 runway review Jul 23 2026; Dior, Dolce and Gabbana, Off-White, Jacquemus, Carolina Herrera, Miu Miu, Tanner Fletcher), hourly fashion 2026-12-11 18:00 EST, lingerie, gate 39.0 review (embed 15.4, geometry 94.3)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle drop earrings instead of shard earrings",
    ],
    flaw: "gold triangle drop earrings instead of shard earrings",
  },
  {
    id: "metallic-mimic-paris",
    name: "Metallic Mimic Paris",
    img: lookMetallicMimicParis,
    alt: "Kaedra on a marina boardwalk in Paris at night with boat and dock lights behind, foil-gold crinkled leather trench coat with self-belt over an espresso fine-rib knit polo and raw indigo straight-leg jeans, chocolate suede loafers, gold hoops, gold N pendant, green circuitry rim light",
    pieces: [
      "Foil-gold crinkled leather trench coat with self-belt",
      "Espresso fine-rib knit polo",
      "Raw indigo straight-leg jeans",
      "Chocolate suede loafers",
      "Gold hardware",
      "Gold hoops",
      "Gold N pendant",
      "Marina boardwalk in Paris at night, boat and dock lights",
      "Metallic Outfits trend, winter 2026/27 into SS27 (Hackshion Metallic Outfits 2027, updated 12 days before Dec 11, corroborated by Fashion United PFW SS27 Saint Laurent gold, Dior silver, Balmain silver, and Milano Fashion World statement jewellery and metallics AW26-27), hourly fashion 2026-12-11 17:43 EST, mimic, gate 53.9 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V on the knit polo instead of rounded deep U; gold hoops instead of shard earrings",
    ],
    flaw: "pointed V on the knit polo instead of rounded deep U; gold hoops instead of shard earrings",
  },
  {
    id: "metallic-premium-lakeworth",
    name: "Metallic Premium Lake Worth",
    img: lookMetallicPremiumLakeWorth,
    alt: "Kaedra on Lake Worth Pier at blue hour under a deep blue twilight sky, shard purple satin trench re-cut with green circuitry traces and gold hardware, gold N pendant, faceted shard-style earrings, green rim light",
    pieces: [
      "Shard purple satin trench with green circuitry traces",
      "Gold hardware",
      "Faceted shard-style earrings",
      "Gold N pendant",
      "Lake Worth Pier at blue hour, Small Craft Advisory, covered staging",
      "Metallic Outfits trend, winter 2026/27 into SS27 (Hackshion Metallic Outfits 2027, updated 12 days before Dec 11, corroborated by Fashion United PFW SS27 Saint Laurent gold, Dior silver, Balmain silver, and Milano Fashion World statement jewellery and metallics AW26-27), hourly fashion 2026-12-11 17:43 EST, NouGenAi premium, gate 97.2 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "metallic-swim-tokyo",
    name: "Metallic Swim Tokyo",
    img: lookMetallicSwimTokyo,
    alt: "Kaedra in open shade at the edge of a sunlit plaza in Tokyo in daylight, liquid gold and silver metallic swim-style two-piece with thin straps and high-cut leg, gold triangle drop earrings, gold N pendant, green rim separation",
    pieces: [
      "Liquid gold and silver metallic swim-style two-piece top",
      "Thin straps, high-cut leg",
      "Matching metallic two-piece bottom with gold trim",
      "Gold triangle drop earrings",
      "Gold N pendant",
      "Open shade plaza in Tokyo in daylight",
      "Metallic Outfits trend, winter 2026/27 into SS27 (Hackshion Metallic Outfits 2027, updated 12 days before Dec 11, corroborated by Fashion United PFW SS27 Saint Laurent gold, Dior silver, Balmain silver, and Milano Fashion World statement jewellery and metallics AW26-27), hourly fashion 2026-12-11 17:43 EST, swim two-piece v2, gate 98.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
    ],
    flaw: "pointed V where the cups meet at the center join instead of rounded deep U; gold triangle drop earrings instead of shard earrings",
  },
  {
    id: "metallic-lingerie-dc",
    name: "Metallic Lingerie DC",
    img: lookMetallicLingerieDc,
    alt: "Kaedra beside a glass facade in Washington DC at night reflecting street and venue lights, liquid silver and champagne gold lace and satin lingerie set with gold lace and gold hardware, rounded deep U neckline, faceted shard-style earrings, gold N pendant",
    pieces: [
      "Liquid silver and champagne gold lace and satin lingerie set",
      "Gold lace with green circuitry embroidery",
      "Gold hardware",
      "Rounded deep U neckline with lace trim",
      "Faceted shard-style earrings",
      "Gold N pendant",
      "Glass facade in Washington DC at night",
      "Metallic Outfits trend, winter 2026/27 into SS27 (Hackshion Metallic Outfits 2027, updated 12 days before Dec 11, corroborated by Fashion United PFW SS27 Saint Laurent gold, Dior silver, Balmain silver, and Milano Fashion World statement jewellery and metallics AW26-27), hourly fashion 2026-12-11 17:43 EST, lingerie, gate 81.3 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "purplehues-mimic-dubai",
    name: "Purple Hues Mimic Dubai",
    img: lookPurpleHuesMimicDubai,
    alt: "Kaedra under a covered arcade in Dubai at night with lanterns and arches, electric violet tailored blazer with gold trim over a royal purple satin top and matching wide-leg trousers, hand in hair and hand on thigh, stride, gold triangle earrings, gold N pendant, gold heels, green circuitry neon at the arch",
    pieces: [
      "Electric violet tailored blazer with gold trim",
      "Royal purple satin top",
      "Matching wide-leg trousers",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold heels",
      "Covered arcade in Dubai at night, lanterns and arches, green circuitry neon at the arch",
      "Purple Hues trend, winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends, updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France), hourly fashion 2026-12-11 17:00 EST, mimic v2, gate 29.4 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; gold triangle earrings instead of shard earrings",
    ],
    flaw: "deep V instead of rounded deep U; gold triangle earrings instead of shard earrings",
  },
  {
    id: "purplehues-premium-palmbeach",
    name: "Purple Hues Premium Palm Beach",
    img: lookPurpleHuesPremiumPalmBeach,
    alt: "Kaedra on the Palm Beach Island waterfront at golden hour, purple shard dress with green circuitry panels and gold hardware, deep V neckline, arms behind back, contrapposto, gold triangle earrings, gold N pendant, gold heels, sun glitter on the water",
    pieces: [
      "Purple shard dress with green circuitry panels",
      "Gold hardware",
      "Deep V neckline",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold heels",
      "Palm Beach Island waterfront at golden hour, sun glitter on the water",
      "Purple Hues trend, winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends, updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France), hourly fashion 2026-12-11 17:00 EST, NouGenAi premium v2, gate 69.7 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gold triangle earrings instead of shard earrings",
  },
  {
    id: "purplehues-swim-dc",
    name: "Purple Hues Swim DC",
    img: lookPurpleHuesSwimDc,
    alt: "Kaedra beside still water in Washington DC at blue hour, purple swim-style two-piece with gold trim, rounded deep U neckline, thin straps, high-cut leg, arms crossed, wide stance, gold triangle earrings, gold N pendant, gold heels",
    pieces: [
      "Purple swim-style two-piece top with gold trim",
      "Rounded deep U neckline with thin straps",
      "Matching high-cut leg bottom with gold trim",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold heels",
      "Beside still water in Washington DC at blue hour",
      "Purple Hues trend, winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends, updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France), hourly fashion 2026-12-11 17:00 EST, swim two-piece v2, gate 62.1 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips much fuller than canon 42; gold triangle earrings instead of shard earrings",
    ],
    flaw: "hips much fuller than canon 42; gold triangle earrings instead of shard earrings",
  },
  {
    id: "purplehues-lingerie-paris",
    name: "Purple Hues Lingerie Paris",
    img: lookPurpleHuesLingerieParis,
    alt: "Kaedra beside a glass facade in Paris at night, deep royal purple lace and satin lingerie set with electric violet lace and green circuitry embroidery, gold hardware, arms overhead, stride, gold triangle earrings, gold N pendant, gold heels, Eiffel Tower behind",
    pieces: [
      "Deep royal purple lace and satin lingerie set",
      "Electric violet lace with green circuitry embroidery",
      "Gold hardware",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold heels",
      "Glass facade in Paris at night, Eiffel Tower behind",
      "Purple Hues trend, winter 2026/27 (Care and Cream 9 Key Winter 2026-2027 Fashion Trends, updated 2026-12-06, citing Area, Ferragamo, Balenciaga and Vogue France), hourly fashion 2026-12-11 17:00 EST, lingerie, gate 33.0 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed center neckline not rounded deep U; hips fuller than canon 42; skin glossy",
    ],
    flaw: "pointed center neckline not rounded deep U; hips fuller than canon 42; skin glossy",
  },
  {
    id: "doubledenim-premium-nyc",
    name: "Double Denim Premium NYC",
    img: lookDoubleDenimPremiumNyc,
    alt: "Kaedra standing on a New York City rooftop at golden hour with the skyline, water towers and planters behind her, both arms raised overhead and legs crossed, wearing a cropped dark denim jacket with purple geometric shard panels, green circuitry lines and gold hardware over a purple shard corset top with green circuitry trim and a deep V neckline, high-waist dark denim shorts with gold hardware and a purple shard panel down one hip, gold angular earrings, a gold N pendant, a gold bracelet and gold heels",
    pieces: [
      "Cropped dark denim jacket with purple geometric shard panels",
      "Green circuitry lines and gold hardware",
      "Purple shard corset top with green circuitry trim and a deep V neckline",
      "High-waist dark denim shorts with gold hardware and a purple shard panel down one hip",
      "Gold angular earrings",
      "Gold N pendant",
      "Gold bracelet and gold heels",
      "New York City rooftop at golden hour, skyline, water towers and planters",
      "Double denim trend (JCPenney Best Winter-to-Spring 2027 Looks), hourly fashion 2026-12-11 16:00 EST, NouGenAi premium v2, gate 99.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; gold angular earrings instead of shard earrings",
    ],
    flaw: "deep V instead of rounded deep U; gold angular earrings instead of shard earrings",
  },
  {
    id: "doubledenim-swim-miami",
    name: "Double Denim Swim Miami",
    img: lookDoubleDenimSwimMiami,
    alt: "Kaedra standing on stone steps at Miami Beach in daylight with palm trees, sand, the ocean and beachfront buildings behind her, arms relaxed at her sides with one hand resting on her thigh, wearing a patchwork denim swim-style two-piece in teal, blue and tan panels with gold piping, gold chain straps and gold buckle hardware and a deep V neckline, gold angular earrings, a gold N pendant and gold strappy heels",
    pieces: [
      "Patchwork denim swim-style two-piece top in teal, blue and tan panels",
      "Deep V neckline with gold piping and gold chain straps",
      "Matching patchwork denim bottom with gold piping and gold buckle hardware",
      "Gold angular earrings",
      "Gold N pendant",
      "Gold strappy heels",
      "Miami Beach stone steps in daylight, palm trees, sand, ocean and beachfront buildings",
      "Double denim trend (JCPenney Best Winter-to-Spring 2027 Looks), hourly fashion 2026-12-11 16:00 EST, swim two-piece v2, gate 98.8 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V instead of rounded deep U; hips fuller than canon 42; gold angular earrings instead of shard earrings",
    ],
    flaw: "deep V instead of rounded deep U; hips fuller than canon 42; gold angular earrings instead of shard earrings",
  },
  {
    id: "purple-office-v3-penthouse",
    name: "Purple Office v3 Penthouse Night",
    img: lookPurpleOfficeV3Penthouse,
    alt: "Kaedra standing at a desk in a glass penthouse office at night with a city skyline behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch, purple neon lighting",
    pieces: [
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Silver shard-fan earrings",
      "Gold N pendant",
      "Gold watch",
      "Glass penthouse office at night, city skyline",
      "Purple office v3 re-render, 2026-12-11 15:37 EST, face match yes visual check only",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: silver shard-fan earrings instead of gold shard earrings",
    ],
    flaw: "silver shard-fan earrings instead of gold shard earrings",
  },
  {
    id: "purple-office-v3-paris-boardroom",
    name: "Purple Office v3 Paris Boardroom",
    img: lookPurpleOfficeV3Paris,
    alt: "Kaedra standing in a Paris boardroom at golden hour with the Eiffel Tower and Haussmann rooftops behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch",
    pieces: [
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Silver shard-fan earrings",
      "Gold N pendant",
      "Gold watch",
      "Paris boardroom at golden hour, Eiffel Tower and Haussmann rooftops",
      "Purple office v3 re-render, 2026-12-11 15:37 EST, face match yes visual check only, much closer than v2, lips a touch fuller",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: silver shard-fan earrings instead of gold shard earrings",
    ],
    flaw: "silver shard-fan earrings instead of gold shard earrings",
  },
  {
    id: "purple-office-v3-tokyo-neon",
    name: "Purple Office v3 Tokyo Neon Office",
    img: lookPurpleOfficeV3Tokyo,
    alt: "Kaedra standing in a Tokyo neon office at night with neon signs behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch",
    pieces: [
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Silver shard-fan earrings",
      "Gold N pendant",
      "Gold watch",
      "Tokyo neon office at night",
      "Purple office v3 re-render, 2026-12-11 15:37 EST, face match yes visual check only, no longer the softened v2 drift",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: silver shard-fan earrings instead of gold shard earrings",
    ],
    flaw: "silver shard-fan earrings instead of gold shard earrings",
  },
  {
    id: "purple-office-v3-redcarpet-entrance",
    name: "Purple Office v3 Red Carpet Entrance",
    img: lookPurpleOfficeV3Redcarpet,
    alt: "Kaedra standing on a red carpet entrance with a NouGenAI step-and-repeat backdrop and photographers behind her, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, silver shard-fan earrings, a gold N pendant and a gold watch",
    pieces: [
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Silver shard-fan earrings",
      "Gold N pendant",
      "Gold watch",
      "Red carpet entrance, NouGenAI step-and-repeat backdrop, photographers",
      "Purple office v3 re-render, 2026-12-11 15:37 EST, face match yes visual check only, closest of the four",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: silver shard-fan earrings instead of gold shard earrings",
    ],
    flaw: "silver shard-fan earrings instead of gold shard earrings",
  },
  {
    id: "executive-penthouse-night",
    name: "Executive Penthouse Night",
    img: lookExecutivePenthouseNight,
    alt: "Kaedra standing in a glass penthouse at night with a city skyline behind her, one gloved hand resting on the window glass and the other relaxed at her side, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold starburst earrings, a gold N pendant and long dark curly hair",
    pieces: [
      "Black tailored cape blazer with gold trim",
      "Black leather corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Black leather mini skirt with gold trim and a thigh slit",
      "Long black leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Gold starburst earrings",
      "Gold N pendant",
      "Glass penthouse at night, city skyline behind her",
      "Executive circuitry re-render, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold starburst earrings instead of shard earrings"
    ],
    flaw: "gold starburst earrings instead of shard earrings",
  },
  {
    id: "executive-paris-golden-hour",
    name: "Executive Paris Golden Hour",
    img: lookExecutiveParisGoldenHour,
    alt: "Kaedra walking toward the camera on a Paris street at golden hour with Haussmann buildings, a boulangerie and the Eiffel Tower behind her, arms swinging naturally, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold triangle earrings, a gold N pendant and long dark curly hair with gold bead accents",
    pieces: [
      "Black tailored cape blazer with gold trim",
      "Black leather corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Black leather mini skirt with gold trim and a thigh slit",
      "Long black leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold bead hair accents",
      "Paris street at golden hour, Haussmann buildings, a boulangerie and the Eiffel Tower",
      "Executive circuitry re-render, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings, gold bead hair accents"
    ],
    flaw: "gold triangle earrings instead of shard earrings, gold bead hair accents",
  },
  {
    id: "executive-tokyo-neon",
    name: "Executive Tokyo Neon",
    img: lookExecutiveTokyoNeon,
    alt: "Kaedra leaning against a concrete wall on a Tokyo neon street at night in the rain with lanterns, shopfronts, neon signs and a vending machine behind her, arms crossed, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, crystal drop earrings, a gold N pendant and long dark curly wet hair",
    pieces: [
      "Black tailored cape blazer with gold trim",
      "Black leather corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Black leather mini skirt with gold trim and a thigh slit",
      "Long black leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Crystal drop earrings",
      "Gold N pendant",
      "Tokyo neon street at night in the rain, lanterns, shopfronts and neon signs",
      "Executive circuitry re-render, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: crystal drop earrings instead of shard earrings"
    ],
    flaw: "crystal drop earrings instead of shard earrings",
  },
  {
    id: "executive-redcarpet-staircase",
    name: "Executive Red Carpet Staircase",
    img: lookExecutiveRedcarpetStaircase,
    alt: "Kaedra standing on a red carpet staircase in a hotel lobby with chandeliers and marble columns behind her, one gloved hand on the brass banister and the other relaxed at her side, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, geometric drop earrings, a gold N pendant and long dark curly hair with gold bead accents",
    pieces: [
      "Black tailored cape blazer with gold trim",
      "Black leather corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Black leather mini skirt with gold trim and a thigh slit",
      "Long black leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Geometric drop earrings",
      "Gold N pendant",
      "Gold bead hair accents",
      "Red carpet staircase in a hotel lobby, chandeliers and marble columns",
      "Executive circuitry re-render, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: geometric drop earrings instead of shard earrings, gold bead hair accents"
    ],
    flaw: "geometric drop earrings instead of shard earrings, gold bead hair accents",
  },
  {
    id: "executive-purple-london-rooftop",
    name: "Executive Purple London Rooftop",
    img: lookExecutivePurpleLondonRooftop,
    alt: "Kaedra standing on a London rooftop terrace at dusk with Big Ben, the Houses of Parliament and the city skyline behind her, one gloved hand on her hip and the other relaxed at her side, wearing a deep purple geometric shard-pattern cape blazer with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim and a thigh slit, long purple leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, purple shard earrings, a gold N pendant and long dark curly hair",
    pieces: [
      "Deep purple geometric shard-pattern cape blazer with gold trim",
      "Purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Purple shard mini skirt with gold trim and a thigh slit",
      "Long purple leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Purple shard earrings",
      "Gold N pendant",
      "London rooftop terrace at dusk, Big Ben and the Houses of Parliament",
      "Executive circuitry re-render, purple variant, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering"
    ],
  },
  {
    id: "executive-purple-gallery",
    name: "Executive Purple Gallery",
    img: lookExecutivePurpleGallery,
    alt: "Kaedra standing in a grand modern art gallery hall with marble floors, sculptures and purple wall panels behind her, both arms open in a presenting gesture, wearing a deep purple geometric shard-pattern long coat with gold trim over a purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline, a purple shard mini skirt with gold trim, long black leather gloves with green circuitry lines, purple shard earrings, a gold N pendant and long dark curly hair with gold bead accents",
    pieces: [
      "Deep purple geometric shard-pattern long coat with gold trim",
      "Purple shard corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Purple shard mini skirt with gold trim",
      "Long black leather gloves with green circuitry lines",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold bead hair accents",
      "Grand modern art gallery hall, marble floors and sculptures",
      "Executive circuitry re-render, purple variant, ChatGPT source outfit, 2026-12-11 15:35 EST",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold bead hair accents"
    ],
    flaw: "gold bead hair accents",
  },
  {
    id: "purple-office-nougenai",    name: "Purple Office NouGenAI",
    img: lookPurpleOfficeNougenai,
    alt: "Kaedra seated at a desk in a purple NouGenAI office, chin resting on one hand, wearing a purple leather blazer with gold buttons over a purple satin top with a deep V neckline, a gold N pendant, gold hoop earrings and a gold watch, with a large screen behind her reading NouGenAI, PEOPLE AGENTS TOOLS INFRASTRUCTURE, BUILD DEPLOY SCALE OWN, a NouGenAI mug and laptop on the desk, purple neon lighting",
    pieces: [
      "Purple leather blazer with gold buttons",
      "Purple satin top with a deep V neckline",
      "Gold N pendant",
      "Gold hoop earrings",
      "Gold watch",
      "Purple NouGenAI office, screen reading NouGenAI, PEOPLE AGENTS TOOLS INFRASTRUCTURE, BUILD DEPLOY SCALE OWN",
      "NouGenAI mug and laptop on the desk",
      "ChatGPT render, railed 2026-12-11 on request",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold hoop earrings instead of shard earrings, deep V neckline instead of rounded deep U",
    ],
    flaw: "gold hoop earrings instead of shard earrings, deep V neckline instead of rounded deep U",
  },
  {
    id: "executive-circuitry-chatgpt",
    name: "Executive Circuitry ChatGPT",
    img: lookExecutiveCircuitryChatgpt,
    alt: "Kaedra standing front-facing with one gloved hand on her hip and the other at her side against a dark green backdrop with a glowing gold ring light, wearing a black tailored cape blazer with gold trim over a black leather corset bustier with green circuitry lines and a deep U sweetheart neckline, a black leather mini skirt with gold trim and a thigh slit, long black leather gloves with green circuitry lines and gold buckles, a wide black belt with a gold buckle, gold hoop earrings, a gold N pendant and gold bead hair accents",
    pieces: [
      "Black tailored cape blazer with gold trim",
      "Black leather corset bustier with green circuitry lines and a deep U sweetheart neckline",
      "Black leather mini skirt with gold trim and a thigh slit",
      "Long black leather gloves with green circuitry lines and gold buckles",
      "Wide black belt with a gold buckle",
      "Gold hoop earrings",
      "Gold N pendant",
      "Gold bead hair accents",
      "Dark green backdrop with a glowing gold ring light",
      "ChatGPT render, railed 2026-12-11 on request",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold hoop earrings instead of shard earrings, gold bead hair accents",
    ],
    flaw: "gold hoop earrings instead of shard earrings, gold bead hair accents",
  },
  {
    id: "wrapcoats-mimic-nyc",
    name: "Wrap Coats Mimic · New York City",
    img: lookWrapCoatsMimicNyc,
    alt: "Kaedra standing beside reflective glass in New York City in daylight with glass towers, cloudy sky and city buildings reflected behind her, arms raised and crossed overhead with one leg bent through the coat front slit, wearing a camel belted wrap coat with cream shearling wide lapels, gold buttons and a self belt tied in a bow at the waist over a black ribbed knit top with a deep V neckline, gold angular diamond earrings, a gold N pendant, a gold bracelet and gold heels",
    pieces: [
      "Camel belted wrap coat with cream shearling wide lapels",
      "Self belt tied in a bow at the waist and gold buttons",
      "Black ribbed knit top with a deep V neckline",
      "Gold angular diamond earrings",
      "Gold N pendant",
      "Gold bracelet and gold heels",
      "New York City beside reflective glass in daylight, glass towers, cloudy sky and city reflections",
      "Wrap coats and capes trend, winter 2026/27 (Alux Winter Fashion Trends 2026-27 citing Chloe, Akris, CFCL and Carven, corroborated by FACES Top 13 FW26/27 Wrap-Up), hourly fashion 2026-12-11 15:00 EST, mimic, gate 97.3 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V neckline instead of rounded deep U, gold angular diamond earrings instead of shard earrings",
    ],
    flaw: "deep V neckline instead of rounded deep U, gold angular diamond earrings instead of shard earrings",
  },
  {
    id: "wrapcoats-premium-tokyo",
    name: "Wrap Coats Premium · Tokyo",
    img: lookWrapCoatsPremiumTokyo,
    alt: "Kaedra walking toward the camera under a covered Tokyo arcade at night in the rain with hanging lanterns, shopfronts, green neon circuitry signs and wet pavement behind her, arms relaxed at her sides, wearing a deep purple geometric shard-pattern satin belted wrap coat with green circuitry embroidery, gold trim, gold hardware, a gold buckle belt and a deep V neckline, purple shard earrings, a gold N pendant and black boots with gold buckles",
    pieces: [
      "Deep purple geometric shard-pattern satin belted wrap coat",
      "Green circuitry embroidery, gold trim and gold hardware",
      "Gold buckle belt and a deep V neckline",
      "Purple shard earrings",
      "Gold N pendant",
      "Black boots with gold buckles",
      "Tokyo covered arcade at night in the rain, hanging lanterns, shopfronts, green neon circuitry signs and wet pavement",
      "Wrap coats and capes trend, winter 2026/27 (Alux Winter Fashion Trends 2026-27 citing Chloe, Akris, CFCL and Carven, corroborated by FACES Top 13 FW26/27 Wrap-Up), hourly fashion 2026-12-11 15:00 EST, NouGenAi premium v2, gate 99.3 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V neckline instead of rounded deep U",
    ],
    flaw: "deep V neckline instead of rounded deep U",
  },
  {
    id: "wrapcoats-swim-lantana",
    name: "Wrap Coats Swim · Lantana Beach",
    img: lookWrapCoatsSwimLantana,
    alt: "Kaedra standing on a Lantana Beach terrace in daylight with the ocean, sandy beach, palm trees, coastal buildings, agave planters and a lounge chair behind her, arms crossed low with one hand extended and legs crossed, wearing a burgundy swim-style two-piece top with gold hardware and a deep V neckline, a matching high-waist burgundy bottom with gold buckle hardware, an open burgundy long wrap coat with gold toggle clasps draped over her shoulders, gold triangle earrings, a gold N pendant, a gold bracelet and gold strappy heels",
    pieces: [
      "Burgundy swim-style two-piece top with gold hardware",
      "Deep V neckline",
      "Matching high-waist burgundy bottom with gold buckle hardware",
      "Open burgundy long wrap coat with gold toggle clasps draped over the shoulders",
      "Gold triangle earrings",
      "Gold N pendant",
      "Gold bracelet and gold strappy heels",
      "Lantana Beach terrace in daylight, ocean, sandy beach, palm trees, coastal buildings and agave planters",
      "Wrap coats and capes trend, winter 2026/27 (Alux Winter Fashion Trends 2026-27 citing Chloe, Akris, CFCL and Carven, corroborated by FACES Top 13 FW26/27 Wrap-Up), hourly fashion 2026-12-11 15:00 EST, swim two-piece v2, gate 94.7 accept, hips 42 pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep V neckline instead of rounded deep U",
    ],
    flaw: "deep V neckline instead of rounded deep U",
  },
  {
    id: "operagloves-mimic-palmbeach",
    name: "Opera Gloves Mimic · Palm Beach",
    img: lookOperaGlovesMimicPalmBeach,
    alt: "Kaedra standing on a Palm Beach waterfront boardwalk in daylight with a marina, white yachts, palm trees and pink waterfront buildings behind her, one gloved hand raised into her hair, the other resting on her thigh and legs crossed, wearing a fitted black leather three-quarter sleeve midi dress with a rounded deep U neckline trimmed in cream and burgundy, black leather opera gloves reaching above the elbow with gold buttons, a thin black belt with a gold buckle, cream and burgundy hip piping, black pointed pumps, gold diamond earrings and a gold N pendant",
    pieces: [
      "Fitted black leather three-quarter sleeve midi dress",
      "Rounded deep U neckline trimmed in cream and burgundy",
      "Black leather opera gloves reaching above the elbow with gold buttons",
      "Thin black belt with a gold buckle and cream and burgundy hip piping",
      "Black pointed pumps with gold detail",
      "Gold diamond earrings",
      "Gold N pendant",
      "Palm Beach waterfront boardwalk in daylight, marina, white yachts, palm trees and pink waterfront buildings",
      "Opera gloves trend, winter 2026/27 (Current Boutique citing Max Mara, Balenciaga, Ralph Lauren and Khaite, corroborated by Livostyle citing Harpers Bazaar UK nine AW26 trends), hourly fashion 2026-12-11 14:00 EST, mimic v2, gate 87.7 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold diamond earrings instead of shard earrings",
    ],
    flaw: "gold diamond earrings instead of shard earrings",
  },
  {
    id: "operagloves-premium-paris",
    name: "Opera Gloves Premium · Paris",
    img: lookOperaGlovesPremiumParis,
    alt: "Kaedra perched under a Paris hotel porte-cochere at night in the rain with glowing lanterns, stone columns, wet pavement, Paris buildings and a green circuitry panel behind her, one gloved arm raised behind her head and the other crossed low, wearing a deep purple geometric shard-pattern leather top with green circuitry accents, gold trim, gold buckle hardware and a rounded deep U neckline, matching purple leather opera gloves with green circuitry and gold buckles, high-waist brown suede trousers with a gold buckle belt, purple pointed heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Deep purple geometric shard-pattern leather top with green circuitry accents",
      "Gold trim, gold buckle hardware and a rounded deep U neckline",
      "Matching purple leather opera gloves with green circuitry and gold buckles",
      "High-waist brown suede trousers with a gold buckle belt",
      "Purple pointed heels with gold detail",
      "Purple shard earrings",
      "Gold N pendant",
      "Paris hotel porte-cochere at night in the rain, glowing lanterns, stone columns, wet pavement and a green circuitry panel",
      "Opera gloves trend, winter 2026/27 (Current Boutique citing Max Mara, Balenciaga, Ralph Lauren and Khaite, corroborated by Livostyle citing Harpers Bazaar UK nine AW26 trends), hourly fashion 2026-12-11 14:00 EST, NouGenAi premium v2, gate 98.3 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "thighhigh-mimic-lakeworth",
    name: "Thigh-High Boots Mimic Lake Worth Pier",
    img: lookThighHighMimicLakeWorth,
    alt: "Kaedra standing on the Lake Worth Pier boardwalk in daylight with the ocean, pier posts, railings, palm trees and a yellow flag behind her, arms crossed and legs crossed, wearing a long black open coat with gold buckle hardware over a black ribbed knit top with a rounded deep U neckline, a high-waist brown leather midi skirt, brown leather thigh-high boots with gold buckle straps, gold diamond earrings and a gold N pendant",
    pieces: [
      "Long black open coat with gold buckle hardware",
      "Black ribbed knit top with a rounded deep U neckline",
      "High-waist brown leather midi skirt",
      "Brown leather thigh-high boots with gold buckle straps",
      "Gold diamond earrings",
      "Gold N pendant",
      "Lake Worth Pier boardwalk in daylight, ocean, pier posts, railings, palm trees and a yellow flag",
      "Thigh-high boots trend, winter 2026/27 (Pouted, Top 10 Fall and Winter 2026/27 Fashion Trends Forecast, updated 2026-12-10), hourly fashion 2026-12-11 13:00 EST, mimic v2, gate 58.3 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold diamond earrings instead of shard earrings",
    ],
    flaw: "gold diamond earrings instead of shard earrings",
  },
  {
    id: "thighhigh-premium-dubai",
    name: "Thigh-High Boots Premium Dubai",
    img: lookThighHighPremiumDubai,
    alt: "Kaedra standing on a rain-wet Dubai street at night with glowing shopfronts, palm trees, street lights and the lit Burj Khalifa behind her, arms crossed low with one hand on her hip and legs crossed, wearing a deep purple geometric shard-pattern halter top with green circuitry embroidery, gold trim, gold buckle hardware and a rounded deep U neckline, a matching high-cut purple geometric bottom with green circuitry and gold buckles, matching purple thigh-high boots with green circuitry, gold zips and gold buckles, and purple shard earrings",
    pieces: [
      "Deep purple geometric shard-pattern halter top with green circuitry embroidery",
      "Gold trim, gold buckle hardware and a rounded deep U neckline",
      "Matching high-cut purple geometric bottom with green circuitry and gold buckles",
      "Matching purple thigh-high boots with green circuitry, gold zips and gold buckles",
      "Purple shard earrings",
      "Rain-wet Dubai street at night, glowing shopfronts, palm trees, street lights and the lit Burj Khalifa",
      "Thigh-high boots trend, winter 2026/27 (Pouted, Top 10 Fall and Winter 2026/27 Fashion Trends Forecast, updated 2026-12-10), hourly fashion 2026-12-11 13:00 EST, NouGenAi premium v2, gate 99.2 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "thighhigh-swim-london",
    name: "Thigh-High Boots Swim London",
    img: lookThighHighSwimLondon,
    alt: "Kaedra standing on wide stone steps in London at night with stone buildings, lit windows and street lamps behind her, one arm raised behind her head and legs crossed, wearing a burgundy and chartreuse swim-style two-piece top with gold buckle straps and a pointed V neckline, a matching burgundy and teal two-piece bottom with gold buckle hardware, burgundy and teal thigh-high boots with gold zips and gold buckle straps, gold diamond earrings and a gold N pendant",
    pieces: [
      "Burgundy and chartreuse swim-style two-piece top with gold buckle straps",
      "Pointed V neckline",
      "Matching burgundy and teal two-piece bottom with gold buckle hardware",
      "Burgundy and teal thigh-high boots with gold zips and gold buckle straps",
      "Gold diamond earrings",
      "Gold N pendant",
      "London wide stone steps at night, stone buildings, lit windows and street lamps",
      "Thigh-high boots trend, winter 2026/27 (Pouted, Top 10 Fall and Winter 2026/27 Fashion Trends Forecast, updated 2026-12-10), hourly fashion 2026-12-11 13:00 EST, swim two-piece, gate 41.3 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
    ],
    flaw: "pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
  },
  {
    id: "thighhigh-lingerie-dc",
    name: "Thigh-High Boots Lingerie Washington DC",
    img: lookThighHighLingerieDc,
    alt: "Kaedra standing in the middle of a Washington DC tree-lined street in daylight with palm trees, bare trees, fallen leaves and brick buildings behind her, one arm raised behind her head and legs crossed, wearing a deep purple satin and lace lingerie top with green circuitry embroidery and a pointed V neckline, a matching high-waist purple satin and lace bottom with green circuitry and garter straps, purple satin and lace thigh-high boots with gold buckle straps, gold diamond earrings and a gold N pendant",
    pieces: [
      "Deep purple satin and lace lingerie top with green circuitry embroidery",
      "Pointed V neckline",
      "Matching high-waist purple satin and lace bottom with green circuitry and garter straps",
      "Purple satin and lace thigh-high boots with gold buckle straps",
      "Gold diamond earrings",
      "Gold N pendant",
      "Washington DC tree-lined street in daylight, palm trees, bare trees, fallen leaves and brick buildings",
      "Thigh-high boots trend, winter 2026/27 (Pouted, Top 10 Fall and Winter 2026/27 Fashion Trends Forecast, updated 2026-12-10), hourly fashion 2026-12-11 13:00 EST, lingerie, gate 52.8 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
    ],
    flaw: "pointed V neckline instead of the rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
  },
  {
    id: "fauxfur-premium-london",
    name: "Faux Fur Premium London",
    img: lookFauxFurPremiumLondon,
    alt: "Kaedra walking toward the camera on a rain-wet London street at night with townhouses, glowing shopfronts and a lit street lamp behind her, hands clasped in front and legs crossed mid-stride, wearing a fitted deep purple long-sleeve top with burgundy sleeves, green circuitry embroidery, gold trim and a rounded deep U neckline under a large purple low-pile faux fur collar, matching deep purple trousers with green circuitry side panels and gold buckle hardware, purple ankle boots with gold zips, gold triangle earrings and a gold N pendant",
    pieces: [
      "Fitted deep purple long-sleeve top with burgundy sleeves and green circuitry embroidery",
      "Large purple low-pile faux fur collar and rounded deep U neckline with gold trim",
      "Matching deep purple trousers with green circuitry side panels and gold buckle hardware",
      "Purple ankle boots with gold zips and gold triangle earrings",
      "Gold N pendant",
      "Rain-wet London street at night, townhouses, glowing shopfronts and a lit street lamp",
      "Low-pile faux fur collars, trim and accessories trend, winter 2026/27, hourly fashion 2026-12-11 12:00 EST, NouGenAi premium, gate 75.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings, hips fuller than canon 42",
    ],
    flaw: "gold triangle earrings instead of shard earrings, hips fuller than canon 42",
  },
  {
    id: "fauxfur-swim-nyc",
    name: "Faux Fur Swim New York City",
    img: lookFauxFurSwimNyc,
    alt: "Kaedra standing on wide stone brownstone steps in New York City in daylight with a stone balustrade and brownstone facades behind her, both arms raised with hands framing her neck and legs planted wide, wearing a mauve swim-style two-piece top trimmed in brown low-pile faux fur with gold piping and gold chain straps and a pointed V neckline, a matching olive two-piece bottom trimmed in brown faux fur with gold chain hardware, gold ankle-strap heels, gold diamond earrings and a gold N pendant",
    pieces: [
      "Mauve swim-style two-piece top trimmed in brown low-pile faux fur",
      "Gold piping, gold chain straps and a pointed V neckline",
      "Matching olive two-piece bottom trimmed in brown faux fur with gold chain hardware",
      "Gold ankle-strap heels and gold diamond earrings",
      "Gold N pendant",
      "New York City stone brownstone steps in daylight, stone balustrade and brownstone facades",
      "Low-pile faux fur collars, trim and accessories trend, winter 2026/27, hourly fashion 2026-12-11 12:00 EST, swim two-piece, gate 86.4 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
    ],
    flaw: "pointed V neckline instead of rounded deep U, hips fuller than canon 42, gold diamond earrings instead of shard earrings",
  },
  {
    id: "fauxfur-lingerie-tokyo",
    name: "Faux Fur Lingerie Tokyo",
    img: lookFauxFurLingerieTokyo,
    alt: "Kaedra standing on a Tokyo rooftop terrace at night with the lit Tokyo Tower and city skyline behind her, one hand raised into her hair and legs crossed, wearing a deep purple satin and lace lingerie set trimmed in dark purple low-pile faux fur along the cups and waistband with green circuitry embroidery and gold hardware, purple and gold ankle-strap heels, gold triangle earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Deep purple satin and lace lingerie top trimmed in dark purple low-pile faux fur",
      "Matching purple satin and lace lingerie bottom with faux fur waistband trim",
      "Green circuitry embroidery and gold hardware",
      "Purple and gold ankle-strap heels, gold triangle earrings and gold bracelets",
      "Gold N pendant",
      "Tokyo rooftop terrace at night, lit Tokyo Tower and city skyline",
      "Low-pile faux fur collars, trim and accessories trend, winter 2026/27, hourly fashion 2026-12-11 12:00 EST, lingerie, gate 58.9 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, gold triangle earrings instead of shard earrings",
    ],
    flaw: "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
  },
  {
    id: "twotone-mimic-dc",
    name: "Two-Tone Mimic Washington DC",
    img: lookTwoToneMimicDc,
    alt: "Kaedra standing in the middle of a Washington DC tree-lined street in daylight with palm trees, bare trees and brick buildings behind her, both arms raised and crossed above her head and legs planted wide, wearing a fitted long-sleeve ribbed knit top split down the middle in chartreuse green and cobalt blue with a rounded deep U keyhole neckline and gold side zips, high-waist emerald green tailored trousers with gold buttons, a cobalt blue belt with gold buckles tied at the waist, chartreuse pointed pumps with gold heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Fitted long-sleeve ribbed knit top split in chartreuse green and cobalt blue",
      "Rounded deep U keyhole neckline and gold side zips",
      "High-waist emerald green tailored trousers with gold buttons",
      "Cobalt blue belt with gold buckles tied at the waist",
      "Chartreuse pointed pumps with gold heels, gold triangle earrings",
      "Gold N pendant",
      "Washington DC tree-lined street in daylight, palm trees, bare trees and brick buildings",
      "Two-tone color trend, hourly fashion 2026-12-11 11:00 EST, mimic, gate 34.8 review (v1 kept as best; v2 reject 43.0 not railed)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: weak face match per gate review, gold triangle earrings instead of shard earrings",
    ],
    flaw: "weak face match per gate review, gold triangle earrings instead of shard earrings",
  },
  {
    id: "twotone-premium-lantana",
    name: "Two-Tone Premium Lantana Beach",
    img: lookTwoTonePremiumLantana,
    alt: "Kaedra standing on pale stone steps at Lantana Beach in bright daylight with sand, dune grass and the ocean behind her, one hand raised into her hair, the other behind her back and legs crossed, wearing a two-tone one-piece swimsuit split down the middle in purple shard geometric panels and crimson red with green circuitry embroidery, gold trim and gold buckle hardware and a rounded deep U neckline, gold ankle-strap heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Two-tone one-piece swimsuit split in purple shard geometric panels and crimson red",
      "Green circuitry embroidery, gold trim and gold buckle hardware",
      "Rounded deep U neckline",
      "Gold ankle-strap heels and purple shard earrings",
      "Gold N pendant",
      "Lantana Beach pale stone steps in bright daylight, sand, dune grass and ocean",
      "Two-tone color trend, hourly fashion 2026-12-11 11:00 EST, NouGenAi premium v2 (v1 refused, no take), gate 50.9 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution to a one-piece swimsuit instead of a full dressed outfit, hips fuller than canon 42",
    ],
    flaw: "garment substitution to a one-piece swimsuit instead of a full dressed outfit, hips fuller than canon 42",
  },
  {
    id: "twotone-swim-dubai",
    name: "Two-Tone Swim Dubai",
    img: lookTwoToneSwimDubai,
    alt: "Kaedra standing on a polished marble terrace in Dubai at night with lit lanterns, palm trees, a glowing green neon line and city towers behind her, one hand raised behind her head and legs crossed, wearing a two-tone swim-style two-piece in cobalt blue, teal and chartreuse color blocks with gold trim, gold chain hardware, a rounded deep U neckline and tie sides, gold ankle-strap heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Two-tone swim-style two-piece top in cobalt blue, teal and chartreuse color blocks",
      "Matching two-piece bottom with gold trim and tie sides",
      "Rounded deep U neckline, gold trim and gold chain hardware",
      "Gold ankle-strap heels and gold triangle earrings",
      "Gold N pendant",
      "Dubai polished marble terrace at night, lit lanterns, palm trees, glowing green neon line and city towers",
      "Two-tone color trend, hourly fashion 2026-12-11 11:00 EST, swim v2 corrected take with neckline fixed to rounded deep U (v1 accept 87.6 superseded), gate 42.4 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, gold triangle earrings instead of shard earrings",
    ],
    flaw: "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
  },
  {
    id: "twotone-lingerie-paris",
    name: "Two-Tone Lingerie Paris",
    img: lookTwoToneLingerieParis,
    alt: "Kaedra standing on a Paris rooftop terrace at dusk with Haussmann rooftops, an iron railing and warm terrace lights behind her, looking off to the side with one hand at her collarbone and legs crossed, wearing a deep purple satin and lace lingerie set with green and blue circuitry embroidery, gold hardware and a rounded deep U neckline, gold ankle-strap heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Deep purple satin and lace lingerie top with green and blue circuitry embroidery",
      "Matching purple satin and lace lingerie bottom with gold hardware",
      "Rounded deep U neckline",
      "Gold ankle-strap heels and purple shard earrings",
      "Gold N pendant",
      "Paris rooftop terrace at dusk, Haussmann rooftops, iron railing and warm terrace lights",
      "Two-tone color trend, hourly fashion 2026-12-11 11:00 EST, lingerie v2 (v1 reject 45.4 superseded), gate 72.4 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "leopardprint-mimic-dc",
    name: "Leopard Print Mimic Washington DC",
    img: lookLeopardPrintMimicDc,
    alt: "Kaedra standing on a Washington DC tree-lined street in daylight with palm trees, autumn leaves and classical buildings behind her, one hand raised above her head and the other resting on her skirt, wearing an open double-breasted leopard print coat in ochre and chocolate tones with gold buttons and gold hardware over a black knit top with a deep rounded neckline, a matching high-waist leopard midi skirt with gold hardware, gold ankle-strap heels, gold shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Double-breasted leopard print coat in ochre and chocolate tones with gold buttons",
      "Gold hardware at the lapels and cuffs",
      "Black knit top underneath with a deep rounded neckline",
      "Matching high-waist leopard midi skirt with gold hardware",
      "Gold ankle-strap heels, gold shard earrings and gold bracelets",
      "Gold N pendant",
      "Washington DC tree-lined street in daylight, palm trees, autumn leaves and classical buildings",
      "Leopard print trend winter 2026/27, source Milano Fashion World, leopard as a warm rich neutral, mimic, gate 97.6 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "leopardprint-premium-palmbeach",
    name: "Leopard Print Premium Palm Beach",
    img: lookLeopardPrintPremiumPalmBeach,
    alt: "Kaedra walking down stone steps on Palm Beach Worth Avenue in clear daylight with palm trees and storefronts behind her, arms relaxed at her sides, wearing a fitted long-sleeve purple shard leopard print midi dress with green circuitry accents, gold trim, gold buttons, a gold belt and gold hardware and a pointed V neckline, gold ankle-strap heels, purple shard earrings, a gold bracelet and a gold N pendant",
    pieces: [
      "Shard purple leopard print top with green circuitry accent",
      "Matching purple leopard print bottom, fitted midi length",
      "Gold trim, gold buttons, gold belt and gold hardware",
      "Gold ankle-strap heels, purple shard earrings and gold bracelet",
      "Gold N pendant",
      "Palm Beach Worth Avenue stone steps in clear daylight, palm trees and storefronts",
      "Leopard print trend winter 2026/27, source Milano Fashion World, translated into purple shards with green circuitry accent, gold trim and hardware, premium luxury campaign quality, NouGenAi premium v2, gate 78.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of the rounded deep U",
    ],
    flaw: "pointed V neckline instead of the rounded deep U",
  },
  {
    id: "leopardprint-swim-tokyo",
    name: "Leopard Print Swim Tokyo",
    img: lookLeopardPrintSwimTokyo,
    alt: "Kaedra standing on a wet Tokyo sidewalk at night beside a glass facade with a glowing green circuitry line, city lights and traffic behind her, one hand in her hair and the other on her hip with legs crossed, wearing a camel and chocolate leopard print swim-style two-piece with thin straps, gold trim and gold hardware and a high-cut bottom, gold ankle-strap heels, gold shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Leopard print two-piece top with thin straps and gold trim",
      "Leopard print two-piece bottom, high-cut leg with gold hardware",
      "Camel and chocolate leopard color block",
      "Gold ankle-strap heels, gold shard earrings and gold bracelets",
      "Gold N pendant",
      "Tokyo wet sidewalk at night, glass facade with glowing green circuitry line, city lights and traffic",
      "Leopard print trend winter 2026/27, source Milano Fashion World, swim-style two-piece outfit with leopard print motif, gate 75.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of the rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V neckline instead of the rounded deep U, hips fuller than canon 42",
  },
  {
    id: "bowslace-mimic-paris",
    name: "Bows Lace Mimic Paris",
    img: lookBowsLaceMimicParis,
    alt: "Kaedra standing in a Paris glass atrium in the rain with rain-streaked panes and Haussmann buildings behind her, one hand behind her head and one knee bent, wearing an open cream mohair cardigan with pearl buttons and black lace trim at the collar and cuffs over a blush pink satin camisole with black lace trim, a pink satin bow tied at her neck, matching blush pink satin wide-leg trousers with a gold chain belt, dark green pointed pumps with gold heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Open cream mohair cardigan with pearl buttons",
      "Black lace trim at the collar and cuffs",
      "Blush pink satin camisole with black lace trim underneath",
      "Pink satin bow tied at the neck",
      "Matching blush pink satin wide-leg trousers with gold chain belt",
      "Dark green pointed pumps with gold heels",
      "Gold triangle earrings and gold N pendant",
      "Paris glass atrium, 15:04 day, rain 47.9F, silhouette facing 213 SSW, rain-streaked panes and Haussmann buildings",
      "Bows and delicate lace trim for grown-up coquette dressing trend winter 2026/27, mimic, gate 60.7 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings, hair reads curly rather than long wavy",
    ],
    flaw: "gold triangle earrings instead of shard earrings, hair reads curly rather than long wavy",
  },
  {
    id: "bowslace-premium-palmbeach",
    name: "Bows Lace Premium Palm Beach Island (Worth Ave)",
    img: lookBowsLacePremiumPalmBeach,
    alt: "Kaedra standing on a palm-lined Palm Beach Island sidewalk on Worth Avenue in clear daylight with storefronts and palm trees behind her, arms relaxed at her sides, wearing a purple shard NouGenAi premium blazer with green circuitry embroidery, black lace trim at the lapels, cuffs and hem, gold piping and a large purple satin bow at the shoulder over a magenta satin blouse with black lace trim, matching purple satin trousers with gold hardware, purple pointed pumps with gold buckles, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium blazer with green circuitry embroidery",
      "Black lace trim at the lapels, cuffs and hem with gold piping",
      "Large purple satin bow at the shoulder",
      "Magenta satin blouse with black lace trim underneath",
      "Matching purple satin trousers with gold hardware",
      "Purple pointed pumps with gold buckles",
      "Purple shard earrings and gold N pendant",
      "Palm Beach Island Worth Avenue palm-lined sidewalk, 09:04 day, clear 58.9F, side facing 223 SW",
      "Bows and delicate lace trim for grown-up coquette dressing trend winter 2026/27 translated into purple shards with green circuitry accent and gold trim, NouGenAi premium v2, gate 82.8 accept, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "bowslace-swim-dubai",
    name: "Bows Lace Swim Dubai",
    img: lookBowsLaceSwimDubai,
    alt: "Kaedra standing on a Dubai rooftop terrace at night with the lit skyline and Burj Khalifa behind her, one hand at her collarbone and the other behind her back with legs crossed, wearing a cream and blush pink swim two-piece with pink lace trim, a bow tied at the center bust, gold straps and gold hardware, a matching high-cut bottom with pink lace trim and gold side buckles, black ankle-strap heels, gold earrings and a gold N pendant",
    pieces: [
      "Cream and blush pink swim two-piece top with pink lace trim",
      "Bow tied at the center bust with gold straps and gold hardware",
      "Matching high-cut bottom with pink lace trim and gold side buckles",
      "Black ankle-strap heels, gold earrings and gold N pendant",
      "Dubai rooftop terrace at night, 18:04, clear 72.4F, backlit rim facing 283 WNW, lit skyline and Burj Khalifa",
      "Bows and delicate lace trim for grown-up coquette dressing trend winter 2026/27, swim two-piece v2, gate 62.2 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "bowslace-lingerie-nyc",
    name: "Bows Lace Lingerie New York City",
    img: lookBowsLaceLingerieNyc,
    alt: "Kaedra standing on a New York City sidewalk in cloudy daylight with autumn trees and brownstones behind her, one hand raised in a wave and the other hand on her hip with legs crossed, wearing a deep purple satin and black lace lingerie set with small purple bows at the straps, center bust and waist, gold hardware and green circuitry embroidery accents, black ankle-strap heels with gold hardware, purple shard earrings and a gold N pendant",
    pieces: [
      "Deep purple satin lingerie top with black lace trim",
      "Small purple bows at the straps and center bust with gold hardware",
      "Matching purple satin bottom with black lace trim and a small bow at the waist",
      "Green circuitry embroidery accents in the lace",
      "Black ankle-strap heels with gold hardware",
      "Purple shard earrings and gold N pendant",
      "New York City sidewalk, 09:04 day, cloudy 42.7F, front facing 321 NW, autumn trees and brownstones",
      "Bows and delicate lace trim for grown-up coquette dressing trend winter 2026/27, lingerie v2, gate 82.4 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "intelligentlayering-mimic-dc",
    name: "Intelligent Layering Mimic Washington DC",
    img: lookIntelligentLayeringMimicDc,
    alt: "Kaedra standing in front of a Washington DC glass facade in daylight with city buildings reflected behind her, one hand raised and the other resting on her thigh with legs crossed, wearing an oversized black chunky knit coat slipped off one shoulder with black leather trim, cuffs and hem panels, gold hardware and black lace at the cuffs and hem over an ivory satin camisole with thin straps, black high-waist tailored trousers, black pointed heeled ankle boots with gold zips and buckles, gold triangle earrings and a gold N pendant",
    pieces: [
      "Oversized black chunky knit coat slipped off one shoulder",
      "Black leather trim, cuffs and hem panels with gold hardware",
      "Black lace trim at the cuffs and hem",
      "Ivory satin camisole with thin straps underneath",
      "Black high-waist tailored trousers",
      "Black pointed heeled ankle boots with gold zips and buckles",
      "Gold triangle earrings and gold N pendant",
      "Washington DC glass facade in daylight, city buildings reflected",
      "Intelligent layering trend, mimic, gate 87.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "intelligentlayering-premium-tokyo",
    name: "Intelligent Layering NouGenAi Premium Tokyo",
    img: lookIntelligentLayeringPremiumTokyo,
    alt: "Kaedra standing on a wet Tokyo street at night beside a glass storefront with city lights and rain behind her, arms crossed low at her waist and legs crossed, wearing a fitted purple shard NouGenAi premium layered zip jacket with green circuitry lines, gold trim, faceted shard panels and black lace panels over black lace, matching purple fitted pants with green circuitry, black lace side panels, faceted shard panels and gold buckle hardware, gold strappy heels, purple shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Fitted purple shard NouGenAi premium layered zip jacket with green circuitry lines",
      "Gold trim, faceted shard panels and black lace panels",
      "Black lace layer underneath the open zip front",
      "Matching purple fitted pants with green circuitry and black lace side panels",
      "Faceted shard panels and gold buckle hardware on the pants",
      "Gold strappy heels, purple shard earrings and gold bracelets",
      "Gold N pendant",
      "Tokyo wet street at night, glass storefront, city lights and rain",
      "Intelligent layering trend translated into purple shards with green circuitry accent and gold trim, NouGenAi premium v2, gate 58.2 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "intelligentlayering-swim-paris",
    name: "Intelligent Layering Swim Paris",
    img: lookIntelligentLayeringSwimParis,
    alt: "Kaedra standing on a wooden boardwalk beside the Seine in Paris under an overcast sky with a stone bridge and Haussmann buildings behind her, one hand on her hip and legs crossed, wearing an ivory and dark brown color-block swim two-piece layered with white lace trim at the bust, underbust and hips, gold straps and gold hardware and brown strap details, brown ankle-strap heeled sandals with gold hardware, gold triangle earrings, gold bangles and a gold N pendant",
    pieces: [
      "Ivory and dark brown color-block swim two-piece top",
      "White lace trim layered at the bust and underbust",
      "Gold straps, gold hardware and brown strap details",
      "Matching high-cut bottom with white lace trim at the hips",
      "Brown ankle-strap heeled sandals with gold hardware",
      "Gold triangle earrings, gold bangles and gold N pendant",
      "Paris boardwalk beside the Seine, stone bridge and Haussmann buildings",
      "Intelligent layering trend, swim two-piece v2, gate 60.9 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, gold triangle earrings instead of shard earrings",
    ],
    flaw: "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
  },
  {
    id: "cargoutility-mimic-dc",
    name: "Cargo Utility Mimic Washington DC",
    img: lookCargoUtilityMimicDc,
    alt: "Kaedra striding toward the camera on a Washington DC stone terrace at dusk with the Capitol dome, street lamps and a stone balustrade behind her, arms extended low at her sides and legs crossed mid-stride, wearing an open burgundy utility jacket with flap cargo pockets and gold hardware over a dark brown deep neckline camisole, black refined cargo pants with a zip cargo pocket and gold hardware, dark pointed ankle-strap heels with gold trim, gold triangle earrings and a gold N pendant",
    pieces: [
      "Open burgundy utility jacket with flap cargo pockets and gold hardware",
      "Dark brown deep neckline camisole underneath",
      "Black refined cargo pants with zip cargo pocket and gold hardware",
      "Dark pointed ankle-strap heels with gold trim",
      "Gold triangle earrings and gold N pendant",
      "Washington DC stone terrace at dusk, Capitol dome and street lamps",
      "Refined cargo pants and utility jackets in rich dark palettes trend, mimic, gate 81.3 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "cargoutility-premium-tokyo",
    name: "Cargo Utility Premium Tokyo",
    img: lookCargoUtilityPremiumTokyo,
    alt: "Kaedra standing on a Tokyo harbor boardwalk at night with moored boats, dock lights and city lights behind her, arms crossed at her waist, wearing a purple shard NouGenAi premium utility jacket with green circuitry lines, gold zips and a pointed V neckline, matching purple refined cargo pants with green circuitry, flap cargo pockets and gold hardware, purple pointed heeled ankle boots with gold buckles, gold and purple geometric earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium utility jacket with green circuitry lines",
      "Gold zips, gold hardware and pointed V neckline",
      "Matching purple refined cargo pants with green circuitry and flap cargo pockets",
      "Purple pointed heeled ankle boots with gold buckles",
      "Gold and purple geometric earrings and gold N pendant",
      "Tokyo harbor boardwalk at night, moored boats and dock lights",
      "Refined cargo pants and utility jackets in rich dark palettes trend translated into purple shards with green circuitry accent and gold trim, NouGenAi premium, gate 83.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, earrings not shard",
    ],
    flaw: "pointed V instead of rounded deep U, earrings not shard",
  },
  {
    id: "cargoutility-lingerie-miami",
    name: "Cargo Utility Lingerie Miami Beach",
    img: lookCargoUtilityLingerieMiami,
    alt: "Kaedra standing on a Miami Beach rooftop terrace at golden hour with palm trees, the ocean and beachfront buildings behind her, one arm raised over her head and the other hand on her hip with legs crossed, wearing an open emerald utility jacket with green circuitry embroidery and purple lace cuffs over a purple lace bra, dark brown refined cargo pants with flap cargo pockets and gold hardware, gold strappy heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Open emerald utility jacket with green circuitry embroidery and purple lace cuffs",
      "Purple lace bra underneath, midriff visible",
      "Dark brown refined cargo pants with flap cargo pockets and gold hardware",
      "Gold strappy heels, gold triangle earrings and gold N pendant",
      "Miami Beach rooftop terrace at golden hour, palm trees and ocean",
      "Refined cargo pants and utility jackets in rich dark palettes trend, lingerie, gate 93.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: garment substitution, reads as lace bra with utility jacket and cargo pants, not a lingerie set",
    ],
    flaw: "garment substitution, reads as lace bra with utility jacket and cargo pants, not a lingerie set",
  },
  {
    id: "skirtsuit-mimic-paris",
    name: "Skirt Suits Mimic Paris",
    img: lookSkirtSuitMimicParis,
    alt: "Kaedra standing in a Paris stone arcade in the rain with wet reflective paving, Haussmann buildings and green neon behind her, one hand on her hip and legs crossed, wearing a sharp-shouldered charcoal blazer with purple piping and gold buttons over a navy satin deep neckline top, a matching charcoal pencil skirt with purple piping and gold hardware, navy pointed heels with gold toe caps, gold triangle earrings and a gold N pendant",
    pieces: [
      "Sharp-shouldered charcoal blazer with purple piping and gold button hardware",
      "Navy satin top underneath",
      "Matching charcoal pencil skirt with purple piping and gold hardware",
      "Navy pointed heels with gold toe caps",
      "Gold triangle earrings and gold N pendant",
      "Paris arcade in the rain, wet stone and Haussmann buildings",
      "Skirt suits and modern tailoring trend, mimic, gate 79.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "skirtsuit-premium-dc",
    name: "Skirt Suits Premium Washington DC",
    img: lookSkirtSuitPremiumDc,
    alt: "Kaedra standing under a Washington DC hotel porte-cochere at night with lanterns, wet stone and city lights behind her, arms crossed low at her waist and legs crossed, wearing a purple shard NouGenAi premium sharp-shouldered blazer with green circuitry lines, gold shoulder panels, gold trim and a pointed V neckline, a matching purple shard pencil skirt with green circuitry, gold trim and a gold side zip, gold pointed heels and gold and purple diamond earrings",
    pieces: [
      "Purple shard NouGenAi premium sharp-shouldered blazer with green circuitry accent",
      "Gold shoulder panels, gold trim and gold button hardware",
      "Pointed V neckline",
      "Matching purple shard pencil skirt with green circuitry and gold side zip",
      "Gold pointed heels and gold and purple diamond earrings",
      "Washington DC hotel porte-cochere at night, lanterns and wet stone",
      "Skirt suits and modern tailoring trend translated into purple shards with green circuitry accent and gold trim, NouGenAi premium, gate 99.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U, gold and purple diamond earrings instead of shard earrings",
    ],
    flaw: "pointed V neckline instead of rounded deep U, gold and purple diamond earrings instead of shard earrings",
  },
  {
    id: "skirtsuit-swim-dubai",
    name: "Skirt Suits Swim Dubai",
    img: lookSkirtSuitSwimDubai,
    alt: "Kaedra standing in a sunlit Dubai plaza in daylight with stone paving, pergolas, trees and skyline behind her, arms relaxed at her sides in a wide stance, wearing a fitted charcoal and navy color-block swim two-piece with purple accent panels, gold trim, gold straps and gold buckle hardware, gold strappy heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Fitted charcoal and navy color-block swim two-piece top with purple accent panels",
      "Gold trim, gold straps and gold buckle hardware",
      "Matching high-cut bottom with purple accent panels and double gold-buckle side straps",
      "Gold strappy heels, gold triangle earrings and gold N pendant",
      "Dubai sunlit plaza in daylight, stone paving and skyline",
      "Skirt suits and modern tailoring trend, swim two-piece, gate 98.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "stripedknits-mimic-london",
    name: "Striped Knits Mimic London",
    img: lookStripedKnitsMimicLondon,
    alt: "Kaedra on a wooden London riverside boardwalk in cloudy daylight with the river and skyline behind her, one arm crossed at her waist and the other relaxed at her side, wearing a bold brown and blue striped ribbed knit sweater with burgundy, cream and yellow accent stripes, a deep U neckline with gold trim and toggle hardware, matching wide-leg striped knit trousers with a drawstring waist, brown pointed designer heels with gold buckles, gold triangle earrings, gold bangles and a gold N pendant",
    pieces: [
      "Bold brown and blue striped ribbed knit sweater with burgundy and cream accent stripes",
      "Deep U neckline with gold trim and toggle hardware",
      "Matching wide-leg striped knit trousers with drawstring waist",
      "Brown pointed designer heels with gold buckles",
      "Gold triangle earrings, gold bangles and gold N pendant",
      "London riverside boardwalk, 10:01 day, cloudy 42.9F, corner europe",
      "Striped knits and matching sets in bold color combos trend winter 2026/27, mimic, gate 78.1 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "stripedknits-premium-dubai",
    name: "Striped Knits Premium Dubai",
    img: lookStripedKnitsPremiumDubai,
    alt: "Kaedra standing in a wide stance on a palm-lined Dubai street in clear daylight, one hand at her collarbone, wearing a purple shard NouGenAi premium cropped knit cardigan with green circuitry embroidery, gold braid trim and gold buttons and a deep U neckline, a matching purple knit skirt with green circuitry pattern, gold trim and gold buckle and chain hardware at the waist, gold strappy heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium cropped knit cardigan with green circuitry embroidery",
      "Deep U neckline with gold braid trim and gold button hardware",
      "Matching purple knit skirt with green circuitry pattern",
      "Gold trim and gold buckle and chain hardware at the waist, midriff visible",
      "Gold strappy heels, gold triangle earrings and gold N pendant",
      "Dubai palm-lined street, 14:01 day, clear 73.6F, corner east",
      "Striped knits and matching sets in bold color combos trend winter 2026/27, NouGenAi premium, gate 83.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: gold triangle earrings instead of shard earrings",
    ],
    flaw: "gold triangle earrings instead of shard earrings",
  },
  {
    id: "stripedknits-swim-nyc",
    name: "Striped Knits Swim NYC",
    img: lookStripedKnitsSwimNyc,
    alt: "Kaedra on a New York City waterfront promenade at night with street lamps, green neon, benches and city lights behind her, one hand in her hair and legs crossed, wearing a swim-style two-piece with a bold striped knit motif in teal, burgundy and olive-gold stripes, a deep U neckline, thin gold straps and gold trim, a matching high-cut bottom with gold hardware, gold strappy heels, gold triangle earrings and a gold N pendant",
    pieces: [
      "Swim-style two-piece top with bold striped knit motif in teal, burgundy and olive-gold",
      "Deep U neckline with thin gold straps and gold trim",
      "Matching high-cut bottom with gold strap hardware",
      "Gold strappy heels, gold triangle earrings and gold N pendant",
      "New York City waterfront promenade at night, 05:01, cloudy 41.1F, corner americas north, street lamps and green neon",
      "Striped knits and matching sets in bold color combos trend winter 2026/27, swim-style two-piece v2, gate 87.0 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, gold triangle earrings instead of shard earrings",
    ],
    flaw: "hips fuller than canon 42, gold triangle earrings instead of shard earrings",
  },
  {
    id: "marabou-mimic-dubai",
    name: "Marabou Mimic Dubai",
    img: lookMarabouMimicDubai,
    alt: "Kaedra leaning against a glass facade in Dubai in daylight with the skyline reflected behind her, one arm raised overhead and one hand on her thigh with one knee bent, wearing a cream double-breasted blazer with pink marabou plume trim at the lapels and cuffs and gold buttons over a blush pink deep V bodysuit, high-waist blue straight jeans, beige suede heeled ankle boots with gold buckles, gold shard earrings and a gold N pendant",
    pieces: [
      "Cream double-breasted blazer with pink marabou plume trim at lapels and cuffs",
      "Gold button hardware down the blazer front",
      "Blush pink deep V bodysuit underneath",
      "High-waist blue straight jeans",
      "Beige suede heeled ankle boots with gold buckles, gold shard earrings and gold N pendant",
      "Dubai glass facade in daylight, skyline reflected behind her",
      "Marabou trim and plume details trend winter 2026/27, mimic, gate 98.6 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "marabou-premium-nyc",
    name: "Marabou Premium NYC",
    img: lookMarabouPremiumNyc,
    alt: "Kaedra walking a wet New York City sidewalk at night under hanging Edison bulbs with arched storefronts and city lights behind her, one hand in her hair and legs crossed mid-stride, wearing a purple shard NouGenAi premium quilted blazer dress with green circuitry embroidery, gold piping, a gold toggle clasp and cream marabou plume trim at the lapels and cuffs, purple pointed heels with gold hardware, gold hoop earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium quilted blazer dress with green circuitry embroidery",
      "Cream marabou plume trim at the lapels and cuffs",
      "Gold piping and gold toggle clasp hardware",
      "Purple pointed heels with gold hardware",
      "Gold hoop earrings and gold N pendant",
      "New York City wet sidewalk at night, hanging Edison bulbs and arched storefronts",
      "Marabou trim and plume details trend winter 2026/27, NouGenAi premium, gate 80.5 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U",
    ],
    flaw: "pointed V instead of rounded deep U",
  },
  {
    id: "marabou-swim-miami",
    name: "Marabou Swim Miami",
    img: lookMarabouSwimMiami,
    alt: "Kaedra on a Miami Beach hotel terrace at night with green neon, palm trees and lantern-lit columns behind her, one hand raised to her shoulder and legs crossed, wearing a blush pink and mint swim-style two-piece with cream and pink marabou plume trim at the bust, underbust and hips and gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Blush pink swim-style two-piece top with mint underbust band and gold strap hardware",
      "Cream and pink marabou plume trim at the bust and underbust",
      "Matching blush pink high-cut bottom with mint side panels and gold buckles",
      "Cream and pink marabou plume trim at both hips",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Miami Beach hotel terrace at night, green neon, palm trees and lantern-lit columns",
      "Marabou trim and plume details trend winter 2026/27, swim-style two-piece v2, gate 27.8 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "shearling-mimic-nyc",
    name: "Shearling Mimic NYC",
    img: lookShearlingMimicNyc,
    alt: "Kaedra on a wet New York City waterfront promenade at night with the skyline, street lamps and green neon behind her, one hand in her hair and one hand in her coat pocket with legs crossed, wearing a cognac shearling belted long coat with cream shearling collar, lapels, cuffs and hem and a brown belt with gold buckle over a beige ribbed turtleneck top with a rounded deep U neckline and taupe straight trousers, cognac ankle boots, gold shard earrings and a gold N pendant",
    pieces: [
      "Cognac shearling belted long coat with cream shearling collar and lapels",
      "Cream shearling cuffs and hem, brown belt with gold buckle hardware",
      "Beige ribbed turtleneck top with rounded deep U neckline underneath",
      "Taupe straight trousers and cognac ankle boots",
      "Gold shard earrings and gold N pendant",
      "New York City waterfront promenade at night, 03:03, skyline, street lamps and green neon",
      "Soft shearling trend winter 2026/27, mimic, gate 98.6 accept, clean, rounded deep U, hips 42, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "shearling-premium-dubai",
    name: "Shearling Premium Dubai",
    img: lookShearlingPremiumDubai,
    alt: "Kaedra on pale stone steps in Dubai in daylight with the skyline and palm trees behind her, hands clasped low in front of her with one leg forward through the coat opening, wearing a purple shard shearling long coat with cream shearling collar and lapels, green circuitry panels, gold piping and a gold buckle belt over a burgundy rounded deep U top, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple shard shearling long coat with cream shearling collar and lapels",
      "Green circuitry panels on the sleeves and skirt of the coat",
      "Gold piping, gold buttons and gold buckle belt hardware",
      "Burgundy rounded deep U top underneath",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Dubai stone steps in daylight, 12:03, skyline and palm trees",
      "Soft shearling trend winter 2026/27, NouGenAi premium v2, gate 76.2 accept, clean, rounded deep U, hips 42, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "shearling-swim-paris",
    name: "Shearling Swim Paris",
    img: lookShearlingSwimParis,
    alt: "Kaedra on a wet Paris terrace in golden rain with Haussmann rooftops and sunset behind her, arms crossed over her waist with legs crossed, wearing a cognac and cream shearling-trim swim-style two-piece with gold strap hardware under an open cognac shearling long coat with cream shearling collar, lapels, cuffs and hem and gold buckle straps, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Cognac and cream shearling-trim swim-style two-piece top with gold strap hardware",
      "Matching cognac and cream high-cut bottom with cream shearling trim",
      "Open cognac shearling long coat with cream shearling collar, lapels, cuffs and hem",
      "Gold buckle straps at the coat waist",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Paris terrace in golden rain, 09:03, Haussmann rooftops and wet stone",
      "Soft shearling trend winter 2026/27, swim-style two-piece, gate 53.0 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "shearling-lingerie-palmbeach",
    name: "Shearling Lingerie Palm Beach",
    img: lookShearlingLingeriePalmBeach,
    alt: "Kaedra on a Palm Beach Island marina dock at night with yachts, palm trees and Worth Avenue lights behind her, one hand raised and one hand at her waist with legs crossed, wearing a purple lace and satin lingerie set with green circuitry embroidery, cream shearling trim and gold hardware under an open cognac shearling-trim long coat with cream shearling collar, lapels, cuffs and hem, purple strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple lace and satin lingerie top with green circuitry embroidery and cream shearling trim",
      "Matching purple satin bottom with green circuitry embroidery, gold side panels and cream shearling trim",
      "Open cognac shearling-trim long coat with cream shearling collar, lapels, cuffs and hem",
      "Gold buckle strap at the coat waist",
      "Purple strappy heels, gold shard earrings and gold N pendant",
      "Palm Beach Island marina dock at night, 03:03, yachts, palm trees and Worth Avenue lights",
      "Soft shearling trend winter 2026/27, lingerie v3, gate 51.3 review, clean, rounded deep U, hips 42, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "fringe-2026-12-11-0100-kaedra-mimic-v2",
    name: "Fringe Mimic Dubai",
    img: lookFringe202612110100KaedraMimicV2,
    alt: "Kaedra on a sunlit Dubai plaza in daylight with sandstone buildings and palm trees behind her, arms down with one elbow out and one knee bent, wearing a cognac suede long fringe coat with black trim, black and gold beaded fringe at the shoulders, cuffs and hem and gold buckle hardware over a chocolate brown rounded deep U romper, brown pointed heels with gold buckles, gold shard earrings and a gold N pendant",
    pieces: [
      "Cognac suede long fringe coat with black trim",
      "Black and gold beaded fringe at shoulders, cuffs and hem",
      "Gold buckle hardware down the coat front",
      "Chocolate brown rounded deep U romper underneath",
      "Brown pointed heels with gold buckles, gold shard earrings and gold N pendant",
      "Dubai plaza in daylight, sandstone buildings and palm trees",
      "Fringe trend winter 2026/27, mimic v2, gate 99.3 accept, clean, rounded deep U, hips 42, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "fringe-2026-12-11-0100-kaedra-premium-v2",
    name: "Fringe Premium Lantana Beach",
    img: lookFringe202612110100KaedraPremiumV2,
    alt: "Kaedra beside a glass facade at Lantana Beach at night with a marina, boats and city lights behind her, one hand on her thigh and one forearm low across her body with one knee bent, wearing a purple shard NouGenAi premium fringe set with green circuitry and gold trim, a rounded deep U top with purple and gold fringe and an asymmetric purple skirt with gold buckles and layered purple, gold and green fringe, gold strappy heels, gold shard earrings, a gold cuff and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium rounded deep U top with green circuitry and gold trim",
      "Purple and gold fringe under the bust",
      "Asymmetric purple skirt with gold buckles and green circuitry",
      "Layered purple, gold and green fringe at the skirt hem",
      "Gold strappy heels, gold cuff, gold shard earrings and gold N pendant",
      "Lantana Beach glass facade at night, marina and city lights behind her",
      "Fringe trend winter 2026/27, NouGenAi premium v2, gate 96.7 accept, clean, rounded deep U, hips 42, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "fringe-2026-12-11-0100-kaedra-swim",
    name: "Fringe Swim Paris",
    img: lookFringe202612110100KaedraSwim,
    alt: "Kaedra on a wet Paris cobblestone street at night with Haussmann buildings, street lamps and green neon behind her, one hand in her hair and one at her collarbone with legs crossed, wearing a gold, sky blue, lavender and cognac fringe-trim swim-style two-piece with gold clasp and buckle hardware and layered lavender, cognac and gold beaded fringe at the bust and hips, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Gold, sky blue and cognac swim-style two-piece top with gold clasp",
      "Layered lavender, cognac and gold beaded fringe at the bust",
      "Cognac and sky blue high-cut bottom with gold buckles",
      "Lavender and gold beaded fringe at both hips",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Paris cobblestone street at night, wet pavement, street lamps and green neon",
      "Fringe trend winter 2026/27, swim-style two-piece v1, gate 63.5 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U",
    ],
    flaw: "pointed V neckline instead of rounded deep U",
  },
  {
    id: "fringe-2026-12-11-0100-kaedra-lingerie",
    name: "Fringe Lingerie NYC",
    img: lookFringe202612110100KaedraLingerie,
    alt: "Kaedra on a New York City waterfront promenade at night with the skyline, street lamps and green neon behind her, one arm overhead and one hand on her hip in a stride, wearing a deep purple satin and lace lingerie set with green circuitry embroidery, gold buckle straps and gold beaded fringe at the underbust and hips, purple strappy heels with gold fringe ankle straps, gold shard earrings and a gold N pendant",
    pieces: [
      "Deep purple satin and lace lingerie top with green circuitry embroidery",
      "Gold beaded fringe at the underbust and gold buckle straps",
      "Matching purple satin and lace bottom with green circuitry embroidery",
      "Gold beaded fringe at both hips",
      "Purple strappy heels with gold fringe ankle straps, gold shard earrings and gold N pendant",
      "New York City waterfront promenade at night, skyline and street lamps",
      "Fringe trend winter 2026/27, lingerie v1, gate 78.5 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U",
    ],
    flaw: "pointed V neckline instead of rounded deep U",
  },
  {
    id: "tailoredleather-2026-12-11-0000-kaedra-mimic",
    name: "Tailored Leather Mimic Paris",
    img: lookTailoredleather202612110000KaedraMimic,
    alt: "Kaedra in a covered Paris arcade at night with wet cobblestones, stone arches, lanterns and green neon behind her, hands behind her head and legs crossed, wearing a black and tan tailored leather blazer suit with wide tan lapels, a gold clasp, flap pockets with gold buckles and matching trousers with a tan side stripe, black pointed heels with ankle straps, gold shard earrings and a gold N pendant",
    pieces: [
      "Black tailored leather blazer with wide tan lapels and side panels",
      "Gold clasp and flap pockets with gold buckle hardware",
      "Matching black leather trousers with tan side stripe",
      "Black pointed heels with ankle straps and gold hardware",
      "Gold shard earrings and gold N pendant",
      "Paris covered arcade at night, wet cobblestones, lanterns and green neon",
      "Tailored leather trend, Emirates Woman FW26, mimic, gate 96.8 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U",
    ],
    flaw: "pointed V neckline instead of rounded deep U",
  },
  {
    id: "tailoredleather-2026-12-11-0000-kaedra-premium",
    name: "Tailored Leather Premium NYC",
    img: lookTailoredleather202612110000KaedraPremium,
    alt: "Kaedra on a New York City waterfront promenade at night with street lamps and city lights behind her, one hand at her collar and one in her pocket with legs crossed, wearing a purple shard NouGenAi premium tailored leather corset jacket and matching trousers with green circuitry, bronze panels, faceted shoulder and bust panels and gold zips and buckles, gold heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium tailored leather corset jacket",
      "Green circuitry, bronze panels and faceted shoulder and bust panels",
      "Matching purple leather trousers with green circuitry side panels",
      "Gold zips and buckle hardware, gold heels",
      "Purple shard earrings and gold N pendant",
      "New York City waterfront promenade at night, street lamps and city lights",
      "Tailored leather trend, Emirates Woman FW26, NouGenAi premium v1, gate 84.7 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V neckline instead of rounded deep U",
    ],
    flaw: "pointed V neckline instead of rounded deep U",
  },
  {
    id: "tailoredleather-2026-12-11-0000-kaedra-swim",
    name: "Tailored Leather Swim Lake Worth",
    img: lookTailoredleather202612110000KaedraSwim,
    alt: "Kaedra under a covered Lake Worth pier walkway at night with lanterns and string lights behind her, hands resting at her thighs, wearing a color-block tailored leather swim-style two-piece with black, tan, blue, purple and yellow panels, a cropped top with gold strap buckles and black leather shoulder caps and a high-cut bottom with gold buckles, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Color-block tailored leather swim-style cropped top, black, tan, blue and purple panels",
      "Gold strap buckles and black leather shoulder caps",
      "Matching high-cut bottom with yellow, tan, blue and purple panels and gold buckles",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Lake Worth pier covered walkway at night, lanterns and string lights",
      "Tailored leather trend, Emirates Woman FW26, swim-style two-piece, gate 66.2 review, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "tailoredleather-2026-12-11-0000-kaedra-lingerie-v2",
    name: "Tailored Leather Lingerie Dubai",
    img: lookTailoredleather202612110000KaedraLingerieV2,
    alt: "Kaedra on a Dubai glass terrace in daylight with the skyline behind her, one hand in her hair and one arm across her waist with legs crossed, wearing a purple satin and black leather lingerie bodysuit with purple lace, gold buckle straps and green circuitry lace trim, black strappy heels with ankle straps, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin and black leather lingerie bodysuit with purple lace",
      "Gold buckle straps and hardware",
      "Green circuitry lace trim at the hips",
      "Black strappy heels with ankle straps",
      "Purple shard earrings and gold N pendant",
      "Dubai glass terrace in daylight, skyline behind her",
      "Tailored leather trend, Emirates Woman FW26, lingerie v2, gate 36.1 review, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "trainsbustles-2026-12-10-2300-kaedra-mimic-v2",
    name: "Trains and Bustles Mimic Washington DC",
    img: lookTrainsbustles202612102300KaedraMimicV2,
    alt: "Kaedra on a wet Washington DC street at night with lit storefronts, street lamps and green neon behind her, hands resting at her thighs, wearing an ivory satin sweetheart gown with a black sleeveless tailored bustle vest with burgundy piping and gold toggle clasps, a high front slit and a long train with black and burgundy lining, black pointed heels with gold buckles, gold shard earrings and a gold N pendant",
    pieces: [
      "Ivory satin sweetheart gown with a high front slit",
      "Black sleeveless tailored bustle vest with burgundy piping and gold toggle clasps",
      "Long train with black and burgundy lining",
      "Black pointed heels with gold buckles",
      "Gold shard earrings and gold N pendant",
      "Washington DC street at night, wet pavement, lit storefronts and green neon",
      "Trains and bustles trend, mimic v2, gate 56.1 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: face drift",
    ],
    flaw: "face drift",
  },
  {
    id: "trainsbustles-2026-12-10-2300-kaedra-premium-v2",
    name: "Trains and Bustles Premium Tokyo",
    img: lookTrainsbustles202612102300KaedraPremiumV2,
    alt: "Kaedra on a Tokyo rooftop terrace in daylight with the skyline and Tokyo Tower behind her, arms raised overhead, wearing a purple shard NouGenAi premium corset gown with green circuitry, gold trim, faceted panels, ruffled bustle layers, a high slit and a sweeping train, gold strappy heels, purple shard earrings, a gold cuff and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium corset gown with faceted panels",
      "Green circuitry, gold trim and hardware",
      "Ruffled bustle layers, high slit and sweeping train",
      "Gold strappy heels, gold cuff, purple shard earrings and gold N pendant",
      "Tokyo rooftop terrace in daylight, skyline and Tokyo Tower behind her",
      "Trains and bustles trend, NouGenAi premium v2, gate 42.4 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, face drift",
    ],
    flaw: "hips fuller than canon 42, face drift",
  },
  {
    id: "trainsbustles-2026-12-10-2300-kaedra-swim-v2",
    name: "Trains and Bustles Two-Piece Paris",
    img: lookTrainsbustles202612102300KaedraSwimV2,
    alt: "Kaedra on a wet Paris riverside marina walkway at night in the rain with boats and the Eiffel Tower behind her, one hand behind her head and one on her hip holding the train, wearing a gold and ivory color-block swim-style two-piece with wide straps and gold buckles, a high-cut bottom and a ruffled ivory and gold bustle train with lace, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Gold and ivory color-block swim-style two-piece with wide straps",
      "Gold buckles and trim, high-cut bottom",
      "Ruffled ivory and gold bustle train with lace at the hip",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Paris riverside marina at night, rain, boats and the Eiffel Tower behind her",
      "Trains and bustles trend, swim-style two-piece v2, gate 64.7 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, face drift",
    ],
    flaw: "hips fuller than canon 42, face drift",
  },
  {
    id: "trainsbustles-2026-12-10-2300-kaedra-lingerie",
    name: "Trains and Bustles Lingerie Palm Beach",
    img: lookTrainsbustles202612102300KaedraLingerie,
    alt: "Kaedra on a Palm Beach shopping street at night beside a glass storefront with green neon, one arm across her waist and one extended, wearing a purple satin lingerie top with ivory lace and green circuitry, a gold chain belt and a purple satin bustle skirt with ivory lace trim, green circuitry, a high front opening and a long train, purple strappy heels with gold ankle straps, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin lingerie top with ivory lace and green circuitry",
      "Gold chain belt with gold hardware",
      "Purple satin bustle skirt with ivory lace trim and green circuitry",
      "High front opening and long train",
      "Purple strappy heels with gold ankle straps",
      "Gold shard earrings and gold N pendant",
      "Palm Beach shopping street at night, glass storefront and green neon",
      "Trains and bustles trend, lingerie, gate 78.9 accept",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "highslit-2026-12-10-2200-kaedra-mimic",
    name: "High Slit Mimic London",
    img: lookHighslit202612102200KaedraMimic,
    alt: "Kaedra on a wet London street at night with lit storefronts, street lamps and green neon behind her, one hand on her hip, wearing a black sleeveless floor-length gown with ivory side panels, burgundy piping, gold buckle hardware and a high front slit with a gold zip, black pointed heels with gold ankle straps, gold shard earrings and a gold N pendant",
    pieces: [
      "Black sleeveless floor-length gown with ivory side panels and burgundy piping",
      "High front slit with gold zip, gold buckle hardware at waist and hip",
      "Black pointed heels with gold ankle straps, gold bracelets",
      "Gold shard earrings and gold N pendant",
      "London street at night, rain and wet pavement, lit storefronts and green neon",
      "High slit dresses and skirts fall and winter 2026/27 trend, source Luxus Magazine, mimic, gate 56.5 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "highslit-2026-12-10-2200-kaedra-premium-v2",
    name: "High Slit Premium NYC",
    img: lookHighslit202612102200KaedraPremiumV2,
    alt: "Kaedra on a New York City rooftop terrace at night with the lit skyline behind her, one hand raised and one resting on her thigh, wearing a purple shard NouGenAi premium velvet gown with green circuitry, faceted purple shard panels, gold trim, a rounded deep U neckline and a high slit, black strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium velvet gown with faceted shard panels",
      "Green circuitry, gold trim and hardware, rounded deep U neckline",
      "High slit, black strappy heels",
      "Gold shard earrings and gold N pendant",
      "New York City rooftop terrace at night, lit skyline behind her",
      "High slit dresses and skirts fall and winter 2026/27 trend, source Luxus Magazine, NouGenAi premium v2, gate 85.0 accept, rounded deep U pass, hips 42 pass, clean, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "highslit-2026-12-10-2200-kaedra-swim-v2",
    name: "High Slit Two-Piece Lake Worth Pier",
    img: lookHighslit202612102200KaedraSwimV2,
    alt: "Kaedra under a covered Lake Worth Pier walkway at night with hanging lanterns and string lights behind her, arms relaxed at her sides, wearing a metallic gold, teal and blue color-block swim-style two-piece with thin straps, a rounded deep U neckline, gold trim and a teal high-slit side panel, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Metallic gold, teal and blue color-block swim-style two-piece with thin straps",
      "Rounded deep U neckline, gold trim and gold side hardware",
      "Teal high-slit side panel, gold strappy heels and gold bracelet",
      "Gold shard earrings and gold N pendant",
      "Lake Worth Pier covered walkway at night, lanterns and string lights",
      "High slit dresses and skirts fall and winter 2026/27 trend, source Luxus Magazine, swim-style two-piece v2, gate 79.2 accept, rounded deep U pass",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "highslit-2026-12-10-2200-kaedra-lingerie",
    name: "High Slit Lingerie Dubai",
    img: lookHighslit202612102200KaedraLingerie,
    alt: "Kaedra on a Dubai waterfront at golden hour with the skyline and sunlit water behind her, one hand in her hair and one at her collarbone, wearing a purple satin and ivory lace lingerie top with green circuitry embroidery and a matching purple satin and sheer lace high-slit skirt with gold hardware, purple strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin and ivory lace lingerie top with green circuitry embroidery",
      "Matching purple satin and sheer lace skirt with a high slit",
      "Gold buckle hardware, purple strappy heels with gold ankle straps",
      "Gold shard earrings and gold N pendant",
      "Dubai waterfront at golden hour, skyline and sunlit water behind her",
      "High slit dresses and skirts fall and winter 2026/27 trend, source Luxus Magazine, lingerie, gate 61.0 review",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "sheerlayering-2026-12-10-2100-kaedra-premium-v2",
    name: "Sheer Layering Premium London",
    img: lookSheerlayering202612102100KaedraPremiumV2,
    alt: "Kaedra on a rainy London street corner at night with wet pavement, street lamps and lit storefronts behind her, arms crossed, wearing a purple shard NouGenAi premium gown with sheer organza, chiffon and mesh layers over opaque underpinnings, green circuitry, gold trim and a rounded deep U neckline, gold heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple shard NouGenAi premium gown with sheer organza, chiffon and mesh layers over opaque underpinnings",
      "Green circuitry, gold trim and rounded deep U neckline",
      "Gold heels, gold shard earrings and gold N pendant",
      "London street corner at night, rain and wet pavement, street lamps and lit storefronts",
      "Sheer layering fall and winter 2026/27 trend, NouGenAi premium v2, gate 85.7 accept, no flaws, seedable",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
    ],
  },
  {
    id: "droppedwaist-2026-12-10-2000-kaedra-mimic",
    name: "Dropped Waist Mimic Paris",
    img: lookDroppedwaist202612102000KaedraMimic,
    alt: "Kaedra on a wet Paris street at night with lit storefronts and cafe lights behind her, hands clasped low, wearing a long-sleeve black dropped-waist dress with ivory panels, burgundy accents and gold zip and buckle hardware, black pointed heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Black dropped-waist dress with ivory panels and burgundy accent",
      "Gold zip and buckle hardware, black pointed heels",
      "Gold shard earrings and gold N pendant",
      "Paris street at night, 02:07, wet stone and lit storefronts",
      "Dropped waist fall and winter 2026/27 trend, mimic, pose generated-mimic-60d898b9ea672381, monochromatic colorway dominant #1a1a1a, gate 69.4 review (cos 0.2784, embed 57.1, geo 98.2)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: deep U narrows to slightly pointed tip at base, hips fuller than canon 42",
    ],
    flaw: "deep U narrows to slightly pointed tip at base, hips fuller than canon 42",
  },
  {
    id: "droppedwaist-2026-12-10-2000-kaedra-premium",
    name: "Dropped Waist Premium Lake Worth Pier",
    img: lookDroppedwaist202612102000KaedraPremium,
    alt: "Kaedra on a wet Lake Worth Pier terrace at night beside stone columns and marina lights, one hand raised to her hair and her face angled to the side, wearing a purple shard gown with green circuitry accent, gold trim and a high slit, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple shard gown with green circuitry accent and gold trim",
      "High slit, gold strappy heels",
      "Gold shard earrings and gold N pendant",
      "Lake Worth Pier at night, 20:07, wet terrace, columns and marina lights",
      "Dropped waist fall and winter 2026/27 trend, NouGenAi premium, pose generated-premium-7e04cb346202ae60, analogous colorway dominant #5150b7, gate 39.3 review (cos 0.11, embed 15.0, geo 95.9, angled face)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: hips fuller than canon 42, rounded deep U pass",
    ],
    flaw: "hips fuller than canon 42, rounded deep U pass",
  },
  {
    id: "droppedwaist-2026-12-10-2000-kaedra-swim",
    name: "Dropped Waist Swim Washington DC",
    img: lookDroppedwaist202612102000KaedraSwim,
    alt: "Kaedra on a wet Washington DC street at night with neon storefront light behind her, arms crossed, wearing a black and ivory color-block swim-style two-piece with burgundy accent and gold hardware, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Black and ivory color-block swim-style two-piece with burgundy accent",
      "Gold hardware and gold strappy heels",
      "Gold shard earrings and gold N pendant",
      "Washington DC street at night, 20:07, wet pavement and neon storefronts",
      "Dropped waist fall and winter 2026/27 trend, swim-style two-piece, pose generated-two-piece-0b62eb0095b43186, tetradic square colorway dominant #c6ab63, gate 99.3 accept (cos 0.5181, embed 100.0, geo 97.6)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "droppedwaist-2026-12-10-2000-kaedra-lingerie",
    name: "Dropped Waist Lingerie Dubai",
    img: lookDroppedwaist202612102000KaedraLingerie,
    alt: "Kaedra on a Dubai marina dock at night with yachts and city lights behind her, one hand at her collarbone and one on her hip, wearing a deep shard purple lace and satin lingerie set with ivory lace, purple strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Deep shard purple lace and satin lingerie set with ivory lace",
      "Purple strappy heels and gold bracelet",
      "Gold shard earrings and gold N pendant",
      "Dubai marina dock at night, 05:07, yachts and city lights",
      "Dropped waist fall and winter 2026/27 trend, lace and satin lingerie set, pose generated-lingerie-358178362e3936c6, complementary colorway dominant #1c0035, gate 40.8 review (cos 0.115, embed 16.2, geo 98.1)",
      "Identity lock: exact same face as the canonical avatar, deep brown skin, long dark wavy hair, 39 to 27 to 42 at five seven, shard earrings, gold N pendant, no skin lightening, no tattoo, no billboard lettering",
      "Railed with flaw: pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "electric-blue-premium-london",
    name: "Electric Blue Premium London",
    img: lookElectricBluePremiumLondon,
    alt: "Kaedra on a wet London rooftop terrace at night with the lit skyline behind her, hands in her pockets, wearing a purple shard-faceted blazer and matching wide-leg trousers with green circuitry and gold trim over a chocolate brown ribbed turtleneck with a deep U cutout, purple heeled boots, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple shard-faceted blazer with green circuitry and gold trim",
      "Matching purple wide-leg trousers with gold buckle hardware",
      "Chocolate brown ribbed turtleneck with deep U cutout",
      "Purple heeled boots, purple shard earrings and gold N pendant",
      "London rooftop terrace at night, wet stone and lit skyline",
      "Electric blue winter 2026/27 trend, NouGenAi premium, gate 54.1 review",
      "Railed with flaw: deep U narrows to a slightly pointed tip at the base instead of a rounded deep U",
    ],
    flaw: "deep U narrows to a slightly pointed tip at the base instead of a rounded deep U",
  },
  {
    id: "electric-blue-swim-washington-dc",
    name: "Electric Blue Swim Washington DC",
    img: lookElectricBlueSwimWashingtonDc,
    alt: "Kaedra on a wet Washington DC sidewalk at night under an arched colonnade with string lights and a green neon sign, arms spread wide, wearing an electric blue and chocolate brown color-block swim-style two-piece with thin straps, gold trim and a high-cut leg, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Electric blue and chocolate brown color-block swim top with thin straps",
      "Matching high-cut swim bottom with gold trim",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Washington DC sidewalk at night, arched colonnade and string lights",
      "Electric blue winter 2026/27 trend, swim-style two-piece, gate 52.9 review",
      "Railed with flaw: hips noticeably fuller than canon 42 against the 27 waist",
    ],
    flaw: "hips noticeably fuller than canon 42 against the 27 waist",
  },
  {
    id: "xxl-coat-lingerie-tokyo",
    name: "XXL Coat Lingerie Tokyo",
    img: lookXxlCoatLingerieTokyo,
    alt: "Kaedra on a cobblestone Tokyo plaza at sunset with temple roofs and city buildings behind her, one arm raised behind her head, wearing an oversized purple XXL coat with green circuitry and shard motifs and gold trim worn open over a purple satin and black and blue lace lingerie set, purple strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Oversized purple XXL coat with green circuitry and shard motifs",
      "Gold buttons and gold piping",
      "Purple satin lingerie top with black and blue lace, deep U pass",
      "Matching purple satin and lace lingerie bottom",
      "Purple strappy heels, gold shard earrings and gold N pendant, premium shelf pass",
      "Tokyo cobblestone plaza at sunset, temple roofs and city buildings",
      "XXL coat trend, Hooks Magazine Winter 2026-27, gate 46.5 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "xxl-coat-swim-nyc",
    name: "XXL Coat Swim NYC",
    img: lookXxlCoatSwimNyc,
    alt: "Kaedra on a New York City sidewalk at night beside glass storefronts, looking to the side with her hands in her coat pockets, wearing a brown and blue color-block XXL coat with gold piping worn open over a blue and brown triangle swim two-piece with gold trim, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Brown and blue color-block XXL coat with gold piping",
      "Blue and brown triangle swim top with gold trim",
      "Matching swim bottom with gold hardware",
      "Gold strappy heels, gold shard earrings and gold N pendant, premium shelf pass",
      "New York City sidewalk at night, glass storefronts",
      "XXL coat trend, Hooks Magazine Winter 2026-27, gate 91.5 accept",
      "Railed with flaw: triangle pointed V instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "triangle pointed V instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "xxl-coat-premium-paris",
    name: "XXL Coat Premium Paris",
    img: lookXxlCoatPremiumParis,
    alt: "Kaedra on a wet Paris street at night beside glass storefronts with the Eiffel Tower behind her, wearing an oversized purple geometric quilted XXL coat with green circuitry embroidery and gold trim worn open over a black ribbed keyhole top and brown tailored trousers, brown boots, gold shard earrings and a gold N pendant",
    pieces: [
      "Oversized purple geometric quilted XXL coat",
      "Green circuitry embroidery and gold trim",
      "Black ribbed keyhole top and brown tailored trousers",
      "Brown boots, gold shard earrings and gold N pendant, premium shelf pass",
      "Paris street at night, glass storefronts and Eiffel Tower",
      "XXL coat trend, Hooks Magazine Winter 2026-27, gate 99.2 accept",
      "Railed with flaw: deep V keyhole instead of rounded deep U, hips fuller than canon 42",
    ],
    flaw: "deep V keyhole instead of rounded deep U, hips fuller than canon 42",
  },
  {
    id: "xxl-coat-mimic-lantana",
    name: "XXL Coat Mimic Lantana",
    img: lookXxlCoatMimicLantana,
    alt: "Kaedra under a rainy Lantana boardwalk arcade at dusk with wet pavement, neon and shop lights behind her, wearing an oversized cream XXL puffer coat with black and white speckled sherpa lapels worn open over a black ribbed deep U top and black tailored trousers, black pointed pumps, gold shard earrings and a gold N pendant",
    pieces: [
      "Oversized cream XXL puffer coat with speckled sherpa lapels",
      "Black ribbed deep U top, deep U pass",
      "Black tailored trousers and black pointed pumps",
      "Gold shard earrings and gold N pendant, premium shelf pass",
      "Rainy Lantana boardwalk arcade at dusk, wet pavement and neon",
      "XXL coat trend, Hooks Magazine Winter 2026-27, gate 73.1 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "satin-taffeta-lingerie",
    name: "Satin Taffeta Lingerie",
    img: lookSatinTaffetaLingerie,
    alt: "Kaedra on a New York City sidewalk at night beside glass storefronts, one hand behind her head, wearing a purple satin and burgundy lace lingerie set with a large bow motif and green circuitry embroidery, gold hardware, burgundy strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin lingerie top with burgundy lace trim and large bow motif",
      "Matching purple satin high-waisted lingerie bottom with burgundy lace trim",
      "Green circuitry embroidery and gold hardware, premium shelf pass",
      "Burgundy strappy heels, gold shard earrings and gold N pendant",
      "New York City sidewalk at night, glass storefronts",
      "Satin taffeta lingerie, gate 69.1 review",
      "Railed with flaw: balconette not deep U, hips fuller than canon 42",
    ],
    flaw: "balconette not deep U, hips fuller than canon 42",
  },
  {
    id: "satin-taffeta-swim-two-piece",
    name: "Satin Taffeta Swim Two-Piece",
    img: lookSatinTaffetaSwimTwoPiece,
    alt: "Kaedra on a Miami Beach waterfront walkway in golden light with palms, marina and water behind her, arms crossed low in a stride, wearing a gold and blue satin swim-style triangle two-piece with gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Gold and blue satin swim-style triangle top",
      "Matching gold and blue swim bottom with gold strap hardware",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Miami Beach waterfront walkway in golden light, palms and marina",
      "Satin taffeta swim two-piece, gate 72.1 accept",
      "Railed with flaw: triangle pointed V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "triangle pointed V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "satin-taffeta-nougenai-premium",
    name: "Satin Taffeta NouGenAi Premium",
    img: lookSatinTaffetaNougenaiPremium,
    alt: "Kaedra on a Dubai promenade at night beside glass towers with the lit skyline behind her, arms behind her back and one knee bent, wearing a purple satin taffeta structured mini dress with green circuitry embroidery, gold trim, a rounded deep U neckline and sculpted peplum panels, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin taffeta structured mini dress",
      "Green circuitry embroidery and gold trim",
      "Rounded deep U neckline, sculpted peplum panels, premium shelf pass",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Dubai promenade at night, glass towers and lit skyline",
      "Satin taffeta structured dress NouGenAi premium, gate 99.3 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "satin-taffeta-mimic",
    name: "Satin Taffeta Mimic",
    img: lookSatinTaffetaMimic,
    alt: "Kaedra on a wet Paris street at night with Haussmann buildings and street lamps behind her, one hand at her collarbone and one hand on her thigh, wearing a burgundy satin taffeta structured corset mini dress with ivory and black trim, gold clasp hardware and a pleated skirt, gold pointed pumps, gold shard earrings and a gold N pendant",
    pieces: [
      "Burgundy satin taffeta structured corset mini dress",
      "Ivory and black trim with gold clasp hardware",
      "Pleated structured skirt",
      "Gold pointed pumps, gold shard earrings and gold N pendant",
      "Paris street at night, wet pavement and street lamps",
      "Satin taffeta structured dress mimic, gate 71.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "brocade-jacquard-lingerie",
    name: "Brocade Jacquard Lingerie",
    img: lookBrocadeJacquardLingerie,
    alt: "Kaedra on a marina boardwalk at sunset with boats and water behind her, one hand in her hair, wearing a purple satin and burgundy lace lingerie set with green circuitry embroidery and gold hardware, purple and gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin lingerie top with burgundy lace trim",
      "Matching purple satin lingerie bottom with burgundy lace trim",
      "Green circuitry embroidery and gold hardware",
      "Purple and gold strappy heels, gold shard earrings and gold N pendant",
      "Marina boardwalk at sunset, boats and water",
      "Brocade jacquard heirloom lingerie, gate 53.1 review",
      "Railed with flaw: balconette sweetheart not rounded deep U, hips fuller than canon 42, weak face match",
    ],
    flaw: "balconette sweetheart not rounded deep U, hips fuller than canon 42, weak face match",
  },
  {
    id: "brocade-jacquard-swim-two-piece",
    name: "Brocade Jacquard Swim Two-Piece",
    img: lookBrocadeJacquardSwimTwoPiece,
    alt: "Kaedra on a waterfront boardwalk at dusk with a railing, river and boats behind her, both hands behind her head and legs crossed, wearing a gold floral brocade jacquard triangle swim two-piece with gold strap hardware, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Gold floral brocade jacquard triangle swim top",
      "Matching gold brocade jacquard swim bottom with gold strap hardware",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Waterfront boardwalk at dusk, railing, river and boats",
      "Brocade jacquard heirloom swim two-piece, gate 98.7 accept",
      "Railed with flaw: triangle pointed V not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "triangle pointed V not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "brocade-jacquard-nougenai-premium",
    name: "Brocade Jacquard NouGenAi Premium",
    img: lookBrocadeJacquardNougenaiPremium,
    alt: "Kaedra walking through a stone arched arcade at night with lanterns and a city skyline behind her, one hand raised in a wave, wearing a sleeveless purple brocade jacquard mini dress with green circuitry embroidery, gold trim, a rounded deep U neckline and a front gold zip, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple brocade jacquard sleeveless mini dress",
      "Green circuitry embroidery, gold trim and front gold zip",
      "Rounded deep U neckline, premium shelf pass",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Stone arched arcade at night, lanterns and city skyline",
      "Brocade jacquard heirloom NouGenAi premium, gate 99.1 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "brocade-jacquard-mimic",
    name: "Brocade Jacquard Mimic",
    img: lookBrocadeJacquardMimic,
    alt: "Kaedra on a rainy Paris riverside boardwalk at dusk with boats, city lights and the Eiffel Tower behind her, one hand on her hip and the other across her waist, wearing a sleeveless purple floral brocade jacquard mini dress with gold trim and a pointed deep V neckline, gold pointed pumps, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple floral brocade jacquard sleeveless mini dress",
      "Gold trim and gold waist hardware",
      "Gold pointed pumps, gold shard earrings and gold N pendant",
      "Paris riverside boardwalk in the rain at dusk, boats and Eiffel Tower",
      "Brocade jacquard heirloom mimic, gate 93.9 accept",
      "Railed with flaw: pointed deep V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed deep V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "palm-beach-croptop-lingerie",
    name: "Palm Beach Crop Top Lingerie",
    img: lookPalmBeachCroptopLingerie,
    alt: "Kaedra on a Palm Beach shopping street in daylight with palms and storefronts behind her, one arm raised overhead and one hand on her hip, wearing a purple satin and burgundy lace lingerie crop top with green circuitry embroidery, purple satin trousers with green circuitry and lace side panels and gold waist hardware, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple satin lingerie crop top with burgundy lace trim",
      "Purple satin trousers with lace side panels, substituted bottom",
      "Green circuitry embroidery and gold waist hardware",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Palm Beach shopping street in daylight, palms and storefronts",
      "Crop top lingerie, gate 47.6 reject",
      "Railed with flaw: pointed V not rounded deep U, hips fuller than canon 42, bottom substituted to satin trousers, face drift",
    ],
    flaw: "pointed V not rounded deep U, hips fuller than canon 42, bottom substituted to satin trousers, face drift",
  },
  {
    id: "paris-croptop-two-piece",
    name: "Paris Crop Top Two-Piece",
    img: lookParisCroptopTwoPiece,
    alt: "Kaedra standing on a wet Paris riverside walkway at night in the rain with boats and city lights behind her, arms relaxed at her sides, wearing a plum and burgundy color-block swim crop top with gold trim and gold strap buckles, a matching high-waisted swim bottom with gold trim and buckles, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Plum and burgundy color-block swim crop top with gold trim",
      "Matching high-waisted swim bottom with gold trim and buckles",
      "Gold strap buckles",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Paris riverside at night in the rain, boats and city lights",
      "Crop top swim two-piece, gate 79.7 accept",
      "Railed with flaw: pointed V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "tokyo-croptop-nougenai-premium",
    name: "Tokyo Crop Top NouGenAi Premium",
    img: lookTokyoCroptopNougenaiPremium,
    alt: "Kaedra on a wet Tokyo street at night beside glass storefronts, one hand on her hip, wearing a sleeveless purple shard-pattern crop top with green circuitry embroidery, gold trim and a front zip, matching purple shard-pattern high-waisted tailored trousers with green circuitry side stripes and gold hardware, gold pointed pumps, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple shard-pattern sleeveless crop top with front zip and gold trim",
      "Matching purple shard-pattern high-waisted tailored trousers",
      "Green circuitry embroidery and side stripes, gold hardware",
      "Gold pointed pumps, gold shard earrings and gold N pendant",
      "Tokyo street at night, wet pavement and glass storefronts",
      "Crop top NouGenAi premium, gate 87.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "washington-dc-croptop-mimic",
    name: "Washington DC Crop Top Mimic",
    img: lookWashingtonDcCroptopMimic,
    alt: "Kaedra on a rooftop terrace in Washington DC in daylight with the city skyline behind her, one arm behind her head and one hand at her lapel, wearing a black long-sleeve cropped tailored top with a gold-trimmed deep U neckline and gold buttons, cream high-waisted tailored trousers with gold waist hardware and a burgundy side stripe, gold strappy heels, gold shard earrings and a gold N pendant",
    pieces: [
      "Black long-sleeve cropped tailored top with gold-trimmed deep U neckline",
      "Cream high-waisted tailored trousers with gold waist hardware",
      "Burgundy side stripe and gold buttons",
      "Gold strappy heels, gold shard earrings and gold N pendant",
      "Washington DC rooftop terrace in daylight, city skyline",
      "Crop top high-waisted tailored set mimic, gate 99.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "velvet-rerender-lace-satin-velvet",
    name: "Velvet Rerender Lace Satin Velvet",
    img: lookVelvetRerenderLaceSatinVelvet,
    alt: "Kaedra standing barefoot in an elegant dressing room holding a sheer purple drape, wearing purple lace and satin lingerie with emerald velvet trim and gold hardware, shard earrings and a gold N pendant, with emerald velvet chairs and a vanity behind her",
    pieces: [
      "Purple lace and satin lingerie top with emerald velvet trim",
      "Matching purple lace lingerie bottom with emerald velvet waistband",
      "Gold hardware on the straps, center front and waistband",
      "Shard earrings and gold N pendant, barefoot",
      "Elegant dressing room, emerald velvet chairs, vanity and sheer purple drape",
      "2pm velvet rerender lace satin velvet, gate 76.2",
      "Railed with flaw: pointed V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "velvet-rerender-swim-two-piece",
    name: "Velvet Rerender Swim Two-Piece",
    img: lookVelvetRerenderSwimTwoPiece,
    alt: "Kaedra standing barefoot on a resort pool deck at sunset with cabanas and palm trees behind her, wearing a purple velvet swim-style two-piece with emerald and gold trim, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple velvet swim-style two-piece top with emerald and gold trim",
      "Matching purple velvet swim bottom with emerald and gold trim",
      "Gold shard earrings and gold N pendant",
      "Gold bracelet, barefoot",
      "Resort pool deck at sunset, cabanas and palm trees",
      "2pm velvet rerender swim two-piece, gate 97.2",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "velvet-rerender-nougenai-premium",
    name: "Velvet Rerender NouGenAi Premium",
    img: lookVelvetRerenderNougenaiPremium,
    alt: "Kaedra in a marble penthouse at night with green accent light and city windows behind her, one hand in her hair, wearing a purple and emerald draped velvet floor-length gown with gold trim and gold hardware, gold shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Purple velvet floor-length gown",
      "Emerald velvet diagonal drape with gold trim",
      "Gold hardware at the shoulders, waist and hip",
      "Gold shard earrings, gold N pendant and gold bracelets",
      "Marble penthouse at night, green accent light and city windows",
      "2pm velvet rerender NouGenAi premium, gate 69.2 review",
      "Railed with flaw: shallow U not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "shallow U not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "velvet-rerender-mimic-draped-sculpted",
    name: "Velvet Rerender Mimic Draped Sculpted",
    img: lookVelvetRerenderMimicDrapedSculpted,
    alt: "Kaedra standing in a grey studio with one arm extended, wearing a floor-length purple velvet draped sculpted gown with a cowl neckline, gathered waist and gold hardware, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple velvet draped sculpted floor-length gown",
      "Cowl neckline and gathered wrap waist",
      "Gold hardware at the waist and hip drape",
      "Gold shard earrings and gold N pendant",
      "Grey studio",
      "2pm velvet rerender mimic draped sculpted, gate 88.1",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "nyc-velvet-lingerie",
    name: "NYC Velvet Lingerie",
    img: lookNycVelvetLingerie,
    alt: "Kaedra standing in a tree-lined city street with both arms raised behind her head, wearing purple velvet and lace lingerie with leaf embroidery, a green circuitry band and gold hardware, gold shard earrings and a gold N pendant",
    pieces: [
      "Purple velvet lingerie top with lace trim and leaf embroidery",
      "Matching purple velvet and lace lingerie bottom",
      "Green circuitry band and gold hardware",
      "Gold shard earrings and gold N pendant",
      "Tree-lined city street",
      "Velvet draped sculpted lingerie, gate 98.4 accept, shelf pass",
      "Railed with flaw: pointed lace cups not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed lace cups not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "tokyo-velvet-two-piece",
    name: "Tokyo Velvet Two-Piece",
    img: lookTokyoVelvetTwoPiece,
    alt: "Kaedra on a wet rooftop terrace at night with the Tokyo skyline and Tokyo Tower behind her, one hand on her thigh, wearing a purple velvet swim-style two-piece with gold piping, gold shard earrings, a gold N pendant and a gold bracelet, barefoot",
    pieces: [
      "Purple velvet swim-style two-piece top with gold piping",
      "Matching purple velvet swim bottom with gold piping",
      "Gold shard earrings and gold N pendant",
      "Gold bracelet, barefoot",
      "Wet rooftop terrace at night, Tokyo skyline and Tokyo Tower",
      "Velvet draped sculpted two-piece, gate 70.4 accept",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "london-velvet-nougenai-premium",
    name: "London Velvet NouGenAi Premium",
    img: lookLondonVelvetNougenaiPremium,
    alt: "Kaedra on a wet London street at night with lit classical buildings behind her, one hand in her hair, wearing a purple draped velvet wrap midi dress with green circuitry embroidery and gold hardware, gold shard earrings, a gold N pendant and purple velvet pointed heels",
    pieces: [
      "Purple draped velvet wrap midi dress",
      "Green circuitry embroidery and gold hardware",
      "Gold shard earrings and gold N pendant",
      "Purple velvet pointed heels",
      "Wet London street at night, lit classical buildings",
      "Velvet draped sculpted NouGenAi premium, gate 92.1 accept, shelf pass",
      "Railed with flaw: pointed V wrap not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "pointed V wrap not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "beachfront-velvet-mimic",
    name: "Beachfront Velvet Mimic",
    img: lookBeachfrontVelvetMimic,
    alt: "Kaedra on a sunny beachfront promenade with palm trees and the ocean behind her, one hand raised in a wave, wearing a burgundy and emerald draped velvet gown with black and gold trim, gold shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Burgundy draped velvet gown with cowl neckline",
      "Emerald velvet waist drape with black and gold trim",
      "Gold shard earrings and gold N pendant",
      "Gold bracelets",
      "Sunny beachfront promenade, palm trees and ocean",
      "Velvet draped sculpted mimic, gate 78.1 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "paris-tuxedo-lingerie",
    name: "Paris Tuxedo Lingerie",
    img: lookParisTuxedoLingerie,
    alt: "Kaedra on a rainy Paris rooftop terrace at night under a glass canopy with the Eiffel Tower and city lights behind her, arms crossed at her waist, wearing purple satin lingerie with black lace trim, small black bows, green circuitry embroidery and gold hardware, purple shard earrings, a gold N pendant and purple pointed heels",
    pieces: [
      "Purple satin lingerie top with black lace trim and small black bow",
      "Matching purple satin lingerie bottom with green circuitry embroidery",
      "Gold hardware on the straps and waistband",
      "Purple shard earrings and gold N pendant",
      "Purple pointed heels with gold trim",
      "Rainy Paris rooftop terrace at night, glass canopy and Eiffel Tower",
      "Tuxedo dressing lingerie, gate 86.1 accept, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "plaza-tuxedo-two-piece",
    name: "Plaza Tuxedo Two-Piece",
    img: lookPlazaTuxedoTwoPiece,
    alt: "Kaedra in a stone plaza before classical columned buildings, one hand raised and legs crossed, wearing a black and ivory swim-style two-piece with gold piping, tuxedo lapel panels and small black bows, purple shard earrings, a gold N pendant and black and gold T-strap heels",
    pieces: [
      "Black and ivory swim-style two-piece top with gold piping",
      "Tuxedo lapel panels and small black bow at the center",
      "Matching black and ivory swim bottom with gold piping and side bows",
      "Purple shard earrings and gold N pendant",
      "Black and gold T-strap heels",
      "Stone plaza before classical columned buildings",
      "Tuxedo dressing two-piece, gate 58.5 review",
      "Railed with flaw: gate review, pointed V not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "gate review, pointed V not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "hotel-tuxedo-nougenai-premium",
    name: "Hotel Tuxedo NouGenAi Premium",
    img: lookHotelTuxedoNougenaiPremium,
    alt: "Kaedra under a lit hotel porte-cochere at night with stone columns, lanterns and palm trees, one arm raised overhead, wearing a purple satin tuxedo suit with black lapels embroidered with green circuitry and a NouGenAi patch, a black satin pointed V top, a gold bar clasp at the waist, purple shard earrings, a gold N pendant, a gold cuff and gold pointed heels",
    pieces: [
      "Purple satin tuxedo jacket with black lapels",
      "Green circuitry embroidery on the lapels and NouGenAi patch",
      "Black satin pointed V top",
      "Gold bar clasp at the waist",
      "Matching purple satin tailored trousers",
      "Purple shard earrings, gold N pendant and gold cuff",
      "Gold pointed heels",
      "Lit hotel porte-cochere at night, stone columns and lanterns",
      "Tuxedo dressing NouGenAi premium, gate 42.7 review, shelf pass",
      "Railed with flaw: gate review, pointed V neckline not rounded deep U",
    ],
    flaw: "gate review, pointed V neckline not rounded deep U",
  },
  {
    id: "beachfront-tuxedo-mimic",
    name: "Beachfront Tuxedo Mimic",
    img: lookBeachfrontTuxedoMimic,
    alt: "Kaedra on a sunny beachfront promenade with palm trees, sand and ocean behind her, one hand in her hair, wearing a black tuxedo jacket with satin lapels and gold piping over a white rounded deep U top, a black bow tie, a wide black satin cummerbund with gold stripes, black tailored trousers with a gold side stripe, purple shard earrings, a gold N pendant and black pointed heels",
    pieces: [
      "Black tuxedo jacket with satin lapels and gold piping",
      "White rounded deep U top with black bow tie",
      "Wide black satin cummerbund with gold stripes",
      "Black tailored trousers with gold side stripe",
      "Purple shard earrings and gold N pendant",
      "Black pointed heels with gold trim",
      "Sunny beachfront promenade, palm trees, sand and ocean",
      "Tuxedo dressing mimic, gate 54.8 review",
      "Railed with flaw: gate review, hips fuller than canon 42",
    ],
    flaw: "gate review, hips fuller than canon 42",
  },
  {
    id: "tokyo-thighhigh-boots-two-piece",
    name: "Tokyo Thigh-High Boots Two-Piece",
    img: lookTokyoThighhighBootsTwoPiece,
    alt: "Kaedra on a rainy Tokyo street at night with neon signs and wet pavement, one arm extended and one leg raised and bent, wearing a brown and gold swim-style two-piece with NouGenAi band lettering, black leather thigh-high stiletto boots with gold trim, gold shard earrings and a gold N pendant",
    pieces: [
      "Brown and gold swim-style two-piece top with NouGenAi band lettering",
      "Matching swim bottom with gold panels and NouGenAi lettering",
      "Black leather thigh-high stiletto boots with gold trim",
      "Gold shard earrings and gold N pendant",
      "Rainy Tokyo street at night, neon signs and wet pavement",
      "Thigh-high boots two-piece, gate 54.5 review",
      "Railed with flaw: deep V not rounded deep U, band lettering, hips much fuller than canon 42",
    ],
    flaw: "deep V not rounded deep U, band lettering, hips much fuller than canon 42",
  },
  {
    id: "miami-thighhigh-boots-nougenai-premium",
    name: "Miami Thigh-High Boots NouGenAi Premium",
    img: lookMiamiThighhighBootsNougenaiPremium,
    alt: "Kaedra on a Miami beachfront walkway with palm trees, glass buildings and the ocean behind her, arms behind her back and legs crossed, wearing a purple satin mini dress with a rounded deep U neckline, green circuitry embroidery, gold hardware and a NouGenAi patch, glossy purple thigh-high boots with gold trim, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin mini dress with rounded deep U neckline",
      "Green circuitry embroidery, gold hardware and NouGenAi patch",
      "Glossy purple thigh-high boots with gold trim and buckles",
      "Purple shard earrings and gold N pendant",
      "Miami beachfront walkway, palm trees and ocean",
      "Thigh-high boots NouGenAi premium, gate 69.1 review, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "nyc-thighhigh-boots-mimic",
    name: "NYC Thigh-High Boots Mimic",
    img: lookNycThighhighBootsMimic,
    alt: "Kaedra on a New York City sidewalk beside a glass building with yellow taxis behind her, one hand in her hair and the other on her thigh, wearing a brown knit short-sleeve mini dress with gold trim and a rounded deep U neckline, black leather thigh-high boots with gold buckle straps, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Brown knit short-sleeve mini dress with gold trim",
      "Rounded deep U neckline with gold trim",
      "Black leather thigh-high boots with gold buckle straps",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "New York City sidewalk, glass building and yellow taxis",
      "Thigh-high boots mimic, gate 73.3 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "london-cableknit-lingerie",
    name: "London Cableknit Lingerie",
    img: lookLondonCableknitLingerie,
    alt: "Kaedra under a glass canopy on a wet London marina walkway at blue hour, one hand on her hip and legs crossed, wearing purple satin lingerie with cable-braid embroidery, green circuitry, lace trim and gold hardware, purple shard earrings, a gold N pendant and black and gold strappy heels",
    pieces: [
      "Purple satin lingerie top with cable-braid embroidery and lace trim",
      "Matching purple satin lingerie bottom with green circuitry and gold hardware",
      "Purple shard earrings and gold N pendant",
      "Black and gold strappy heels",
      "Wet London marina walkway at blue hour, glass canopy",
      "Sculptural cable knit lingerie, gate 82.6 accept, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "nyc-cableknit-nougenai-premium",
    name: "NYC Cableknit NouGenAi Premium",
    img: lookNycCableknitNougenaiPremium,
    alt: "Kaedra before floor-to-ceiling glass with the New York City skyline behind her in daylight, one arm raised overhead and the other behind her head, wearing a purple sculptural cable-knit corset top with a deep U neckline, green circuitry embroidery and gold buckles, matching purple cable-knit trousers, gold shard earrings, a gold N pendant and gold strappy heels",
    pieces: [
      "Purple sculptural cable-knit corset top with deep U neckline",
      "Green circuitry embroidery and gold buckle hardware",
      "Matching purple cable-knit trousers with gold piping",
      "Gold shard earrings and gold N pendant",
      "Gold strappy heels",
      "NYC glass skyline in daylight",
      "Sculptural cable knit NouGenAi premium, gate 74.1 accept, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "tokyo-cableknit-mimic",
    name: "Tokyo Cableknit Mimic",
    img: lookTokyoCableknitMimic,
    alt: "Kaedra under a lit hotel canopy on a rainy Tokyo street at night, one hand in her hair and legs crossed, wearing a brown and burgundy sculptural cable-knit long-sleeve mini dress with cream ribbed deep U neckline, cuffs and hem and gold piping, a gold shard earring, a gold N pendant and gold strappy heels",
    pieces: [
      "Brown and burgundy sculptural cable-knit long-sleeve mini dress",
      "Cream ribbed deep U neckline, cuffs and hem with gold piping",
      "Gold shard earring and gold N pendant",
      "Gold strappy heels",
      "Rainy Tokyo street at night, lit hotel canopy and wet pavement",
      "Sculptural cable knit mimic, gate 55.6 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "lantana-plaid-lingerie",
    name: "Lantana Plaid Lingerie",
    img: lookLantanaPlaidLingerie,
    alt: "Kaedra under a beach cabana in Lantana with the ocean and sand behind her, both hands behind her head in profile, wearing purple satin lingerie with plaid lace and green circuitry embroidery, a gold N pendant and gold hoop earrings",
    pieces: [
      "Purple satin lingerie top with plaid lace and green circuitry embroidery",
      "Matching purple satin lingerie bottom with plaid lace",
      "Gold N pendant and gold hoop earrings",
      "Lantana beach cabana, ocean and sand",
      "Plaid tartan checks lingerie, gate 82.4 accept, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "washington-dc-plaid-two-piece",
    name: "Washington DC Plaid Two-Piece",
    img: lookWashingtonDcPlaidTwoPiece,
    alt: "Kaedra on a Washington DC sidewalk with the Capitol dome behind her, one arm crossed at her waist, barefoot, wearing a burgundy tartan plaid swim-style two-piece with gold trim, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Burgundy tartan plaid swim-style two-piece top with gold trim",
      "Matching swim bottom with gold trim",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "Washington DC sidewalk, Capitol dome behind her",
      "Plaid tartan checks swim two-piece, gate 47.8 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "london-plaid-nougenai-premium",
    name: "London Plaid NouGenAi Premium",
    img: lookLondonPlaidNougenaiPremium,
    alt: "Kaedra on a wet London street at golden hour with a black cab and stone buildings behind her, one arm raised overhead, wearing a purple plaid tailored blazer with green circuitry embroidery and gold piping over a purple satin top, matching purple plaid trousers with a NouGenAi waistband detail, gold shard earrings, a gold N pendant and gold pointed heels",
    pieces: [
      "Purple plaid tailored blazer with green circuitry embroidery and gold piping",
      "Purple satin top",
      "Matching purple plaid trousers with gold button and NouGenAi detail",
      "Gold shard earrings and gold N pendant",
      "Gold pointed heels with buckles",
      "Wet London street, black cab and stone buildings",
      "Plaid tartan checks NouGenAi premium, gate 48.7 reject, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "tokyo-plaid-mimic",
    name: "Tokyo Plaid Mimic",
    img: lookTokyoPlaidMimic,
    alt: "Kaedra on a rainy Tokyo street at night with glass storefronts and lit signs behind her, one hand in her hair, wearing a long red and navy tartan plaid coat dress with checkerboard trim, gold buttons, a belted waist and a front slit, gold shard earrings, a gold N pendant and tan pointed heels with black toe caps",
    pieces: [
      "Red and navy tartan plaid long coat dress with checkerboard trim",
      "Gold buttons, belted waist and front slit",
      "Gold shard earrings and gold N pendant",
      "Tan pointed heels with black toe caps and gold buckles",
      "Rainy Tokyo street at night, glass storefronts and lit signs",
      "Plaid tartan checks mimic, gate 43.6 review",
      "Railed with flaw: deep pointed V not rounded deep U",
    ],
    flaw: "deep pointed V not rounded deep U",
  },
  {
    id: "tokyo-spotlight-skirt-lingerie",
    name: "Tokyo Spotlight Skirt Lingerie",
    img: lookTokyoSpotlightSkirtLingerie,
    alt: "Kaedra on a Tokyo rooftop terrace at night in drizzle with lit lanterns and Tokyo Tower behind her, one hand raised, wearing deep purple lace satin lingerie with green circuitry embroidery and gold trim and a layered purple lace swath skirt, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Deep purple lace satin lingerie top with green circuitry embroidery and gold trim",
      "Layered deep purple lace swath skirt with gold edging",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Tokyo rooftop terrace, 23:00 night drizzle, lit lanterns and Tokyo Tower",
      "Spotlight skirts lingerie, gate 99.6 accept",
      "Railed with flaw: cup edge pointed V-ish not rounded deep U",
    ],
    flaw: "cup edge pointed V-ish not rounded deep U",
  },
  {
    id: "lake-worth-pier-spotlight-skirt-two-piece",
    name: "Lake Worth Pier Spotlight Skirt Two-Piece",
    img: lookLakeWorthPierSpotlightSkirtTwoPiece,
    alt: "Kaedra on Lake Worth Pier on a clear morning with the ocean and pier canopy behind her, arms crossed at her waist, wearing a plum swim-style two-piece with gold trim and a layered purple and rose swath wrap skirt with gold edging, purple shard earrings, a gold N pendant, a gold bracelet and gold strappy sandals",
    pieces: [
      "Plum swim-style two-piece top with gold trim",
      "Matching swim bottom with gold trim",
      "Layered purple and rose swath wrap skirt with gold edging",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Gold strappy sandals",
      "Lake Worth Pier, 09:00 clear, ocean and pier canopy",
      "Spotlight skirts swim two-piece, gate 59.5 review",
      "Railed with flaw: pointed V not rounded deep U, hips fuller than canon 42, face drift review",
    ],
    flaw: "pointed V not rounded deep U, hips fuller than canon 42, face drift review",
  },
  {
    id: "london-spotlight-skirt-nougenai-premium",
    name: "London Spotlight Skirt NouGenAi Premium",
    img: lookLondonSpotlightSkirtNougenaiPremium,
    alt: "Kaedra on a wet London street in afternoon drizzle with a black cab and stone buildings behind her, one hand behind her head, wearing a black halter top with gold trim and a purple layered statement skirt with green circuitry embroidery, gold hardware and a NouGenAi waistband, purple shard earrings, a gold N pendant and black strappy heels",
    pieces: [
      "Black halter top with gold trim",
      "Purple layered statement skirt with green circuitry embroidery and gold hardware",
      "NouGenAi waistband",
      "Purple shard earrings and gold N pendant",
      "Black strappy heels with gold ankle straps",
      "London street, 14:00 drizzle, black cab and stone buildings",
      "Spotlight skirts NouGenAi premium, gate 62.1 review",
      "Railed with flaw: face drift review, hair shorter wet, circuitry loud borderline shelf",
    ],
    flaw: "face drift review, hair shorter wet, circuitry loud borderline shelf",
  },
  {
    id: "nyc-spotlight-skirt-mimic",
    name: "NYC Spotlight Skirt Mimic",
    img: lookNycSpotlightSkirtMimic,
    alt: "Kaedra on a New York City waterfront boardwalk in the morning with the skyline and river behind her, one hand on her hip, wearing a black sleeveless top with a rounded deep U neckline and an ivory swooshy layered sweeping statement skirt with burgundy swaths, gold trim and tulle underskirt, purple shard earrings, a gold N pendant and black pointed heels",
    pieces: [
      "Black sleeveless top with rounded deep U neckline",
      "Ivory layered sweeping statement skirt with burgundy swaths and gold trim",
      "Ivory tulle underskirt",
      "Purple shard earrings and gold N pendant",
      "Black pointed heels with gold detail",
      "NYC waterfront boardwalk, 09:00 day, skyline and river",
      "Spotlight skirts mimic, gate 98.0 accept",
    ],
  },
  {
    id: "tokyo-faux-fur-lingerie",
    name: "Tokyo Faux Fur Lingerie",
    img: lookTokyoFauxFurLingerie,
    alt: "Kaedra on a rainy Tokyo street at night with lit signs behind her, one arm raised behind her head, wearing a purple satin lace lingerie top with gold hardware and a purple faux fur stole draped over her shoulders, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin lace lingerie top with gold hardware",
      "Purple faux fur stole draped over her shoulders",
      "Purple shard earrings and gold N pendant",
      "Rainy Tokyo street at night, lit signs",
      "Statement faux fur lingerie, gate 98.1 accept",
      "Railed with flaw: balconette neckline not rounded deep U",
    ],
    flaw: "balconette neckline not rounded deep U",
  },
  {
    id: "miami-beach-faux-fur-two-piece",
    name: "Miami Beach Faux Fur Two-Piece",
    img: lookMiamiBeachFauxFurTwoPiece,
    alt: "Kaedra on Miami Beach with the ocean, palms and beach hotels behind her, one hand behind her head, wearing a burgundy, green and blue swim-style two-piece with gold trim and dark green faux fur trim, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Burgundy, green and blue swim-style two-piece top with gold trim and dark green faux fur trim",
      "Matching swim bottom with gold trim and dark green faux fur trim",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Miami Beach, ocean, palms and beach hotels",
      "Statement faux fur swim two-piece, gate 96.6 accept",
      "Railed with flaw: triangle V not deep U, hips much fuller than canon 42",
    ],
    flaw: "triangle V not deep U, hips much fuller than canon 42",
  },
  {
    id: "washington-dc-faux-fur-nougenai-premium",
    name: "Washington DC Faux Fur NouGenAi Premium",
    img: lookWashingtonDcFauxFurNougenaiPremium,
    alt: "Kaedra in Washington DC with the Washington Monument blurred behind her, wearing a purple statement faux fur coat with green rim light and a NouGenAi label over a purple satin top with gold trim, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple statement faux fur coat with green rim light and NouGenAi label",
      "Purple satin top with gold trim",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Washington DC street, Washington Monument behind her",
      "Statement faux fur NouGenAi premium, gate 99.2 accept",
      "Railed with flaw: deep V not rounded deep U",
    ],
    flaw: "deep V not rounded deep U",
  },
  {
    id: "paris-faux-fur-mimic",
    name: "Paris Faux Fur Mimic",
    img: lookParisFauxFurMimic,
    alt: "Kaedra on a Paris street with Haussmann buildings and cafe tables behind her, one arm raised, wearing a brown and cream statement faux fur jacket with a wide cream collar, a brown belt with gold buckles and a black mini skirt with gold trim, purple shard earrings and a gold N pendant",
    pieces: [
      "Brown and cream statement faux fur jacket with wide cream collar and cuffs",
      "Brown belt with gold buckles",
      "Black mini skirt with gold trim",
      "Purple shard earrings and gold N pendant",
      "Paris street, Haussmann buildings and cafe tables",
      "Statement faux fur mimic, gate 97.2 accept",
      "Railed with flaw: deep V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "deep V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "tokyo-two-tone-two-piece",
    name: "Tokyo Two-Tone Two-Piece",
    img: lookTokyoTwoToneTwoPiece,
    alt: "Kaedra under a glass canopy in Tokyo at night in the rain with lit towers behind her, wearing a teal and royal blue color-block swim two-piece with purple panels and gold trim, shard earrings and a gold N pendant, hands behind her back",
    pieces: [
      "Teal and royal blue color-block swim two-piece top with purple panels and gold trim",
      "Matching high-cut swim bottom with gold trim",
      "Shard earrings and gold N pendant",
      "Tokyo glass canopy at night in the rain, lit towers",
      "Two-tone color blocking swim two-piece, gate 99.4 accept",
      "Railed with flaw: triangle V not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "triangle V not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "nyc-two-tone-nougenai-premium",
    name: "NYC Two-Tone NouGenAi Premium",
    img: lookNycTwoToneNougenaiPremium,
    alt: "Kaedra on a New York City rooftop terrace at dusk with the skyline and green accent light behind her, one arm raised, wearing a purple satin and black color-block mini dress with green circuitry embroidery, gold hardware, a NouGenAi hem label and a rounded deep U neckline, gold shard earrings, a gold N pendant, a gold bracelet and gold strappy heels",
    pieces: [
      "Purple satin and black color-block mini dress with green circuitry embroidery",
      "Gold hardware, NouGenAi hem label, rounded deep U neckline",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "Gold strappy heels",
      "NYC rooftop terrace at dusk, skyline and green accent light",
      "Two-tone color blocking NouGenAi premium, gate 43.4 reject",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "paris-two-tone-mimic",
    name: "Paris Two-Tone Mimic",
    img: lookParisTwoToneMimic,
    alt: "Kaedra on a rainy Paris terrace with stone columns, a glass canopy and Haussmann buildings behind her, wearing a black and cream color-block mini dress split by a red center panel with gold trim and a rounded deep U neckline, gold shard earrings, a gold N pendant and black and gold pointed heels, one hand in her hair",
    pieces: [
      "Black and cream color-block mini dress with red center panel and gold trim",
      "Rounded deep U neckline, thin gold chain straps",
      "Gold shard earrings and gold N pendant",
      "Black and gold pointed heels",
      "Rainy Paris terrace, stone columns and glass canopy",
      "Two-tone color blocking mimic, gate 31.9 review",
      "Railed with flaw: profile face gate review",
    ],
    flaw: "profile face gate review",
  },
  {
    id: "paris-balloon-trousers-lingerie",
    name: "Paris Balloon Trousers Lingerie",
    img: lookParisBalloonTrousersLingerie,
    alt: "Kaedra in a Paris glasshouse in the rain with Haussmann buildings behind the glass, one hand in her hair, wearing a purple satin lace bra with green circuitry embroidery on the band and purple satin balloon shorts with lace hems, green circuitry embroidery and gold hardware, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple satin lace bra with green circuitry embroidery on the band",
      "Purple satin balloon shorts with lace hems, green circuitry embroidery and gold hardware",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Paris glasshouse in the rain, Haussmann buildings behind the glass",
      "Balloon trousers lingerie, gate 99.0 accept",
      "Railed with flaw: lace V neckline not rounded deep U, balloon shorts widen hip read past 42",
    ],
    flaw: "lace V neckline not rounded deep U, balloon shorts widen hip read past 42",
  },
  {
    id: "tokyo-balloon-trousers-two-piece",
    name: "Tokyo Balloon Trousers Two-Piece",
    img: lookTokyoBalloonTrousersTwoPiece,
    alt: "Kaedra on a rainy Tokyo marina boardwalk at night with boats and city lights behind her, one arm raised and one hand behind her head, wearing a teal swim two-piece with gold trim and gold ruched hip bands, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Teal swim two-piece top with gold trim",
      "Teal swim bottom with gold trim and gold ruched hip bands",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Rainy Tokyo marina boardwalk at night, boats and city lights",
      "Balloon trousers swim two-piece, gate 99.3 accept",
      "Railed with flaw: triangle V neckline not deep U, hips fuller than canon 42",
    ],
    flaw: "triangle V neckline not deep U, hips fuller than canon 42",
  },
  {
    id: "palm-beach-balloon-trousers-nougenai-premium",
    name: "Palm Beach Balloon Trousers NouGenAi Premium",
    img: lookPalmBeachBalloonTrousersNougenaiPremium,
    alt: "Kaedra on a Palm Beach shopping street at night with palms and lit storefronts behind her, one arm raised overhead, wearing a black satin crop top with green circuitry embroidery, a NouGenAi label and a deep U neckline, purple satin balloon trousers with gold hardware and tapered cuffs, purple shard earrings and gold bracelets",
    pieces: [
      "Black satin crop top with green circuitry embroidery and NouGenAi label",
      "Purple satin balloon trousers with gold hardware and tapered cuffs",
      "Purple shard earrings and gold bracelets",
      "Palm Beach shopping street at night, palms and lit storefronts",
      "Balloon trousers NouGenAi premium, gate 67.4 review",
      "Railed with flaw: review gate 67.4, not seedable",
    ],
    flaw: "review gate 67.4, not seedable",
  },
  {
    id: "dc-balloon-trousers-mimic",
    name: "DC Balloon Trousers Mimic",
    img: lookDcBalloonTrousersMimic,
    alt: "Kaedra under a covered arcade in Washington DC at night in the rain with green neon and warm lamps, wearing an ivory cable knit long sleeve top with brown side panels, gold trim and a deep U neckline, ivory satin balloon trousers with a brown belt with gold buckles and tapered cuffs, gold shard earrings, a gold N pendant and brown suede heeled ankle boots, one hand on her thigh",
    pieces: [
      "Ivory cable knit long sleeve top with brown side panels and gold trim",
      "Ivory satin balloon trousers with brown belt, gold buckles and tapered cuffs",
      "Gold shard earrings and gold N pendant",
      "Brown suede heeled ankle boots with gold hardware",
      "Covered arcade in Washington DC at night, rain and green neon",
      "Balloon trousers mimic, gate 83.4 accept, clean seedable",
    ],
  },
  {
    id: "paris-funnel-neck-lingerie",
    name: "Paris Funnel Neck Lingerie",
    img: lookParisFunnelNeckLingerie,
    alt: "Kaedra on a rainy Paris cafe terrace in the daytime with cobblestones, cafe chairs, a wall clock and Haussmann buildings behind her, wearing a purple lace bra and panties with NouGenAi lettering on the bands under an open purple lace robe, a purple shard earring, a gold N pendant and a gold bracelet, barefoot with one hand in her hair",
    pieces: [
      "Purple lace bra and panties with NouGenAi lettering on the bands",
      "Open purple lace robe with gold trim",
      "Purple shard earring, gold N pendant and gold bracelet",
      "Barefoot",
      "Rainy Paris cafe terrace in the daytime, cobblestones and wall clock",
      "Funnel neck coat lingerie, gate 47.1 review",
      "Railed with flaw: hips fuller than canon 42, lettering on bands, barefoot, funnel collar missing",
    ],
    flaw: "hips fuller than canon 42, lettering on bands, barefoot, funnel collar missing",
  },
  {
    id: "tokyo-funnel-neck-two-piece",
    name: "Tokyo Funnel Neck Two-Piece",
    img: lookTokyoFunnelNeckTwoPiece,
    alt: "Kaedra under a glass canopy in Tokyo at night in the rain with lit billboards behind her, wearing a long brown funnel neck coat with gold trim open over a purple and brown swim two-piece with gold trim and NouGenAi lettering, purple shard earrings, a gold N pendant and gold strappy heels, one arm raised",
    pieces: [
      "Long brown funnel neck coat with gold trim",
      "Purple and brown swim two-piece with gold trim and NouGenAi lettering",
      "Purple shard earrings and gold N pendant",
      "Gold strappy heels",
      "Tokyo glass canopy at night in the rain, lit billboards",
      "Funnel neck coat swim two-piece, gate 90.9 accept",
      "Railed with flaw: pointed V not rounded deep U, hips fuller than canon 42, billboard lettering",
    ],
    flaw: "pointed V not rounded deep U, hips fuller than canon 42, billboard lettering",
  },
  {
    id: "miami-funnel-neck-nougenai-premium",
    name: "Miami Funnel Neck NouGenAi Premium",
    img: lookMiamiFunnelNeckNougenaiPremium,
    alt: "Kaedra on a rainy Miami Beach boardwalk at night with sand, palms and lit buildings behind her, wearing a long purple funnel neck coat with green circuitry embroidery and gold zips open over a purple satin midi dress with green circuitry embroidery and a NouGenAi label, purple shard earrings, a gold N pendant, a gold bracelet and purple pointed heels",
    pieces: [
      "Long purple funnel neck coat with green circuitry embroidery and gold zips",
      "Purple satin midi dress with green circuitry embroidery and NouGenAi label",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Purple pointed heels with gold hardware",
      "Rainy Miami Beach boardwalk at night, sand and palms",
      "Funnel neck coat NouGenAi premium, gate 55.7 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "nyc-funnel-neck-mimic",
    name: "NYC Funnel Neck Mimic",
    img: lookNycFunnelNeckMimic,
    alt: "Kaedra on a wet New York City street at night with a yellow taxi behind her, wearing a long wine funnel neck coat open over a brown mini dress with a notched neckline, purple shard earrings, a gold N pendant, a gold bracelet and brown pointed heels, one hand in her hair",
    pieces: [
      "Long wine funnel neck coat",
      "Brown mini dress with notched neckline",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Brown pointed heels",
      "Wet New York City street at night, yellow taxi",
      "Funnel neck coat mimic, gate 52.1 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "crimson-black-mixed-dubai",
    name: "Crimson Black Mixed Dubai",
    img: lookCrimsonBlackMixedDubai,
    alt: "Kaedra on a Dubai rooftop terrace at sunset with the skyline and Burj Khalifa behind her, both hands in her curly hair, wearing a crimson lace bra and black panties with gold hardware, gold shard earrings, a gold N pendant and a gold bracelet, barefoot beside a plunge pool",
    pieces: [
      "Crimson lace bra with gold hardware",
      "Black panties with gold hardware",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "Barefoot, both hands in her hair",
      "Dubai rooftop terrace at sunset, Burj Khalifa skyline",
      "Fresh fashion lingerie, gate 80.7",
      "Railed with flaw: hips fuller, thigh tattoo, deep V, glossy skin",
    ],
    flaw: "hips fuller, thigh tattoo, deep V, glossy skin",
  },
  {
    id: "burgundy-soft-corset-penthouse",
    name: "Burgundy Soft Corset Penthouse",
    img: lookBurgundySoftCorsetPenthouse,
    alt: "Kaedra leaning against a black marble counter in a penthouse at night with floor to ceiling glass, skyline lights and green accent light, wearing a burgundy satin soft-corset camisole with lace trim and matching lace-trim shorts with gold hardware, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Burgundy satin soft-corset camisole with lace trim",
      "Matching lace-trim shorts with gold hardware",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "Penthouse marble counter, skyline and green accent light",
      "Fresh fashion lingerie, gate 98.9",
      "Railed with flaw: thigh tattoo, hips fuller, deep V",
    ],
    flaw: "thigh tattoo, hips fuller, deep V",
  },
  {
    id: "midnight-sheer-panel-nyc",
    name: "Midnight Sheer Panel NYC",
    img: lookMidnightSheerPanelNyc,
    alt: "Kaedra standing on a rainy New York City crosswalk at night with a yellow taxi and lit storefronts behind her, wearing a midnight navy satin bra and panties with sheer mesh panels and gold side ties, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Midnight navy satin bra with sheer mesh panels",
      "Matching panties with sheer panels and gold side ties",
      "Gold shard earrings, gold N pendant and gold bracelet",
      "Rainy NYC crosswalk at night, yellow taxi",
      "Fresh fashion lingerie, gate 98.9",
      "Railed with flaw: thigh tattoo, deep V, hips fuller, blurry signage",
    ],
    flaw: "thigh tattoo, deep V, hips fuller, blurry signage",
  },
  {
    id: "emerald-leavers-lace-paris",
    name: "Emerald Leavers Lace Paris",
    img: lookEmeraldLeaversLaceParis,
    alt: "Kaedra on a rainy Paris terrace with Haussmann rooftops behind her, wet wavy hair, wearing an emerald Leavers lace bra and matching lace panties with gold hardware, gold shard earrings, a gold N pendant and gold bracelets, one hand in her hair",
    pieces: [
      "Emerald Leavers lace bra with gold hardware",
      "Matching emerald lace panties",
      "Gold shard earrings, gold N pendant and gold bracelets",
      "Wet wavy hair, rain on skin",
      "Rainy Paris terrace, Haussmann rooftops",
      "Fresh fashion lingerie, gate 98.9",
      "Railed with flaw: hips fuller, thigh tattoo, deep V, feet cropped",
    ],
    flaw: "hips fuller, thigh tattoo, deep V, feet cropped",
  },
  {
    id: "mint-pistachio-silk-miami",
    name: "Mint Pistachio Silk Miami",
    img: lookMintPistachioSilkMiami,
    alt: "Kaedra on a Miami rooftop terrace at night with palm trees, string lights and the skyline across the water, wearing a mint pistachio silk camisole with lace trim and matching lace-trim panties with gold hardware, gold shard earrings and a gold N pendant, barefoot and walking toward the camera",
    pieces: [
      "Mint pistachio silk camisole with lace trim",
      "Matching lace-trim panties with gold hardware",
      "Gold shard earrings and gold N pendant",
      "Barefoot",
      "Miami rooftop terrace at night, palms and skyline",
      "Fresh fashion lingerie, gate 63.8 review",
      "Railed with flaw: weak face, deep V, hips fuller than 42, foot cropped",
    ],
    flaw: "weak face, deep V, hips fuller than 42, foot cropped",
  },
  {
    id: "karui-cosplay",
    name: "Karui Cosplay",
    img: lookKaruiCosplay,
    alt: "Kaedra cosplaying Karui in a misty mountain village, long red wavy hair, wearing a dark grey sleeveless wrap top and wrap skirt over black pants with a white sash, a katana on her back, shard earrings, a gold N pendant and black ninja sandals, in a fighting stance",
    pieces: [
      "Dark grey sleeveless wrap top and wrap skirt",
      "Black pants with white sash",
      "Katana on back",
      "Long red wavy hair",
      "Shard earrings and gold N pendant",
      "Black ninja sandals",
      "Misty mountain village",
      "Black anime cosplay, gate 98.4",
      "Railed with flaw: foot cropped, hips obscured wider",
    ],
    flaw: "foot cropped, hips obscured wider",
  },
  {
    id: "villetta-nu-cosplay",
    name: "Villetta Nu Cosplay",
    img: lookVillettaNuCosplay,
    alt: "Kaedra cosplaying Villetta Nu on a city street, long silver hair in a low ponytail, wearing a black military uniform jacket with gold piping, buttons and epaulettes, matching black pants with gold side stripes, gold shard earrings, a gold N pendant and black lace-up boots",
    pieces: [
      "Black military uniform jacket with gold piping and epaulettes",
      "Black pants with gold side stripes",
      "Long silver low ponytail",
      "Gold shard earrings and gold N pendant",
      "Black lace-up boots",
      "City street",
      "Black anime cosplay, gate 84.0",
      "Railed with flaw: moderate V, bust muted",
    ],
    flaw: "moderate V, bust muted",
  },
  {
    id: "canary-cosplay",
    name: "Canary Cosplay",
    img: lookCanaryCosplay,
    alt: "Kaedra cosplaying Canary against a dark backdrop, long braids with purple shard beads, wearing a black tailored suit with a white shirt and black tie, purple shard earrings and black dress shoes, holding a gold-topped cane",
    pieces: [
      "Black tailored suit, white shirt and black tie",
      "Long braids with purple shard beads",
      "Purple shard earrings",
      "Gold-topped cane",
      "Black dress shoes",
      "Dark studio backdrop",
      "Black anime cosplay, gate 97.1",
      "Railed with flaw: hips fuller, waist boxy",
    ],
    flaw: "hips fuller, waist boxy",
  },
  {
    id: "michiko-malandro-cosplay",
    name: "Michiko Malandro Cosplay",
    img: lookMichikoMalandroCosplay,
    alt: "Kaedra cosplaying Michiko Malandro in a white studio, long black wavy hair with sunglasses on her head, wearing a black deep V crop top, blue denim shorts, purple shard earrings, a gold N pendant and a gold bracelet, barefoot with one hand on her hip",
    pieces: [
      "Black deep V crop top",
      "Blue denim shorts",
      "Sunglasses on head, barefoot",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "White studio",
      "Black anime cosplay, gate 98.9",
      "Railed with flaw: deep V, hips fuller than 42",
    ],
    flaw: "deep V, hips fuller than 42",
  },
  {
    id: "yoruichi-shihoin-cosplay",
    name: "Yoruichi Shihoin Cosplay",
    img: lookYoruichiShihoinCosplay,
    alt: "Kaedra cosplaying Yoruichi Shihoin in a grey studio, long purple hair in a high ponytail with a red bow, wearing an orange wrap crop top with a deep V neckline, black cropped pants with a cream sash, cream arm and leg wraps, shard earrings and a gold N pendant, one arm raised behind her head",
    pieces: [
      "Orange wrap crop top, deep V neckline",
      "Black cropped pants with cream sash",
      "Cream arm and leg wraps, barefoot",
      "Purple high ponytail with red bow",
      "Shard earrings and gold N pendant",
      "Grey studio",
      "Black anime cosplay, gate 79.1",
      "Railed with flaw: deep V not deep U",
    ],
    flaw: "deep V not deep U",
  },
  {
    id: "london-cropped-jacket-lingerie",
    name: "London Cropped Jacket Lingerie",
    img: lookLondonCroppedJacketLingerie,
    alt: "Kaedra on a London rooftop terrace in daytime drizzle wearing a purple quilted cropped jacket with green circuitry embroidery and gold buttons open over a purple lace lingerie set with gold hardware, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple quilted cropped jacket with green circuitry embroidery and gold buttons",
      "Purple lace lingerie set with gold hardware",
      "Purple shard earrings and gold N pendant",
      "London rooftop terrace in daytime drizzle",
      "Cropped jacket lingerie, gate 98.3",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "tokyo-cropped-jacket-two-piece",
    name: "Tokyo Cropped Jacket Two-Piece",
    img: lookTokyoCroppedJacketTwoPiece,
    alt: "Kaedra in a glass atrium in Tokyo at night in the rain wearing a burgundy quilted cropped jacket with gold piping open over a burgundy swim two-piece with gold trim, gold shard earrings and a gold N pendant",
    pieces: [
      "Burgundy quilted cropped jacket with gold piping",
      "Burgundy swim two-piece with gold trim",
      "Gold shard earrings and gold N pendant",
      "Tokyo glass atrium at night in the rain",
      "Cropped jacket swim two-piece, gate 90.0",
      "Railed with flaw: hips fuller than canon 42, neckline V/U not rounded deep U",
    ],
    flaw: "hips fuller than canon 42, neckline V/U not rounded deep U",
  },
  {
    id: "miami-cropped-jacket-nougenai-premium",
    name: "Miami Cropped Jacket NouGenAi Premium",
    img: lookMiamiCroppedJacketNougenaiPremium,
    alt: "Kaedra on stone steps in Miami Beach at night with palm trees and art deco buildings behind her, wearing a purple cropped jacket with green circuitry embroidery, gold buttons and a NouGenAi label open over a black deep V top, a purple mini skirt with a NouGenAi label, purple shard earrings, a gold N pendant, a gold bracelet and gold pointed heels",
    pieces: [
      "Purple cropped jacket with green circuitry embroidery and gold buttons",
      "Black deep V top",
      "Purple mini skirt with NouGenAi label",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Gold pointed heels",
      "Miami Beach steps, palms and art deco buildings at night",
      "Cropped jacket NouGenAi premium, gate 77.5",
      "Railed with flaw: deep V not rounded deep U, hips fuller than canon 42",
    ],
    flaw: "deep V not rounded deep U, hips fuller than canon 42",
  },
  {
    id: "nyc-cropped-jacket-mimic",
    name: "NYC Cropped Jacket Mimic",
    img: lookNycCroppedJacketMimic,
    alt: "Kaedra on a wet cobblestone arcade in New York City at night wearing a burgundy quilted cropped jacket with gold piping open over a black satin mini dress with gold trim and a rounded deep U neckline, gold shard earrings, a gold N pendant and black and gold pointed heels",
    pieces: [
      "Burgundy quilted cropped jacket with gold piping",
      "Black satin mini dress with gold trim, rounded deep U neckline",
      "Gold shard earrings and gold N pendant",
      "Black and gold pointed heels",
      "New York City wet cobblestone arcade at night",
      "Cropped jacket mimic, gate 60.5 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "white-lace-stone-wall",
    name: "White Lace Stone Wall",
    img: lookWhiteLaceStoneWall,
    alt: "Kaedra leaning against a pale stone wall outdoors with both hands in her hair, wearing a white lace one-piece bodysuit with thin straps and a rounded deep U neckline, gold shard earrings and a gold N pendant, barefoot on sandy ground",
    pieces: [
      "White lace one-piece bodysuit",
      "Thin straps, rounded deep U neckline",
      "Gold shard earrings and gold N pendant",
      "Barefoot",
      "Pale stone wall, sandy ground",
      "White lace one-piece, gate 99.3",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "garden-doors-back-two-piece",
    name: "Garden Doors Back Two-Piece",
    img: lookGardenDoorsBackTwoPiece,
    alt: "Kaedra in side profile at a carved wooden garden door framed by pink and red roses, one hand on the door and looking toward the camera, wearing a black lace two-piece top with gold trim, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black lace two-piece top with gold trim",
      "Gold shard earrings and gold N pendant",
      "Gold bracelet",
      "Carved wooden garden door with pink and red roses",
      "Back two-piece, gate 99.2",
      "Railed with flaw: pointed neckline not rounded deep U",
    ],
    flaw: "pointed neckline not rounded deep U",
  },
  {
    id: "garden-doors-swim-two-piece",
    name: "Garden Doors Swim Two-Piece",
    img: lookGardenDoorsSwimTwoPiece,
    alt: "Kaedra facing the camera between open carved wooden garden doors framed by pink and red roses, both hands in her hair, wearing a black lace bra and matching black lace panties with gold chain trim, gold shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black lace bra with gold chain trim",
      "Matching black lace panties with gold chain trim",
      "Gold shard earrings and gold N pendant",
      "Gold bracelet",
      "Open carved wooden garden doors with pink and red roses",
      "Bra and panties two-piece, gate 98.4",
      "Railed with flaw: hips fuller than canon 42, pointed neckline not rounded deep U",
    ],
    flaw: "hips fuller than canon 42, pointed neckline not rounded deep U",
  },
  {
    id: "garden-doors-two-piece",
    name: "Garden Doors Two-Piece",
    img: lookGardenDoorsTwoPiece,
    alt: "Kaedra in profile at a carved wooden garden door framed by pink roses, one hand on the door and looking over her shoulder, wearing a black lace camisole top with thin straps, a fitted black mini skirt, black lace-top fishnet stockings, gold shard earrings and gold bracelets",
    pieces: [
      "Black lace camisole top",
      "Thin straps",
      "Fitted black mini skirt",
      "Black lace-top fishnet stockings",
      "Gold shard earrings and gold bracelets",
      "Carved wooden garden door with pink roses",
      "Two-piece regeneration, gate 97.6",
      "Railed with flaw: hips fuller than canon 42, deep U not visible in profile",
    ],
    flaw: "hips fuller than canon 42, deep U not visible in profile",
  },
  {
    id: "garden-doors-roses",
    name: "Garden Doors Roses",
    img: lookGardenDoorsRoses,
    alt: "Kaedra in side and back profile at a carved wooden garden door framed by pink and red roses, hand on the door and looking over her shoulder, wearing a black satin slip dress with black lace trim, thin lace straps and a low back, black lace-top stockings, gold shard earrings and a gold bracelet",
    pieces: [
      "Black satin slip dress with black lace trim",
      "Thin lace straps and low back",
      "Black lace hem",
      "Black lace-top stockings",
      "Gold shard earrings and gold bracelet",
      "Carved wooden garden door with pink and red roses",
      "Avatar-first render from the reference photo, gate 98.3",
      "Railed with flaw: hips fuller than canon 42, deep U not clearly visible at side angle",
    ],
    flaw: "hips fuller than canon 42, deep U not clearly visible at side angle",
  },
  {
    id: "black-lace-camisole-denim",
    name: "Black Lace Camisole Denim",
    img: lookBlackLaceCamisoleDenim,
    alt: "Kaedra facing the camera in a white studio holding an iced coffee with a green straw, wearing a sheer black lace camisole with thin straps tucked into blue denim bottoms, gold shard earrings and a gold N pendant",
    pieces: [
      "Sheer black lace camisole",
      "Thin straps",
      "Blue denim bottoms",
      "Iced coffee with green straw",
      "Gold shard earrings and gold N pendant",
      "Avatar-first render from the reference photo, gate 97.9",
      "Railed with flaw: pointed V not rounded deep U",
    ],
    flaw: "pointed V not rounded deep U",
  },
  {
    id: "london-opera-wrap-two-piece",
    name: "London Opera Wrap Two-Piece",
    img: lookLondonOperaWrapTwoPiece,
    alt: "Kaedra standing on a London rooftop terrace at blue hour with legs crossed and one arm extended, wearing a burgundy brocade swim-style two-piece with gold embroidery and trim under a long burgundy brocade opera wrap with gold embroidery, gold shard earrings, a gold N pendant and gold strappy heels",
    pieces: [
      "Burgundy brocade swim-style two-piece",
      "Gold embroidery and trim",
      "Long burgundy brocade opera wrap",
      "Gold shard earrings and gold N pendant",
      "Gold strappy heels",
      "Hourly quattro, opera coat, London blue hour, gate detection_failed, checked by eye",
      "Railed with flaw: hips fuller than canon 42, neckline deep V not rounded deep U",
    ],
    flaw: "hips fuller than canon 42, neckline deep V not rounded deep U",
  },
  {
    id: "lantana-opera-coat-premium",
    name: "Lantana Opera Coat Premium",
    img: lookLantanaOperaCoatPremium,
    alt: "Kaedra standing under a lit Lantana Beach portico at night with both hands in her hair and legs crossed, wearing a purple satin mini dress with a small NouGenAi hem label under a long purple brocade opera coat with green circuitry embroidery and gold trim, purple shard earrings, a gold N pendant and gold strappy heels",
    pieces: [
      "Purple brocade opera coat",
      "Green circuitry embroidery and gold trim",
      "Purple satin mini dress with NouGenAi hem label",
      "Purple shard earrings and gold N pendant",
      "Gold strappy heels",
      "Hourly quattro, opera coat, Lantana Beach night, gate 46.1 review",
      "Railed with flaw: hips fuller than canon 42, neckline pointed U/V not rounded deep U",
    ],
    flaw: "hips fuller than canon 42, neckline pointed U/V not rounded deep U",
  },
  {
    id: "tokyo-giantscarf-two-piece",
    name: "Tokyo Giantscarf Two-Piece",
    img: lookTokyoGiantscarfTwoPiece,
    alt: "Kaedra standing in a Tokyo covered marina in golden rain, hands clasped in front and legs crossed, wearing a burgundy, green and navy color-block swim two-piece with gold trim and a rounded deep U neckline flaunting her cleavage, a long burgundy, green and gold patterned scarf wrap draped over her shoulders, purple shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Burgundy, green and navy color-block two-piece",
      "Gold trim and rounded deep U neckline",
      "Long patterned scarf wrap",
      "Purple shard earrings and gold N pendant",
      "Gold bracelets",
      "Hourly quattro, giant scarf, Tokyo covered marina golden rain, gate 99.0 accept",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "london-giantscarf-nougenai-premium",
    name: "London Giantscarf NouGenAi Premium",
    img: lookLondonGiantscarfNougenaiPremium,
    alt: "Kaedra standing in a London glass atrium at night in the drizzle, one hand behind her back and legs crossed, wearing a purple satin NouGenAi premium mini dress with gold hardware, a rounded deep U neckline flaunting her cleavage and a small NouGenAi label, a long purple scarf with green circuitry draped from her shoulder to the floor, purple shard earrings, a gold N pendant, a purple and gold bracelet and purple and gold heels",
    pieces: [
      "Purple satin NouGenAi premium mini dress",
      "Rounded deep U neckline and gold hardware",
      "Long purple scarf with green circuitry",
      "Small NouGenAi label",
      "Purple shard earrings and gold N pendant",
      "Purple and gold bracelet and heels",
      "Hourly quattro, giant scarf, London glass atrium night drizzle, gate 99.2 accept, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "washington-giantscarf-mimic",
    name: "Washington Giantscarf Mimic",
    img: lookWashingtonGiantscarfMimic,
    alt: "Kaedra standing on a Washington DC marina dock at night, one hand raised by her head and the other on her hip, legs crossed and smiling warmly, wearing a giant cream cable-knit scarf wrapped around her neck and hanging to her knees over a camel sleeveless mini dress with burgundy and gold trim and a rounded deep U neckline flaunting her cleavage, purple shard earrings, gold bracelets and gold pointed heels",
    pieces: [
      "Giant cream cable-knit scarf",
      "Camel sleeveless mini dress",
      "Burgundy and gold trim, rounded deep U neckline",
      "Purple shard earrings and gold bracelets",
      "Gold pointed heels",
      "Hourly quattro, giant scarf, Washington DC marina night, gate 79.5 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "lantana-operagloves-lingerie",
    name: "Lantana Operagloves Lingerie",
    img: lookLantanaOperaglovesLingerie,
    alt: "Kaedra standing under a lit Lantana portico at night, one gloved hand on her hip and legs crossed, wearing a purple lace and satin lingerie set with green circuitry embroidery, gold trim and a sweetheart neckline flaunting her cleavage, purple satin opera gloves with gold embroidery, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple lace and satin lingerie set",
      "Green circuitry embroidery and gold trim",
      "Sweetheart neckline",
      "Purple satin opera gloves with gold embroidery",
      "Purple shard earrings and gold N pendant",
      "Hourly quattro, opera gloves, Lantana night, gate 99.4 accept",
      "Railed with flaw: sweetheart neckline not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "sweetheart neckline not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "london-operagloves-nougenai-premium",
    name: "London Operagloves NouGenAi Premium",
    img: lookLondonOperaglovesNougenaiPremium,
    alt: "Kaedra standing in a rainy London glass atrium at night with green rim light, one gloved hand on her hip and legs crossed, wearing a purple satin NouGenAi premium mini dress with green circuitry embroidery, gold piping, a rounded deep U neckline flaunting her cleavage and a small NouGenAi hem label, purple leather opera gloves with green circuitry and gold hardware, purple shard earrings, a gold N pendant and purple pointed heels",
    pieces: [
      "Purple satin NouGenAi premium mini dress",
      "Green circuitry embroidery and gold piping",
      "Rounded deep U neckline",
      "Purple leather opera gloves with gold hardware",
      "Purple shard earrings and gold N pendant",
      "Small NouGenAi hem label",
      "Purple pointed heels",
      "Hourly quattro, opera gloves, London night, gate 65.0 review, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "tokyo-operagloves-mimic",
    name: "Tokyo Operagloves Mimic",
    img: lookTokyoOperaglovesMimic,
    alt: "Kaedra standing on a rainy Tokyo terrace in daylight, one gloved hand on her hip and legs wide, smiling warmly, wearing a burgundy leather mini dress with olive side panels, gold piping and a rounded deep U neckline flaunting her cleavage, burgundy leather opera gloves, gold triangle earrings, a gold N pendant and black pointed heels",
    pieces: [
      "Burgundy leather mini dress with olive side panels",
      "Gold piping and rounded deep U neckline",
      "Burgundy leather opera gloves",
      "Gold triangle earrings and gold N pendant",
      "Black pointed heels with gold trim",
      "Hourly quattro, opera gloves, Tokyo day, gate 95.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-goldchain-lingerie-confident",
    name: "Studio Goldchain Lingerie Confident",
    img: lookStudioGoldchainLingerieConfident,
    alt: "Kaedra standing barefoot in a light grey studio with green rim light, one arm bent overhead and legs crossed, wearing a purple satin and lace lingerie set with green circuitry embroidery, gold hardware and a plunge sweetheart neckline flaunting her cleavage, a chunky gold bead necklace with a gold N pendant, purple shard earrings and a gold bead bracelet",
    pieces: [
      "Purple satin and lace lingerie set",
      "Green circuitry embroidery and gold hardware",
      "Plunge sweetheart neckline",
      "Chunky gold bead necklace with gold N pendant",
      "Purple shard earrings and gold bead bracelet",
      "Hourly quattro, chunky gold necklaces fall/winter 2026/27, gate 87.1 accept",
      "Railed with flaw: plunge sweetheart not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "plunge sweetheart not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "studio-goldchain-two-piece-confident",
    name: "Studio Goldchain Two-Piece Confident",
    img: lookStudioGoldchainTwoPieceConfident,
    alt: "Kaedra standing barefoot in a dark green studio with green rim light, one arm raised and the other across her waist, wearing a tan gold swim two-piece with gold piping, a rounded deep U scoop top flaunting her cleavage and a high-cut bottom, a chunky large gold bead necklace and purple shard earrings",
    pieces: [
      "Tan gold swim two-piece with gold piping",
      "Rounded deep U scoop top",
      "High-cut swim bottom",
      "Chunky large gold bead necklace",
      "Purple shard earrings",
      "Hourly quattro, chunky gold necklaces fall/winter 2026/27, gate 97.2 accept",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "studio-goldchain-nougenai-premium-confident",
    name: "Studio Goldchain NouGenAi Premium Confident",
    img: lookStudioGoldchainNougenaiPremiumConfident,
    alt: "Kaedra standing in a dark studio with green rim light, both arms raised overhead and legs crossed, smiling warmly, wearing a purple satin NouGenAi premium mini dress with a black panel with green circuitry, gold piping and a pointed deep V neckline flaunting her cleavage, a chunky gold bead necklace, purple shard earrings, gold bracelets, a small NouGenAi waist label and gold ankle-strap heels",
    pieces: [
      "Purple satin NouGenAi premium mini dress",
      "Black panel with green circuitry and gold piping",
      "Pointed deep V neckline",
      "Chunky gold bead necklace",
      "Purple shard earrings and gold bracelets",
      "Small NouGenAi waist label",
      "Gold ankle-strap heels",
      "Hourly quattro, chunky gold necklaces fall/winter 2026/27, gate 78.5 accept",
      "Railed with flaw: pointed deep V not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "pointed deep V not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "studio-goldchain-mimic-confident",
    name: "Studio Goldchain Mimic Confident",
    img: lookStudioGoldchainMimicConfident,
    alt: "Kaedra standing in a dark studio with both arms raised overhead and legs crossed, smiling warmly, wearing a black knit mini dress with gold trim and a rounded deep U neckline flaunting her cleavage, a chunky large gold bead necklace, gold hoop earrings and gold ankle-strap heels",
    pieces: [
      "Black knit mini dress with gold trim",
      "Rounded deep U neckline",
      "Chunky large gold bead necklace",
      "Gold hoop earrings",
      "Gold ankle-strap heels",
      "Hourly quattro, chunky gold necklaces fall/winter 2026/27, gate 88.0 accept",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "bow-balloon-lingerie",
    name: "Bow Balloon Lingerie",
    img: lookBowBalloonLingerie,
    alt: "Kaedra standing barefoot in a light grey studio with green rim light, hands behind her back and legs crossed, soft smile, wearing a deep purple lace and satin lingerie set with purple shard print, green circuitry lines, lace edges, gold trim and hardware and small purple bows at the straps, center front and waist, gold hoop earrings and a gold N pendant",
    pieces: [
      "Deep purple lace and satin lingerie set",
      "Purple shard print with green circuitry lines",
      "Lace edges, gold trim and gold hardware",
      "Small purple bows at the straps, center front and waist",
      "Gold hoop earrings and gold N pendant",
      "Hourly quattro, bows and balloon hem, gate 99.5 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "bow-balloon-two-piece",
    name: "Bow Balloon Two-Piece",
    img: lookBowBalloonTwoPiece,
    alt: "Kaedra standing barefoot in a pale blue-green studio with green rim light, one hand on her hip, smiling warmly, wearing a burgundy satin swim-style two-piece set with gold trim, small burgundy bows at the straps and hips, a rounded deep U neckline flaunting her cleavage and a high-cut leg with green trim, gold hoop earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Burgundy satin swim-style two-piece set",
      "Gold trim and green leg trim",
      "Small burgundy bows at the straps and hips",
      "Rounded deep U neckline and high-cut leg",
      "Gold hoop earrings, gold bracelets and gold N pendant",
      "Hourly quattro, bows and balloon hem, gate 99.1 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "bow-balloon-nougenai-premium",
    name: "Bow Balloon NouGenAi Premium",
    img: lookBowBalloonNougenaiPremium,
    alt: "Kaedra standing in a dark studio with green rim light, hands behind her back and feet planted wide, smiling warmly, wearing a purple satin NouGenAi premium mini dress with thin gold chain straps, gold piping, a rounded deep U neckline flaunting her cleavage, a large purple satin bow with green circuitry print at the hip, a black circuitry panel with gold hardware at the diagonal hem and a NouGenAi waist label, black and gold ankle-strap pumps, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin NouGenAi premium mini dress",
      "Thin gold chain straps and gold piping",
      "Rounded deep U neckline",
      "Large circuitry bow at the hip",
      "Black circuitry panel with gold hardware at the hem",
      "NouGenAi waist label",
      "Black and gold ankle-strap pumps",
      "Purple shard earrings and gold N pendant",
      "Hourly quattro, bows and balloon hem, gate 91.7 accept",
      "Railed with flaw: hips fuller than canon 42, balloon hem flattened",
    ],
    flaw: "hips fuller than canon 42, balloon hem flattened",
  },
  {
    id: "bow-balloon-mimic",
    name: "Bow Balloon Mimic",
    img: lookBowBalloonMimic,
    alt: "Kaedra standing in a light studio with her hands behind her back and legs crossed, smiling warmly, wearing a burgundy satin balloon mini dress with thin straps, gold piping, a rounded deep U neckline flaunting her cleavage, a large gold-edged satin bow at the hip and a puffed balloon hem, burgundy and gold pointed pumps, gold hoop earrings and a gold N pendant",
    pieces: [
      "Burgundy satin balloon mini dress",
      "Thin straps and gold piping",
      "Rounded deep U neckline",
      "Large gold-edged satin bow at the hip",
      "Puffed balloon hem",
      "Burgundy and gold pointed pumps",
      "Gold hoop earrings and gold N pendant",
      "Hourly quattro, bows and balloon hem, gate 76.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-tweed-two-piece-confident",
    name: "Studio Tweed Two-Piece Confident",
    img: lookStudioTweedTwoPieceConfident,
    alt: "Kaedra standing in a dark studio with a green neon arch and green rim light, hands behind her back, wearing a tan and light blue tweed swim-style two-piece set with gold chain trim, a rounded deep U neckline flaunting her cleavage and a high-cut leg, a matching short-sleeve cropped tweed jacket with gold buttons and gold trim worn open, shard earrings and a gold N pendant",
    pieces: [
      "Tan and light blue tweed swim-style two-piece set",
      "Rounded deep U neckline and high-cut leg",
      "Gold chain trim",
      "Matching short-sleeve cropped tweed jacket worn open",
      "Gold buttons and gold trim on the jacket",
      "Shard earrings and gold N pendant",
      "Hourly quattro, tweed takes the lead, gate 99.3 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-tweed-nougenai-premium-authority",
    name: "Studio Tweed NouGenAi Premium Authority",
    img: lookStudioTweedNougenaiPremiumAuthority,
    alt: "Kaedra standing in a dark studio with green rim light, one arm raised overhead and the other hand on her hip, wearing a purple tweed NouGenAi premium cropped jacket with green circuitry embroidery, gold buttons and gold trim open over a black satin top with a rounded deep U neckline flaunting her cleavage, a matching purple tweed mini skirt with a NouGenAi waist label, gold pointed pumps, purple shard earrings, a gold bracelet and a gold N pendant",
    pieces: [
      "Purple tweed NouGenAi premium cropped jacket",
      "Green circuitry embroidery, gold buttons and gold trim",
      "Black satin top with rounded deep U neckline",
      "Matching purple tweed mini skirt with NouGenAi waist label",
      "Gold pointed pumps",
      "Purple shard earrings, gold bracelet and gold N pendant",
      "Hourly quattro, tweed takes the lead, gate 67.8 review",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-tweed-mimic-authority",
    name: "Studio Tweed Mimic Authority",
    img: lookStudioTweedMimicAuthority,
    alt: "Kaedra standing in a dark studio with one arm raised overhead and the other hand on her hip, legs crossed, wearing a cream and black checked tweed cropped jacket with frayed edges and gold buttons open over a black top with a rounded deep U neckline flaunting her cleavage, a matching tweed mini skirt with a frayed hem and gold chain waist detail, gold ankle-strap heels, shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Cream and black checked tweed cropped jacket",
      "Frayed edges and gold buttons",
      "Black top with rounded deep U neckline",
      "Matching tweed mini skirt with frayed hem",
      "Gold chain waist detail and gold ankle-strap heels",
      "Shard earrings, gold bracelets and gold N pendant",
      "Hourly quattro, tweed takes the lead, gate 70.4 accept",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "penthouse-feather-lingerie-sultry",
    name: "Penthouse Feather Lingerie Sultry",
    img: lookPenthouseFeatherLingerieSultry,
    alt: "Kaedra standing barefoot in a marble penthouse at dusk with floor to ceiling windows, city lights and green accent lighting behind her, one arm raised overhead and the other hand on her hip with legs crossed, wearing a purple lace feather-trim lingerie set with gold hardware, purple shard earrings, a gold bracelet and a gold N pendant, sultry gaze at the camera",
    pieces: [
      "Purple lace feather-trim lingerie set",
      "Feather trim across the cups and hem",
      "Gold hardware on the straps and waistband",
      "Purple shard earrings, gold bracelet and gold N pendant",
      "Hourly quattro test, missing fourth lingerie slot, gate 40.8 reject",
      "Railed with flaw: hips fuller than canon 42, gate 40.8 reject",
    ],
    flaw: "hips fuller than canon 42, gate 40.8 reject",
  },
  {
    id: "studio-feather-swim-warm",
    name: "Studio Feather Swim Warm",
    img: lookStudioFeatherSwimWarm,
    alt: "Kaedra standing in a dark studio with green rim light, waving with a warm smile, wearing an emerald green feather-trim swim-style two-piece set with gold trim, thin straps, a rounded deep U neckline flaunting her cleavage, purple feather trim under the top and at the hips and a high-cut leg, purple shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Emerald green feather-trim swim-style two-piece set",
      "Rounded deep U neckline",
      "Purple feather trim under the top and at the hips",
      "Gold trim, thin straps and high-cut leg",
      "Purple shard earrings, gold bracelets and gold N pendant",
      "Hourly quattro test, gate 98.9",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-feather-nougen-premium-regal",
    name: "Studio Feather NouGen Premium Regal",
    img: lookStudioFeatherNougenPremiumRegal,
    alt: "Kaedra standing in a dark studio with green rim light, one hand on her hip, wearing a purple satin NouGenAi premium feather-trim mini dress with a black center panel with green circuitry, gold trim and clasps, a rounded deep U neckline flaunting her cleavage, purple feather trim at the hem, a small NouGenAi label, purple shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Purple satin NouGenAi premium feather-trim mini dress",
      "Black center panel with green circuitry",
      "Rounded deep U neckline",
      "Gold trim and clasps, small NouGenAi label",
      "Purple feather trim at the hem",
      "Purple shard earrings, gold bracelets and gold N pendant",
      "Hourly quattro test, gate 99.0, shelf pass",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "studio-feather-mimic-authority",
    name: "Studio Feather Mimic Authority",
    img: lookStudioFeatherMimicAuthority,
    alt: "Kaedra standing in a light studio with one arm raised overhead and the other hand on her hip, wearing a navy satin feather-trim mini dress with a green side panel, gold piping and a rounded deep U neckline flaunting her cleavage, feather trim at the neckline and hem, purple shard earrings, gold bracelets and a gold N pendant",
    pieces: [
      "Navy satin feather-trim mini dress",
      "Green side panel with gold piping",
      "Rounded deep U neckline",
      "Feather trim at neckline and hem",
      "Purple shard earrings, gold bracelets and gold N pendant",
      "Hourly quattro test, gate 98.0",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "chainmail-two-piece",
    name: "Chainmail Two-Piece 21:00",
    img: lookChainmailTwoPiece,
    alt: "Kaedra standing in a dark studio with green rim light, one arm crossed at her waist and the other hand raised, wearing a gold liquid metal chainmail swim-style two-piece set with turquoise and purple trim, thin chain straps, a triangle neckline and a high-cut leg, gold strappy heeled sandals, gold hoop earrings and a gold N pendant",
    pieces: [
      "Gold liquid metal chainmail swim-style two-piece set",
      "Turquoise and purple trim",
      "Triangle neckline",
      "Thin chain straps and high-cut leg",
      "Gold strappy heeled sandals",
      "Gold hoop earrings and gold N pendant",
      "Railed with flaw: triangle neckline not rounded deep U, hips much fuller than canon 42",
    ],
    flaw: "triangle neckline not rounded deep U, hips much fuller than canon 42",
  },
  {
    id: "chainmail-nougenai-premium",
    name: "Chainmail NouGenAi Premium 21:00",
    img: lookChainmailNougenaiPremium,
    alt: "Kaedra standing in a grey studio with green rim light, one hand on her hip and the other arm raised, wearing a purple liquid metal chainmail NouGenAi premium mini dress with a black satin green circuitry panel and a rounded deep U neckline flaunting her cleavage, gold hardware, a small NouGenAi waist label, gold ankle-strap pumps, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple liquid metal chainmail mini dress",
      "Black satin panel with green circuitry",
      "Rounded deep U neckline",
      "Gold hardware and small NouGenAi waist label",
      "Gold ankle-strap pumps",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips fuller than canon 42, review gate 63.9",
    ],
    flaw: "hips fuller than canon 42, review gate 63.9",
  },
  {
    id: "chainmail-mimic",
    name: "Chainmail Mimic 21:00",
    img: lookChainmailMimic,
    alt: "Kaedra standing in a grey studio with one hand on her hip and the other raised in a wave, wearing a silver liquid metal chainmail mini dress over black with gold chain trim and a rounded deep U neckline flaunting her cleavage, gold pointed pumps, gold hoop earrings and a gold N pendant",
    pieces: [
      "Silver liquid metal chainmail mini dress over black",
      "Gold chain trim",
      "Rounded deep U neckline",
      "Gold pointed pumps",
      "Gold hoop earrings and gold N pendant",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "rosette-two-piece",
    name: "Rosette Two-Piece 20:00",
    img: lookRosetteTwoPiece,
    alt: "Kaedra standing against a green studio backdrop with a warm smile, wearing a red satin swim-style two-piece set with gold trim, thin straps, a rounded deep U neckline flaunting her cleavage, red rose rosettes at the shoulder and hip and a high-cut leg, gold strappy heeled sandals, purple shard earrings and a gold N pendant",
    pieces: [
      "Red satin swim-style two-piece set",
      "Rounded deep U neckline",
      "Red rose rosettes",
      "Thin straps and high-cut leg",
      "Gold trim",
      "Gold strappy heeled sandals",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips much fuller than canon 42, green backdrop loud",
    ],
    flaw: "hips much fuller than canon 42, green backdrop loud",
  },
  {
    id: "rosette-nougenai-premium",
    name: "Rosette NouGenAi Premium 20:00",
    img: lookRosetteNougenaiPremium,
    alt: "Kaedra standing in a dark studio with green rim light and a warm smile, wearing a purple satin NouGenAi premium balloon mini dress with purple satin rose rosettes, a black satin sweetheart inner panel with green circuitry flaunting her cleavage, gold hardware and a small NouGenAi waist label, gold strappy heeled sandals, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin balloon mini dress",
      "Purple satin rose rosettes",
      "Black satin panel with green circuitry",
      "Sweetheart inner panel",
      "Gold hardware and small NouGenAi waist label",
      "Gold strappy heeled sandals",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: sweetheart inner panel, hips fuller than canon 42, odd gold clasps",
    ],
    flaw: "sweetheart inner panel, hips fuller than canon 42, odd gold clasps",
  },
  {
    id: "rosette-mimic",
    name: "Rosette Mimic 20:00",
    img: lookRosetteMimic,
    alt: "Kaedra standing with one hand on her hip on a red carpet with a warm smile, wearing a black balloon mini dress with red sculptural rose rosettes, gold leaf embroidery, gold buttons down the front and a sweetheart neckline flaunting her cleavage, thin gold straps, gold pointed heels, gold hoop earrings and a gold N pendant",
    pieces: [
      "Black balloon mini dress",
      "Red sculptural rose rosettes",
      "Gold leaf embroidery",
      "Gold buttons",
      "Sweetheart neckline",
      "Gold pointed heels",
      "Gold hoop earrings and gold N pendant",
      "Railed with flaw: sweetheart neckline not pure rounded deep U, hips fuller than canon 42",
    ],
    flaw: "sweetheart neckline not pure rounded deep U, hips fuller than canon 42",
  },
  {
    id: "studio-argyle-two-piece-confident",
    name: "Studio Argyle Two-Piece Confident",
    img: lookStudioArgyleTwoPieceConfident,
    alt: "Kaedra standing with one hand on her hip in a beige studio with a confident smile, wearing a cream, burgundy and brown argyle swim-style two-piece set with gold trim and a rounded deep U band flaunting her cleavage, gold strappy heeled sandals, purple shard earrings and a gold N pendant",
    pieces: [
      "Cream, burgundy and brown argyle swim-style two-piece set",
      "Gold trim",
      "Rounded deep U band",
      "Gold strappy heeled sandals",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "studio-argyle-nougenai-premium-confident",
    name: "Studio Argyle NouGenAi Premium Confident",
    img: lookStudioArgyleNougenaiPremiumConfident,
    alt: "Kaedra standing with one hand on her hip in a dark studio with green rim light and a confident smile, wearing a purple and black argyle NouGenAi premium knit co-ord with a squared deep U frame flaunting her cleavage, a black center panel with green circuitry embroidery, a matching mini skirt with a NouGenAi waistband, black leather opera gloves, black pointed heels with gold hardware, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple and black argyle knit cropped top",
      "Squared deep U frame",
      "Black center panel with green circuitry embroidery",
      "Matching argyle knit mini skirt",
      "NouGenAi waistband and gold hardware",
      "Black leather opera gloves",
      "Black pointed heels with gold hardware",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: squared deep U frame, hips fuller than canon 42",
    ],
    flaw: "squared deep U frame, hips fuller than canon 42",
  },
  {
    id: "studio-argyle-mimic-confident",
    name: "Studio Argyle Mimic Confident",
    img: lookStudioArgyleMimicConfident,
    alt: "Kaedra standing with one hand on her hip in a beige studio with a confident smile, wearing a brown, burgundy and cream argyle knit co-ord with a deep U neckline flaunting her cleavage and a matching mini skirt, burgundy velvet opera gloves, burgundy pointed heels, purple shard earrings and a gold bracelet",
    pieces: [
      "Brown, burgundy and cream argyle knit top",
      "Deep U neckline",
      "Matching argyle knit mini skirt",
      "Burgundy velvet opera gloves",
      "Burgundy pointed heels",
      "Purple shard earrings and gold bracelet",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "carpet-cape-two-piece-regal",
    name: "Carpet Cape Two-Piece Regal",
    img: lookCarpetCapeTwoPieceRegal,
    alt: "Kaedra standing with one hand on her hip on a red carpet with a regal smile, wearing an ivory swim-style two-piece set with gold trim and a rounded deep U band flaunting her cleavage, a gold satin cape train over her shoulders, gold strappy heeled sandals, gold bracelets, purple shard earrings and a gold N pendant",
    pieces: [
      "Ivory swim-style two-piece set",
      "Gold trim",
      "Rounded deep U band",
      "Gold satin cape train",
      "Gold strappy heeled sandals and bracelets",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "carpet-cape-nougenai-premium-regal",
    name: "Carpet Cape NouGenAi Premium Regal",
    img: lookCarpetCapeNougenaiPremiumRegal,
    alt: "Kaedra standing with one hand on her hip on a red carpet at night with green rim light and a regal smile, wearing a purple satin NouGenAi premium cape mini dress with a floor-length cape train, black center panel with green circuitry embroidery, gold trim and hardware, a deep U neckline flaunting her cleavage and a NouGenAi waist belt, black strappy heeled sandals, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin cape mini dress",
      "Floor-length cape train",
      "Green circuitry embroidery",
      "Gold trim and hardware",
      "NouGenAi waist belt",
      "Black strappy heeled sandals",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips fuller than canon 42, odd gold buckles",
    ],
    flaw: "hips fuller than canon 42, odd gold buckles",
  },
  {
    id: "carpet-cape-mimic-regal",
    name: "Carpet Cape Mimic Regal",
    img: lookCarpetCapeMimicRegal,
    alt: "Kaedra standing with one hand on her hip on a red carpet with a regal smile, wearing an ivory satin cape mini dress with a floor-length cape train, thin straps, gold trim and a wide scoop neckline flaunting her cleavage, gold pointed heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Ivory satin cape mini dress",
      "Floor-length cape train",
      "Gold trim",
      "Wide scoop neckline",
      "Gold pointed heels",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: wide scoop not pure deep U, hips fuller than canon 42",
    ],
    flaw: "wide scoop not pure deep U, hips fuller than canon 42",
  },
  {
    id: "studio-artdeco-two-piece-authority",
    name: "Studio Art Deco Two-Piece Authority",
    img: lookStudioArtdecoTwoPieceAuthority,
    alt: "Kaedra standing with one hand on her hip in a light grey studio, wearing a black swim-style two-piece set with gold Art Deco sunburst embroidery and a pointed center neckline flaunting her cleavage, gold strappy heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black swim-style two-piece set",
      "Gold Art Deco sunburst embroidery",
      "Pointed center neckline",
      "Gold strappy heeled sandals",
      "Gold hoop earrings, gold N pendant and gold bracelet",
      "Railed with flaw: pointed center neckline, hips much fuller than canon 42",
    ],
    flaw: "pointed center neckline, hips much fuller than canon 42",
  },
  {
    id: "studio-artdeco-nougenai-premium-authority",
    name: "Studio Art Deco NouGenAi Premium Authority",
    img: lookStudioArtdecoNougenaiPremiumAuthority,
    alt: "Kaedra standing with one hand on her hip in a dark studio with green rim light, wearing a purple satin NouGenAi premium Art Deco mini dress with green circuitry sunburst embroidery, gold trim, a black sweetheart inner panel flaunting her cleavage and a NouGenAi waist label, gold strappy heeled sandals, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple satin Art Deco mini dress",
      "Green circuitry sunburst embroidery",
      "Gold trim and NouGenAi waist label",
      "Black sweetheart inner panel",
      "Gold strappy heeled sandals",
      "Purple shard earrings, gold N pendant and gold bracelet",
      "Railed with flaw: sweetheart inner panel, hips fuller than canon 42",
    ],
    flaw: "sweetheart inner panel, hips fuller than canon 42",
  },
  {
    id: "studio-artdeco-mimic-authority",
    name: "Studio Art Deco Mimic Authority",
    img: lookStudioArtdecoMimicAuthority,
    alt: "Kaedra standing with one hand on her hip in a grey studio, wearing a black Art Deco mini dress with gold sunburst and chevron beading, thin straps and a sweetheart scoop neckline flaunting her cleavage, gold strappy heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black Art Deco mini dress",
      "Gold sunburst and chevron beading",
      "Sweetheart scoop neckline",
      "Gold strappy heeled sandals",
      "Gold hoop earrings, gold N pendant and gold bracelet",
      "Railed with flaw: sweetheart scoop not pure deep U, hips fuller than canon 42",
    ],
    flaw: "sweetheart scoop not pure deep U, hips fuller than canon 42",
  },
  {
    id: "couture-corsetry-two-piece-regal",
    name: "Couture Corsetry Two-Piece Regal",
    img: lookCoutureCorsetryTwoPieceRegal,
    alt: "Kaedra standing with one hand on her hip and a regal smile in a gilded palace hall, wearing a black swim-style two-piece set with gold baroque embroidery, a rounded deep U band flaunting her cleavage and gold chain side straps, gold strappy heeled sandals, purple shard earrings and a gold N pendant",
    pieces: [
      "Black swim-style two-piece set",
      "Gold baroque embroidery",
      "Rounded deep U band",
      "Gold chain side straps",
      "Gold strappy heeled sandals",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips much fuller than canon 42",
    ],
    flaw: "hips much fuller than canon 42",
  },
  {
    id: "couture-corsetry-nougenai-premium-regal",
    name: "Couture Corsetry NouGenAi Premium Regal",
    img: lookCoutureCorsetryNougenaiPremiumRegal,
    alt: "Kaedra standing with one hand on her hip and a regal smile in a dark studio with green rim light, wearing a purple NouGenAi premium corset with gold baroque embroidery, green circuitry embroidery and a deep U neckline flaunting her cleavage, purple tailored trousers with a gold chain belt and small NouGenAi label, black pointed heels with gold trim, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple NouGenAi premium corset",
      "Gold baroque embroidery",
      "Green circuitry embroidery",
      "Deep U neckline",
      "Purple tailored trousers",
      "Gold chain belt and small NouGenAi label",
      "Black pointed heels with gold trim",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: hips fuller than canon 42",
    ],
    flaw: "hips fuller than canon 42",
  },
  {
    id: "couture-corsetry-mimic-regal",
    name: "Couture Corsetry Mimic Regal",
    img: lookCoutureCorsetryMimicRegal,
    alt: "Kaedra standing with one hand on her hip and a regal smile in a gilded palace hall, wearing a black corset top with gold baroque embroidery and a sweetheart neckline flaunting her cleavage, black tailored trousers with a gold chain belt, black pointed heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Black corset top with gold baroque embroidery",
      "Sweetheart neckline",
      "Black tailored trousers",
      "Gold chain belt",
      "Black pointed heels",
      "Purple shard earrings and gold N pendant",
      "Railed with flaw: sweetheart neckline, not pure rounded deep U, hips fuller than canon 42",
    ],
    flaw: "sweetheart neckline, not pure rounded deep U, hips fuller than canon 42",
  },
  {
    id: "desk-scarlet-sultry",
    name: "Desk Scarlet Sultry",
    img: lookDeskScarletSultry,
    alt: "Kaedra seated at the Nou Gen News desk with a sultry smile, wearing a scarlet satin blazer dress with wide gold lapels, green circuitry embroidery and a deep V neckline flaunting her cleavage, gold shard earrings and a gold N pendant, with Nou Gen News on the screen behind her",
    pieces: [
      "Scarlet satin blazer dress",
      "Wide gold lapels",
      "Green circuitry embroidery",
      "Deep V neckline",
      "Gold shard earrings",
      "Gold N pendant",
      "Railed with flaw: deep V, not deep U",
    ],
    flaw: "deep V, not deep U",
  },
  {
    id: "desk-velvet-regal",
    name: "Desk Velvet Regal",
    img: lookDeskVelvetRegal,
    alt: "Kaedra at the Nou Gen News desk with a regal smile, wearing a purple velvet blazer with gold trim and green circuitry embroidery open over a black lace deep U top flaunting her cleavage, gold shard earrings and a gold N pendant, with Nou Gen News on the screen behind her",
    pieces: [
      "Purple velvet blazer with gold trim",
      "Green circuitry embroidery",
      "Black lace deep U top",
      "Gold shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "desk-scarlet-confident",
    name: "Desk Scarlet Confident",
    img: lookDeskScarletConfident,
    alt: "Kaedra at the Nou Gen News desk with a confident smile, wearing a scarlet cropped blazer open over a black satin deep U top flaunting her cleavage, gold shard earrings, layered gold chains and a gold N pendant, with Nou Gen News on the screen behind her",
    pieces: [
      "Scarlet cropped blazer",
      "Black satin deep U top",
      "Gold shard earrings",
      "Layered gold chains and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "desk-emerald-warm",
    name: "Desk Emerald Warm",
    img: lookDeskEmeraldWarm,
    alt: "Kaedra at the Nou Gen News desk with a warm smile, wearing an emerald satin sleeveless dress with a deep U neckline flaunting her cleavage and gold chain hardware at the waist, purple shard earrings and a gold N pendant, with Nou Gen News on the desk and screen behind her",
    pieces: [
      "Emerald satin sleeveless dress",
      "Deep U neckline",
      "Gold chain hardware at the waist",
      "Purple shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "desk-purple-authority",
    name: "Desk Purple Authority",
    img: lookDeskPurpleAuthority,
    alt: "Kaedra at the Nou Gen News desk with an authority smile, wearing a purple tailored blazer with gold trim open over a black deep U top with green circuitry flaunting her cleavage, purple shard earrings and a gold N pendant, with Nou Gen News on the screen behind her",
    pieces: [
      "Purple tailored blazer with gold trim",
      "Black deep U top with green circuitry",
      "Purple shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "carpet-polka-two-piece-confident",
    name: "Carpet Polka Two-Piece Confident",
    img: lookCarpetPolkaTwoPieceConfident,
    alt: "Kaedra on the red carpet with one hand on her hip and a confident smile, wearing a black and white large polka dot swim-style two-piece set with gold trim, thin straps, a rounded deep U band flaunting her cleavage and a high-cut leg, gold strappy heeled sandals, gold hoop earrings and a gold bracelet",
    pieces: [
      "Black and white large polka dot swim-style two-piece set",
      "Rounded deep U band",
      "Thin straps and gold trim",
      "High-cut leg",
      "Gold strappy heeled sandals",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "carpet-polka-nougenai-premium-confident",
    name: "Carpet Polka NouGenAi Premium Confident",
    img: lookCarpetPolkaNougenaiPremiumConfident,
    alt: "Kaedra on the red carpet under green rim light with one hand on her hip and a confident smile, wearing a purple satin mini dress with lighter purple shard dot shapes, a black deep U panel with green circuitry, gold hardware and a small NouGenAi label at the waist, black pointed heels with gold trim, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin shard dot mini dress",
      "Black deep U panel with green circuitry",
      "Gold hardware",
      "Small NouGenAi label",
      "Black pointed heels with gold trim",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-polka-mimic-confident",
    name: "Carpet Polka Mimic Confident",
    img: lookCarpetPolkaMimicConfident,
    alt: "Kaedra on the red carpet with one hand on her hip and a confident smile, wearing a black satin mini dress with large white polka dots, thin straps and a sweetheart scoop neckline flaunting her cleavage, black pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black satin large white polka dot mini dress",
      "Thin straps",
      "Sweetheart scoop neckline",
      "Black pointed heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "scarlet-two-piece-authority",
    name: "Scarlet Two-Piece Authority",
    img: lookScarletTwoPieceAuthority,
    alt: "Kaedra striding down the runway with an authority smile, wearing a scarlet red satin swim-style two-piece set with gold trim, thin gold straps, a deep neckline flaunting her cleavage and a high-cut leg, gold strappy heeled sandals, gold hoop earrings and a gold N pendant",
    pieces: [
      "Scarlet red satin swim-style two-piece set",
      "Gold trim and thin gold straps",
      "Deep neckline",
      "High-cut leg",
      "Gold strappy heeled sandals",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "scarlet-nougenai-premium-authority",
    name: "Scarlet NouGenAi Premium Authority",
    img: lookScarletNougenaiPremiumAuthority,
    alt: "Kaedra striding down the runway under green rim light with an authority smile, wearing a purple NouGenAi premium blazer with gold piping over a black satin top with green circuitry trim and a deep neckline flaunting her cleavage, a purple mini skirt with a NouGenAi waistband and gold hardware, purple pointed heels with gold trim, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple NouGenAi premium blazer with gold piping",
      "Black satin top with green circuitry trim",
      "Deep neckline",
      "Purple mini skirt",
      "NouGenAi waistband with gold hardware",
      "Purple pointed heels with gold trim",
      "Purple shard earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "scarlet-mimic-authority",
    name: "Scarlet Mimic Authority",
    img: lookScarletMimicAuthority,
    alt: "Kaedra striding down the runway with an authority smile, wearing a scarlet red cropped blazer over a scarlet satin camisole with a deep neckline flaunting her cleavage, a scarlet mini skirt with a red belt and gold buckle, scarlet pointed heels, gold hoop earrings and a gold N pendant",
    pieces: [
      "Scarlet red cropped blazer",
      "Scarlet satin camisole",
      "Deep neckline",
      "Scarlet mini skirt",
      "Red belt with gold buckle",
      "Scarlet pointed heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "sequin-swim-authority",
    name: "Sequin Swim Authority",
    img: lookSequinSwimAuthority,
    alt: "Kaedra in a beige studio with one hand on her hip and a warm smile, wearing a silver sequin swim-style two-piece set with thin gold chain straps, gold trim, a deep neckline flaunting her cleavage and a high-cut leg, silver pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Silver sequin swim-style two-piece set",
      "Thin gold chain straps and gold trim",
      "Deep neckline",
      "High-cut leg",
      "Silver pointed heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "sequin-nougenai-premium-authority",
    name: "Sequin NouGenAi Premium Authority",
    img: lookSequinNougenaiPremiumAuthority,
    alt: "Kaedra on the red carpet under green rim light with one hand on her hip and a warm smile, wearing a purple sequin NouGenAi premium bodycon mini dress with black satin green circuitry side panels, gold trim, thin gold straps, a deep neckline flaunting her cleavage, a NouGenAi waistband and a high left slit, gold pointed heels, purple shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Purple sequin NouGenAi premium bodycon mini dress",
      "Black satin green circuitry side panels",
      "Gold trim and thin gold straps",
      "Deep neckline and high left slit",
      "NouGenAi waistband",
      "Gold pointed heels",
      "Purple shard earrings and gold N pendant",
      "Gold bracelets",
    ],
  },
  {
    id: "sequin-mimic-authority",
    name: "Sequin Mimic Authority",
    img: lookSequinMimicAuthority,
    alt: "Kaedra on the red carpet with one hand on her hip and a warm smile, wearing a silver sequin bodycon mini dress with thin straps, a deep neckline flaunting her cleavage and a high left slit, silver pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Silver sequin bodycon mini dress",
      "Thin straps and deep neckline",
      "High left slit",
      "Silver pointed heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-fringe-swim-sultry",
    name: "Runway Fringe Swim Sultry",
    img: lookRunwayFringeSwimSultry,
    alt: "Kaedra striding in a light studio with a sultry smile, wearing a black and tan swim-style two-piece set with gold trim and gold tassel fringe and a deep neckline flaunting her cleavage, black and gold heeled sandals, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black and tan swim-style two-piece set",
      "Gold trim and gold tassel fringe",
      "Deep neckline",
      "Black and gold heeled sandals",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-fringe-nougen-premium-sultry",
    name: "Runway Fringe NouGen Premium Sultry",
    img: lookRunwayFringeNougenPremiumSultry,
    alt: "Kaedra striding on a dark runway with green neon light and a sultry smile, wearing a purple suede NouGenAi premium fringe jacket with gold hardware open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple fringe mini skirt with gold tassels, gold pointed heels, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple suede NouGenAi premium fringe jacket with gold hardware",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple fringe mini skirt with gold tassels",
      "Gold pointed heels",
      "Purple shard earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-fringe-mimic-sultry",
    name: "Runway Fringe Mimic Sultry",
    img: lookRunwayFringeMimicSultry,
    alt: "Kaedra striding down a runway with a sultry smile, wearing a tan suede fringe jacket open over a black satin deep neckline top flaunting her cleavage and a matching tan suede fringe skirt with tassels, tan heeled sandals, gold hoop earrings and a gold N pendant",
    pieces: [
      "Tan suede fringe jacket",
      "Black satin deep neckline top",
      "Matching tan suede fringe skirt with tassels",
      "Tan heeled sandals",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "couture-peplum-swim-authority",
    name: "Couture Peplum Swim Authority",
    img: lookCouturePeplumSwimAuthority,
    alt: "Kaedra in a grey studio with one hand on her hip, wearing a black satin swim-style two-piece set with gold trim, peplum ruffles and a deep neckline flaunting her cleavage, black pointed heels, gold geometric earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Black satin swim-style two-piece set",
      "Gold trim and peplum ruffles",
      "Deep neckline",
      "Black pointed heels",
      "Gold geometric earrings and gold N pendant",
      "Gold bracelets",
    ],
  },
  {
    id: "couture-peplum-nougen-premium-authority",
    name: "Couture Peplum NouGen Premium Authority",
    img: lookCouturePeplumNougenPremiumAuthority,
    alt: "Kaedra in a dark studio with green neon light and one hand on her hip, wearing a purple couture NouGenAi premium peplum blazer with gold piping and gold buttons open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple mini skirt with gold hardware, purple pointed heels, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple couture NouGenAi premium peplum blazer with gold piping",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple mini skirt with gold hardware",
      "Purple pointed heels",
      "Purple shard earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "couture-peplum-mimic-authority",
    name: "Couture Peplum Mimic Authority",
    img: lookCouturePeplumMimicAuthority,
    alt: "Kaedra in a white studio with one hand on her hip, wearing a black couture peplum blazer open over a black satin deep neckline top flaunting her cleavage and a matching black mini skirt, black patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black couture peplum blazer",
      "Black satin deep neckline top",
      "Matching black mini skirt",
      "Black patent pointed heels",
      "Gold triangle earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "carpet-shearling-swim-sultry",
    name: "Carpet Shearling Swim Sultry",
    img: lookCarpetShearlingSwimSultry,
    alt: "Kaedra in a light studio with one hand on her hip and a sultry smile, wearing a tan leather swim-style two-piece set with cream shearling trim, gold piping and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Tan leather swim-style two-piece set",
      "Cream shearling trim",
      "Gold piping",
      "Deep neckline",
      "Gold strappy heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-shearling-nougen-premium-sultry",
    name: "Carpet Shearling NouGen Premium Sultry",
    img: lookCarpetShearlingNougenPremiumSultry,
    alt: "Kaedra in a dark studio with green ring light, one hand on her hip with a sultry smile, wearing a long purple shearling NouGenAi premium coat with plush purple fleece lapels and cuffs open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple mini skirt with a black belt and gold buckle, purple pointed heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Long purple shearling NouGenAi premium coat with plush fleece lapels and cuffs",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple mini skirt",
      "Black belt with gold buckle",
      "Purple pointed heels",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-shearling-mimic-sultry",
    name: "Carpet Shearling Mimic Sultry",
    img: lookCarpetShearlingMimicSultry,
    alt: "Kaedra in a light studio with one hand on her hip and a sultry smile, wearing a tan shearling coat with cream fleece lapels and cuffs belted over a black satin deep neckline top flaunting her cleavage and a matching tan mini skirt, tan knee high leather boots, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Tan shearling coat with cream fleece lapels and cuffs",
      "Black satin deep neckline top",
      "Matching tan mini skirt",
      "Tan belt with gold buckle",
      "Tan knee high leather boots",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-asymmetry-swim-regal",
    name: "Carpet Asymmetry Swim Regal",
    img: lookCarpetAsymmetrySwimRegal,
    alt: "Kaedra in a dark studio with green rim light, hands on her hips with a regal smile, wearing a purple and black satin asymmetric swim-style two-piece set with gold trim, a deep cutout neckline flaunting her cleavage and a purple satin train draped from one hip, gold pointed heels, gold chain earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple and black satin asymmetric swim-style two-piece set",
      "Gold trim",
      "Deep cutout neckline",
      "Purple satin train draped from one hip",
      "Gold pointed heels",
      "Gold chain earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-asymmetry-nougen-premium-regal",
    name: "Carpet Asymmetry NouGen Premium Regal",
    img: lookCarpetAsymmetryNougenPremiumRegal,
    alt: "Kaedra in a dark studio with green light and a regal smile, wearing a purple satin NouGenAi premium asymmetric one-shoulder gown with gold hardware on the strap, a black deep neckline panel with green circuitry embroidery flaunting her cleavage, gold piping, an asymmetric high-low hem and a floor length train, black pointed heels with gold ankle straps, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple satin NouGenAi premium asymmetric one-shoulder gown",
      "Gold hardware on the strap",
      "Black deep neckline panel with green circuitry embroidery",
      "Gold piping",
      "Asymmetric high-low hem and floor length train",
      "Black pointed heels with gold ankle straps",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-asymmetry-mimic-regal",
    name: "Carpet Asymmetry Mimic Regal",
    img: lookCarpetAsymmetryMimicRegal,
    alt: "Kaedra on a red carpet with a regal smile, wearing a deep purple satin asymmetric one-shoulder gown with a deep neckline flaunting her cleavage, a draped wrap skirt, a high slit and a floor length train, gold pointed heels, gold drop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Deep purple satin asymmetric one-shoulder gown",
      "Deep neckline",
      "Draped wrap skirt with high slit",
      "Floor length train",
      "Gold pointed heels",
      "Gold drop earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-gothic-swim-warm",
    name: "Carpet Gothic Swim Warm",
    img: lookCarpetGothicSwimWarm,
    alt: "Kaedra in a light studio smiling warmly, wearing a black lace swim-style two-piece set with gold lace trim, ruffled edges and a deep neckline flaunting her cleavage, black pointed heels with gold toe caps, gold geometric earrings and a gold N pendant",
    pieces: [
      "Black lace swim-style two-piece set",
      "Gold lace trim and ruffled edges",
      "Deep neckline",
      "Black pointed heels with gold toe caps",
      "Gold geometric earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-gothic-nougen-premium-warm",
    name: "Carpet Gothic NouGen Premium Warm",
    img: lookCarpetGothicNougenPremiumWarm,
    alt: "Kaedra walking a red carpet in a dark gothic hall with green light, smiling warmly, wearing a purple lace NouGenAi premium gothic mini dress with sheer lace long sleeves and green circuitry embroidery, a deep neckline flaunting her cleavage, black satin corset panels with gold hardware and a layered purple and black ruffled skirt, black and gold pointed heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple lace NouGenAi premium gothic mini dress",
      "Sheer lace long sleeves with green circuitry embroidery",
      "Deep neckline",
      "Black satin corset panels with gold hardware",
      "Layered purple and black ruffled skirt",
      "Black and gold pointed heels",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-gothic-mimic-warm",
    name: "Carpet Gothic Mimic Warm",
    img: lookCarpetGothicMimicWarm,
    alt: "Kaedra on a red carpet smiling warmly, wearing a black gothic lace mini dress with sheer lace long sleeves, ruffled cuffs, a ruffled deep neckline flaunting her cleavage and a layered ruffled hem, black patent pointed heels, crystal shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Black gothic lace mini dress",
      "Sheer lace long sleeves with ruffled cuffs",
      "Ruffled deep neckline",
      "Layered ruffled hem",
      "Black patent pointed heels",
      "Crystal shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-leopard-swim-smirk",
    name: "Carpet Leopard Swim Smirk",
    img: lookCarpetLeopardSwimSmirk,
    alt: "Kaedra striding on a red carpet at night with one hand on her hip and a smirk, wearing a leopard print swim-style two-piece set with gold trim and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Leopard print swim-style two-piece set",
      "Gold trim",
      "Deep neckline",
      "Gold strappy heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "carpet-leopard-nougen-premium-smirk",
    name: "Carpet Leopard NouGen Premium Smirk",
    img: lookCarpetLeopardNougenPremiumSmirk,
    alt: "Kaedra striding on a dark runway with green light and a smirk, wearing a long purple leopard print NouGenAi premium coat with gold buttons open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple leopard print mini skirt with gold buckle straps and a NouGenAi belt, black and gold pointed heels, purple shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Long purple leopard print NouGenAi premium coat with gold buttons",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple leopard print mini skirt with gold buckle straps",
      "NouGenAi belt",
      "Black and gold pointed heels",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "carpet-leopard-mimic-smirk",
    name: "Carpet Leopard Mimic Smirk",
    img: lookCarpetLeopardMimicSmirk,
    alt: "Kaedra striding on a red carpet with one hand on her hip and a smirk, wearing a long leopard print coat with gold buttons open over a black satin deep neckline top flaunting her cleavage and a matching leopard print mini skirt with a black belt, black patent pointed heels, gold hoop earrings and a gold N pendant",
    pieces: [
      "Long leopard print coat with gold buttons",
      "Black satin deep neckline top",
      "Matching leopard print mini skirt",
      "Black belt with gold buckle",
      "Black patent pointed heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "studio-power-swim-authority",
    name: "Studio Power Swim Authority",
    img: lookStudioPowerSwimAuthority,
    alt: "Kaedra in a light studio with one hand on her hip, wearing a grey pinstripe swim-style two-piece set with gold trim, thin chain straps, a deep neckline flaunting her cleavage and a slim belt detail, black patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Grey pinstripe swim-style two-piece set",
      "Gold trim and thin chain straps",
      "Deep neckline",
      "Slim belt detail",
      "Black patent pointed heels",
      "Gold triangle earrings and gold N pendant",
    ],
  },
  {
    id: "studio-power-nougen-premium-authority",
    name: "Studio Power NouGen Premium Authority",
    img: lookStudioPowerNougenPremiumAuthority,
    alt: "Kaedra in a dark studio with green arch light and one hand on her hip, wearing a purple pinstripe NouGenAi premium power blazer with gold piping open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple pinstripe mini skirt with gold buttons and a black belt with a gold buckle, black pointed heels, purple shard earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Purple pinstripe NouGenAi premium power blazer with gold piping",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple pinstripe mini skirt with gold buttons",
      "Black belt with gold buckle",
      "Black pointed heels",
      "Purple shard earrings and gold N pendant",
    ],
  },
  {
    id: "studio-power-mimic-authority",
    name: "Studio Power Mimic Authority",
    img: lookStudioPowerMimicAuthority,
    alt: "Kaedra in a grey studio with one hand on her hip, wearing a grey pinstripe power blazer open over a black satin deep neckline top flaunting her cleavage and a matching grey pinstripe mini skirt with a brown belt and gold buckle, dark patent pointed heels, gold triangle earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Grey pinstripe power blazer",
      "Black satin deep neckline top",
      "Matching grey pinstripe mini skirt",
      "Brown belt with gold buckle",
      "Dark patent pointed heels",
      "Gold triangle earrings and gold N pendant",
    ],
  },
  {
    id: "studio-dropwaist-swim-wink",
    name: "Studio Dropwaist Swim Wink",
    img: lookStudioDropwaistSwimWink,
    alt: "Kaedra in a white studio turned three-quarter with one hand on her hip, winking with a smile, wearing a cream and taupe satin swim-style two-piece set with gold trim, thin chain straps, a deep neckline flaunting her cleavage and a pleated mini skirt bottom, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Cream and taupe satin swim-style two-piece set",
      "Gold trim and thin chain straps",
      "Deep neckline",
      "Pleated mini skirt bottom",
      "Gold strappy heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-dropwaist-nougen-premium-wink",
    name: "Studio Dropwaist NouGen Premium Wink",
    img: lookStudioDropwaistNougenPremiumWink,
    alt: "Kaedra in a dark studio with a green neon ring light, turned three-quarter with one hand on her hip and a wink, wearing a purple satin NouGenAi premium drop-waist mini dress with thin straps, a deep neckline flaunting her cleavage and gold hardware above a black pleated skirt with green circuitry embroidery, gold ankle strap heels, purple shard earrings, a gold N pendant and gold bracelets",
    pieces: [
      "Purple satin NouGenAi premium drop-waist mini dress",
      "Thin straps and deep neckline",
      "Gold hardware at the dropped waist",
      "Black pleated skirt with green circuitry embroidery",
      "Gold ankle strap heels",
      "Purple shard earrings and gold N pendant",
      "Gold bracelets",
    ],
  },
  {
    id: "studio-dropwaist-mimic-wink",
    name: "Studio Dropwaist Mimic Wink",
    img: lookStudioDropwaistMimicWink,
    alt: "Kaedra in a light studio turned three-quarter with one hand on her hip, winking with a broad smile, wearing a cream drop-waist mini dress with taupe piping, thin straps and a deep neckline flaunting her cleavage above a taupe pleated skirt, taupe suede pointed heels, gold hoop earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Cream drop-waist mini dress with taupe piping",
      "Thin straps and deep neckline",
      "Taupe pleated skirt",
      "Taupe suede pointed heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-leather-swim-smirk",
    name: "Runway Leather Swim Smirk",
    img: lookRunwayLeatherSwimSmirk,
    alt: "Kaedra on a runway with a smirk and one hand on her hip, wearing a black leather swim-style two-piece set with gold trim and gold zipper details and a deep neckline flaunting her cleavage, black patent heels, gold geometric earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black leather swim-style two-piece set",
      "Gold trim and gold zipper details",
      "Deep neckline",
      "Black patent heels",
      "Gold geometric earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-leather-nougen-premium-smirk",
    name: "Runway Leather NouGen Premium Smirk",
    img: lookRunwayLeatherNougenPremiumSmirk,
    alt: "Kaedra on a dark runway with green neon light and a smirk, wearing a purple leather NouGenAi premium balloon bomber jacket with gold hardware open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a purple leather zippered pencil skirt with gold buckles and a gold front zipper, black ankle strap heels, purple shard earrings and a gold N pendant",
    pieces: [
      "Purple leather NouGenAi premium balloon bomber jacket with gold hardware",
      "Black satin deep neckline top with green circuitry embroidery",
      "Purple leather zippered pencil skirt with gold buckles",
      "Black ankle strap heels",
      "Purple shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "runway-leather-mimic-smirk",
    name: "Runway Leather Mimic Smirk",
    img: lookRunwayLeatherMimicSmirk,
    alt: "Kaedra on a runway with a smirk and one hand on her hip, wearing a black leather balloon bomber jacket open over a black deep scoop top flaunting her cleavage and a black leather zippered pencil skirt with a gold front zipper, black patent heels, gold triangle earrings, a gold N pendant and a gold bracelet",
    pieces: [
      "Black leather balloon bomber jacket",
      "Black deep scoop top",
      "Black leather zippered pencil skirt with gold front zipper",
      "Black patent heels",
      "Gold triangle earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "desk-nou-gen-news-warm",
    name: "Desk Nou Gen News Warm",
    img: lookDeskNouGenNewsWarm,
    alt: "Kaedra waist-up at the Nou Gen News desk smiling warmly, wearing a black fitted top with green circuitry embroidery and a deep U neckline with gold trim flaunting her cleavage under a purple blazer draped over her shoulders, crystal shard earrings and a gold N pendant, with Nou Gen News spelled on the screen and floating purple shards behind her",
    pieces: [
      "Black fitted top with green circuitry embroidery",
      "Deep U neckline with gold trim",
      "Purple blazer draped over shoulders",
      "Crystal shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "carpet-plaid-swim-confident",
    name: "Carpet Plaid Swim Confident",
    img: lookCarpetPlaidSwimConfident,
    alt: "Kaedra in a grey studio wearing a navy and red plaid swim-style two-piece set with gold trim and a deep neckline flaunting her cleavage, gold strappy heels, gold hoop earrings, a gold N pendant and a gold bracelet, hands on her hips with a confident smile",
    pieces: [
      "Navy and red plaid swim-style two-piece set",
      "Gold trim",
      "Deep neckline",
      "Gold strappy heels",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "carpet-plaid-nougen-premium-confident",
    name: "Carpet Plaid NouGen Premium Confident",
    img: lookCarpetPlaidNougenPremiumConfident,
    alt: "Kaedra in a dark studio with green rim light wearing a long purple plaid NouGenAi premium coat with gold buttons open over a black satin deep neckline top with green circuitry embroidery flaunting her cleavage and a matching purple plaid mini skirt with gold piping, purple shard earrings, a gold bracelet and purple patent heels, hands on her hips with a confident smile",
    pieces: [
      "Long purple plaid NouGenAi premium coat with gold buttons",
      "Black satin deep neckline top with green circuitry embroidery",
      "Matching purple plaid mini skirt with gold piping",
      "Purple shard earrings",
      "Gold bracelet",
      "Purple patent heels",
    ],
  },
  {
    id: "carpet-plaid-mimic-confident",
    name: "Carpet Plaid Mimic Confident",
    img: lookCarpetPlaidMimicConfident,
    alt: "Kaedra striding on a red carpet wearing a long navy and red plaid tartan coat with a dark fur collar open over a black deep neckline top flaunting her cleavage and a matching plaid pleated mini skirt, black knee high heeled boots, gold hoop earrings, a gold N pendant and a gold bracelet, smiling with confidence",
    pieces: [
      "Long navy and red plaid tartan coat with dark fur collar",
      "Black deep neckline top",
      "Matching plaid pleated mini skirt",
      "Black knee high heeled boots",
      "Gold hoop earrings and gold N pendant",
      "Gold bracelet",
    ],
  },
  {
    id: "penthouse-lace-full-authority",
    name: "Penthouse Lace Full Authority",
    img: lookPenthouseLaceFullAuthority,
    alt: "Kaedra in a full body penthouse portrait on marble floors with floor to ceiling windows looking toward Central Park and the skyline, green rim light in her long wavy hair, wearing a fitted purple lace two-piece set with gold trim and a deep neckline flaunting her cleavage under an open floor length purple lace robe with gold trim, gold hoop earrings, a gold N pendant, a gold bracelet and gold strappy heels, standing in contrapposto with one hand on her hip and a tattoo on her thigh",
    pieces: [
      "Fitted purple lace two-piece set with gold trim",
      "Deep neckline",
      "Open floor length purple lace robe with gold trim",
      "Gold hoop earrings",
      "Gold N pendant",
      "Gold bracelet",
      "Gold strappy heels",
    ],
  },
  {
    id: "penthouse-lace-authority",
    name: "Penthouse Lace Authority",
    img: lookPenthouseLaceAuthority,
    alt: "Kaedra in a waist-up penthouse portrait with marble walls and floor to ceiling windows looking toward Central Park and the skyline, green rim light in her long wavy hair, wearing a purple lace set with gold trim and a deep U neckline flaunting her cleavage under an open purple robe, crystal shard earrings and a gold N pendant, chin up with an authoritative gaze",
    pieces: [
      "Purple lace set with gold trim",
      "Deep U neckline",
      "Open purple robe",
      "Crystal shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "studio-velvet-swim-regal",
    name: "Studio Velvet Swim Regal",
    img: lookStudioVelvetSwimRegal,
    alt: "Kaedra in a taupe studio wearing a burgundy velvet swim-style two-piece set with gold trim, gold straps and gold buckles, a deep neckline flaunting her cleavage, burgundy velvet pumps, a gold N pendant and gold bracelets, one hand on her hip with a confident smile and a tattoo on her thigh",
    pieces: [
      "Burgundy velvet swim-style two-piece set",
      "Gold trim, gold straps and gold buckles",
      "Deep neckline",
      "Burgundy velvet pumps",
      "Gold N pendant and gold bracelets",
    ],
  },
  {
    id: "studio-velvet-nougen-premium-regal",
    name: "Studio Velvet NouGen Premium Regal",
    img: lookStudioVelvetNougenPremiumRegal,
    alt: "Kaedra in a night penthouse with city lights and green rim light wearing a purple velvet NouGenAi premium blazer with gold buttons open over a black satin slip mini dress with a deep neckline flaunting her cleavage and green circuitry embroidery, a gold belt, purple shard earrings and rings, a gold N pendant and black pumps, one hand on her hip with a confident smile and a tattoo on her thigh",
    pieces: [
      "Purple velvet NouGenAi premium blazer with gold buttons",
      "Black satin slip mini dress",
      "Deep neckline with green circuitry embroidery",
      "Gold belt",
      "Purple shard earrings and rings",
      "Gold N pendant",
      "Black pumps",
    ],
  },
  {
    id: "studio-velvet-mimic-regal",
    name: "Studio Velvet Mimic Regal",
    img: lookStudioVelvetMimicRegal,
    alt: "Kaedra in a taupe studio wearing a dark burgundy velvet blazer open over a matching velvet slip mini dress with a deep neckline flaunting her cleavage, a velvet belt with a gold buckle, burgundy velvet pumps, gold hoop earrings, a gold N pendant and a gold bracelet, one hand on her hip with a confident smile and a tattoo on her thigh",
    pieces: [
      "Dark burgundy velvet blazer worn open",
      "Matching velvet slip mini dress",
      "Deep neckline",
      "Velvet belt with gold buckle",
      "Burgundy velvet pumps",
      "Gold hoop earrings, gold N pendant and gold bracelet",
    ],
  },
  {
    id: "runway-marabou-swim-authority",
    name: "Runway Marabou Swim Authority",
    img: lookRunwayMarabouSwimAuthority,
    alt: "Kaedra in a light studio wearing a cream and blush swim-style two-piece set with pink marabou plume edging on the top, a deep neckline flaunting her cleavage and gold trim on the bottom, gold strappy heels, gold hoop earrings and a gold N pendant, hands on her hips with a confident smile",
    pieces: [
      "Cream and blush swim-style two-piece set",
      "Pink marabou plume edging on the top",
      "Deep neckline",
      "Gold trim",
      "Gold strappy heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "runway-marabou-nougen-premium-authority",
    name: "Runway Marabou NouGen Premium Authority",
    img: lookRunwayMarabouNougenPremiumAuthority,
    alt: "Kaedra striding toward the camera on a night street with green neon light wearing a purple NouGenAi premium blazer with purple marabou plume trim on the collar, lapels and cuffs and gold hardware, a black satin deep U top with green circuitry embroidery flaunting her cleavage, a purple mini skirt, purple shard earrings, a purple shard pendant and black heels with a gold ankle strap, chin up with a confident smile",
    pieces: [
      "Purple NouGenAi premium blazer with purple marabou plume trim",
      "Black satin deep U top with green circuitry embroidery",
      "Purple mini skirt",
      "Gold hardware",
      "Purple shard earrings and purple shard pendant",
      "Black heels with gold ankle strap",
    ],
  },
  {
    id: "runway-marabou-mimic-authority",
    name: "Runway Marabou Mimic Authority",
    img: lookRunwayMarabouMimicAuthority,
    alt: "Kaedra striding down a runway wearing a cream tailored blazer with blush marabou plume trim on the lapels and cuffs over a blush satin deep neckline top flaunting her cleavage, a cream mini skirt, black patent heels, gold hoop earrings and a gold N pendant, chin up with a confident smile",
    pieces: [
      "Cream tailored blazer with blush marabou plume lapels and cuffs",
      "Blush satin deep neckline top",
      "Cream mini skirt",
      "Black patent heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "veilverse-mars-confident",
    name: "VeilVerse Mars Confident",
    img: lookVeilverseMarsConfident,
    alt: "Kaedra in the Shadow Dweller VeilVerse on Mars with the Olympus Mons colony behind her, the purple Veil tearing across the sky, floating Veil Shards, her echoes and Shadow Dwellers behind her, holding the golden Lumina Core light in one hand with the Shadow Blade katana over her shoulder, wearing a fitted purple black two-piece set with green circuitry embroidery, gold trim and a deep U neckline flaunting her cleavage, an open purple number 12 coat, purple shard earrings and a gold N pendant, standing in a contrapposto weight shift with a natural hip line and a confident smile, tattoo on her thigh",
    pieces: [
      "Fitted purple black two-piece set with gold trim",
      "Deep U neckline with green circuitry embroidery",
      "Open purple number 12 coat",
      "Purple shard earrings",
      "Gold N pendant",
      "Shadow Blade katana and Lumina Core",
    ],
  },
  {
    id: "skimpies-morph-confident",
    name: "Skimpies Morph Confident",
    img: lookSkimpiesMorphConfident,
    alt: "Kaedra in a four anime style morph standing in a rain neon penthouse with a stadium view through floor to ceiling glass, wearing a fitted purple black two-piece set with green circuitry embroidery, gold trim and a deep U neckline flaunting her cleavage, an open purple number 10 jacket, purple shard earrings and a gold N pendant, one hand on her hip with a confident smirk and a tattoo on her thigh",
    pieces: [
      "Fitted purple black two-piece set with gold trim",
      "Deep U neckline with green circuitry embroidery",
      "Open purple number 10 jacket",
      "Purple shard earrings",
      "Gold N pendant",
    ],
  },
  {
    id: "studio-cobalt-swim-confident",
    name: "Studio Cobalt Swim Confident",
    img: lookStudioCobaltSwimConfident,
    alt: "Kaedra in a white studio wearing a cobalt blue swim-style two-piece set with gold trim and a deep U neckline flaunting her cleavage, chocolate brown side panels with gold trim, chocolate brown designer heels, gold hoop earrings and a gold N pendant, hands on hips with a confident smile",
    pieces: [
      "Cobalt blue swim-style two-piece set with gold trim",
      "Deep U neckline",
      "Chocolate brown side panels with gold trim",
      "Chocolate brown designer heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "studio-cobalt-nougen-premium-confident",
    name: "Studio Cobalt NouGen Premium Confident",
    img: lookStudioCobaltNougenPremiumConfident,
    alt: "Kaedra in a dark studio with a green ring light wearing a cobalt blue NouGenAi premium long dress with gold trim, a deep U neckline flaunting her cleavage, green circuitry embroidery at the waist and cuffs, purple shard earrings, a purple shard necklace and cobalt designer heels, hands on hips with a confident smile",
    pieces: [
      "Cobalt blue NouGenAi premium long dress with gold trim",
      "Deep U neckline",
      "Green circuitry embroidery at waist and cuffs",
      "Purple shard earrings and purple shard necklace",
      "Cobalt designer heels",
    ],
  },
  {
    id: "studio-cobalt-mimic-confident",
    name: "Studio Cobalt Mimic Confident",
    img: lookStudioCobaltMimicConfident,
    alt: "Kaedra in a white studio wearing an electric cobalt blue long sleeve dress with a deep U neckline flaunting her cleavage, a chocolate brown belt with a gold buckle, chocolate brown designer heels, gold hoop earrings and a gold N pendant, hands on hips with a confident smile",
    pieces: [
      "Electric cobalt blue long sleeve dress",
      "Deep U neckline",
      "Chocolate brown belt with gold buckle",
      "Chocolate brown designer heels",
      "Gold hoop earrings and gold N pendant",
    ],
  },
  {
    id: "studio-uniform-authority",
    name: "Studio Uniform Authority",
    img: lookStudioUniformAuthority,
    alt: "Kaedra seated in a designer chair in a dark studio with purple and green light, wearing a black uniform blazer with purple lapels and gold trim, a purple deep U top with green circuitry embroidery flaunting her cleavage, black trousers with a gold side stripe, a gold belt, purple shard earrings, a gold N pendant and designer heels, legs crossed with chin up",
    pieces: [
      "Black uniform blazer with purple lapels and gold trim",
      "Purple deep U top with green circuitry embroidery",
      "Black trousers with gold side stripe",
      "Gold belt",
      "Purple shard earrings and gold N pendant",
      "Designer heels",
    ],
  },
  {
    id: "penthouse-uniform-authority",
    name: "Penthouse Uniform Authority",
    img: lookPenthouseUniformAuthority,
    alt: "Kaedra standing in her Lower East Side penthouse at night with marble and brass, green accent lighting and floor to ceiling windows looking toward Central Park, wearing a purple NouGenAi uniform blazer with gold trim and a gold number 10 on the sleeve, a black deep U top with green circuitry embroidery flaunting her cleavage, purple tailored trousers, a gold belt, purple shard earrings, a gold N pendant and designer heels, one hand on her hip with chin up",
    pieces: [
      "Purple NouGenAi uniform blazer with gold trim and number 10 sleeve",
      "Black deep U top with green circuitry embroidery",
      "Purple tailored trousers",
      "Gold belt",
      "Purple shard earrings and gold N pendant",
      "Designer heels",
    ],
  },
  {
    id: "penthouse-shard-gown-authority",
    name: "Penthouse Shard Gown Authority",
    img: lookPenthouseShardGownAuthority,
    alt: "Kaedra in her Lower East Side penthouse at night with floor to ceiling windows looking northwest toward Central Park, skyline and park lights behind her, marble and brass with green accent lighting, wearing an off-shoulder royal purple velvet evening gown with gold embroidery tracing the deep U neckline and thigh-high slit, purple shard earrings, a gold N pendant and gold heels, hands on hips with chin up",
    pieces: [
      "Off-shoulder royal purple velvet evening gown",
      "Gold embroidery tracing deep U neckline and thigh-high slit",
      "Purple shard earrings",
      "Gold N pendant",
      "Gold heels",
    ],
  },
  {
    id: "penthouse-move-in-warm",
    name: "Penthouse Move-In Warm",
    img: lookPenthouseMoveInWarm,
    alt: "Kaedra moving into her Lower East Side penthouse at night, wardrobe rail and designer boxes around her, purple shard crystals on the marble table, green circuitry art on the wall and Central Park through floor to ceiling glass, wearing a black deep U top flaunting her cleavage with purple tailored trousers, purple shard earrings and a gold N pendant, holding a purple shard crystal with a warm smile",
    pieces: [
      "Black deep U top",
      "Purple tailored trousers",
      "Purple shard earrings",
      "Gold N pendant",
      "Purple shard crystal in hand",
    ],
  },
  {
    id: "penthouse-shard-lace-authority",
    name: "Penthouse Shard Lace Authority",
    img: lookPenthouseShardLaceAuthority,
    alt: "Kaedra in a Lower East Side penthouse studio at night with floor to ceiling windows looking northwest toward Central Park, skyline and park lights behind her, marble and brass with green accent lighting, wearing a royal purple lace two-piece set with gold trim, a deep U neckline flaunting her cleavage and green circuitry embroidery, an open purple lace robe, a gold N pendant and designer heels, chin up with one hand on her hip and a tattoo on her thigh",
    pieces: [
      "Royal purple lace two-piece set with gold trim",
      "Deep U neckline with green circuitry embroidery",
      "Open purple lace robe",
      "Gold N pendant",
      "Designer heels",
    ],
  },
  {
    id: "studio-shard-lace-authority",
    name: "Studio Shard Lace Authority",
    img: lookStudioShardLaceAuthority,
    alt: "Kaedra in a dark studio with a green ring light wearing a royal purple lace two-piece set with gold trim, a deep U neckline flaunting her cleavage and green circuitry embroidery, an open purple lace robe with a train, purple shard earrings, a gold N pendant and designer heels, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple lace two-piece set with gold trim",
      "Deep U neckline with green circuitry embroidery",
      "Open purple lace robe with train",
      "Purple shard earrings and gold N pendant",
      "Designer heels",
    ],
  },
  {
    id: "runway-two-tone-premium-authority",
    name: "Runway Two-Tone Premium Authority",
    img: lookRunwayTwoTonePremiumAuthority,
    alt: "Kaedra on a runway with green rim and fill light wearing a premium luxury NouGenAi two-tone tailored suit, purple silk shard embroidery on one side and black green circuitry embroidery on the other, gold toggle closures and trim, a deep U cut neckline flaunting her cleavage, purple shard earrings, a gold N pendant and designer heels, chin up with one hand on her hip, a wet-look sheen on her skin",
    pieces: [
      "Premium luxury tailored two-tone suit, purple silk shard embroidery side",
      "Black green circuitry embroidery side",
      "Gold toggle closures and trim with deep U cut neckline",
      "Purple shard earrings and gold N pendant",
      "Designer heels",
    ],
  },
  {
    id: "studio-two-tone-swim-authority",
    name: "Studio Two-Tone Swim Authority",
    img: lookStudioTwoToneSwimAuthority,
    alt: "Kaedra in a dark studio with green fill light wearing a swim-style two-piece color blocked purple and black green circuitry with gold trim and a deep U neckline flaunting her cleavage, purple shard earrings, a purple shard pendant with a gold N and a gold bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Swim-style two-piece color blocked purple and black green circuitry",
      "Gold trim with deep U neckline",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-two-tone-nougen-authority",
    name: "Runway Two-Tone NouGen Authority",
    img: lookRunwayTwoToneNougenAuthority,
    alt: "Kaedra on a dark runway with green rim and fill light wearing a tailored two-tone suit, purple shard side and black green circuitry side split down the middle with gold split trim, a deep U neckline flaunting her cleavage, wide-leg trousers split the same two sides, purple shard earrings, a gold N pendant necklace and a gold bracelet, chin up with one hand on her hip, a wet-look sheen on her skin",
    pieces: [
      "Tailored two-tone blazer, purple shard side and black green circuitry side",
      "Gold split trim with deep U neckline",
      "Wide-leg trousers split purple shard and black green circuitry",
      "Purple shard earrings",
      "Gold N pendant necklace",
    ],
  },
  {
    id: "runway-two-tone-authority",
    name: "Runway Two-Tone Authority",
    img: lookRunwayTwoToneAuthority,
    alt: "Kaedra on a runway wearing a tailored two-tone suit split slate gray and oxblood burgundy side by side, a black deep U top flaunting her cleavage under the blazer, wide-leg trousers split the same two tones, mismatched slate and oxblood pointed heels, gold hoop earrings, a gold N pendant necklace and a gold bracelet, chin up with one hand on her hip, a wet-look sheen on her skin",
    pieces: [
      "Tailored two-tone blazer, slate gray and oxblood burgundy split",
      "Black deep U top",
      "Wide-leg trousers split slate and oxblood",
      "Mismatched slate and oxblood pointed heels",
      "Gold hoop earrings and gold N pendant necklace",
    ],
  },
  {
    id: "studio-shard-latex-deep-u-authority",
    name: "Studio Shard Latex Deep U Authority",
    img: lookStudioShardLatexDeepUAuthority,
    alt: "Kaedra in a dark studio with green rim light wearing a royal purple skin tight high gloss latex one-piece with a deep U cut neckline flaunting her cleavage, gold trim, a green circuitry pattern and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N resting in the deep U and gold bracelets, hands on her hips with her chin up, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple skin tight latex one-piece with deep U cut neckline",
      "Gold trim with green circuitry pattern",
      "NouGenAi lettering",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Gold bracelets",
    ],
  },
  {
    id: "studio-shard-latex-authority",
    name: "Studio Shard Latex Authority",
    img: lookStudioShardLatexAuthority,
    alt: "Kaedra in a dark studio with green rim light wearing a royal purple skin tight high gloss latex one-piece catsuit with a gold zip and trim, a green circuitry pattern and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N and a gold bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple skin tight latex one-piece catsuit",
      "Gold zip and trim with green circuitry pattern",
      "NouGenAi lettering",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-shard-hasselblad-authority",
    name: "Studio Shard Hasselblad Authority",
    img: lookStudioShardHasselbladAuthority,
    alt: "Kaedra in a medium format detail editorial in a dark studio with green rim light, wearing a royal purple micro bikini with a green circuitry pattern, gold trim and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N and a purple shard bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple micro bikini with green circuitry pattern",
      "Gold trim with NouGenAi lettering",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Purple shard bracelet",
    ],
  },
  {
    id: "studio-shard-micro-authority",
    name: "Studio Shard Micro Authority",
    img: lookStudioShardMicroAuthority,
    alt: "Kaedra in a dark studio with green rim light wearing a royal purple micro bikini with thin gold straps, green circuitry accents and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N and a gold bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple micro bikini with thin gold straps",
      "Green circuitry accents with NouGenAi lettering",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-shard-purple-authority",
    name: "Studio Shard Purple Authority",
    img: lookStudioShardPurpleAuthority,
    alt: "Kaedra in a dark studio with green rim light wearing a royal purple fitted two-piece with gold trim, green circuitry accents and NouGenAi lettering, purple shard earrings, a purple shard pendant with a gold N and a gold bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Royal purple fitted two-piece with gold trim",
      "Green circuitry accents with NouGenAi lettering",
      "Purple shard earrings",
      "Purple shard pendant with gold N",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-neon-rope-shoulder",
    name: "Studio Neon Rope Shoulder",
    img: lookStudioNeonRopeShoulder,
    alt: "Kaedra from behind in a dark studio with green rim light, wearing a neon green rope harness as a fashion accessory over a black and gold NouGenAi two-piece, with knot work down her spine, a diamond lattice back, waist and thigh wraps with hanging knotted ends, gold hoop earrings and a gold bracelet, looking back over her shoulder, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Neon green rope harness with diamond lattice back",
      "Knot work down the spine",
      "Waist and thigh wraps with hanging knotted ends",
      "Black and gold NouGenAi two-piece",
      "Gold hoop earrings",
    ],
  },
  {
    id: "studio-aerial-silk-authority",
    name: "Studio Aerial Silk Authority",
    img: lookStudioAerialSilkAuthority,
    alt: "Kaedra in an aerial silk suspension editorial in a dark theater with green rim light, suspended in flowing neon green silks wearing a black aerialist outfit with gold trim, a gold N pendant necklace, gold hoop earrings and a gold bracelet, in an elegant arched aerial pose with one leg extended, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Neon green aerial silks",
      "Black aerialist outfit with gold trim",
      "Gold N pendant necklace",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-neon-rope-authority",
    name: "Studio Neon Rope Authority",
    img: lookStudioNeonRopeAuthority,
    alt: "Kaedra in a dark studio with green rim light wearing an intricate neon green rope harness as a fashion accessory over a black and gold NouGenAi two-piece, with a diamond lattice chest harness, knotted waist lattice and a woven thigh wrap with hanging knotted ends, a gold N pendant necklace, gold hoop earrings and a gold bracelet, chin up with one hand on her hip and a tattoo on her thigh",
    pieces: [
      "Neon green rope harness with diamond lattice chest weave",
      "Knotted waist lattice",
      "Woven thigh wrap with hanging knotted ends",
      "Black and gold NouGenAi two-piece",
      "Gold N pendant necklace",
      "Gold hoop earrings",
    ],
  },
  {
    id: "studio-rope-harness-authority",
    name: "Studio Rope Harness Authority",
    img: lookStudioRopeHarnessAuthority,
    alt: "Kaedra in a white studio wearing a brown rope harness as a fashion accessory over a black and gold NouGenAi two-piece, with a geometric chest harness, waist cross wraps and a thigh wrap, a gold N pendant necklace, gold hoop earrings and a gold bracelet, chin up with one hand on her hip, a tattoo on her thigh and a wet-look sheen on her skin",
    pieces: [
      "Brown rope harness with geometric chest weave",
      "Waist cross wraps and thigh wrap",
      "Black and gold NouGenAi two-piece",
      "Gold N pendant necklace",
      "Gold hoop earrings",
    ],
  },
  {
    id: "carpet-birthday-warm",
    name: "Carpet Birthday Warm",
    img: lookCarpetBirthdayWarm,
    alt: "Kaedra in a birthday booth editorial, seated in a pink leather booth under pink neon, wearing a white satin blouse open over a black fitted top, a sparkling heart pendant necklace, gold hoop earrings and a gold bracelet, tasting pink frosting from her fingertip with one arm raised, a pastel birthday cake with lit candles and strawberries and character balloons on the table in front of her",
    pieces: [
      "White satin blouse worn open",
      "Black fitted top",
      "Sparkling heart pendant necklace",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
    fit: "contain-dark",
  },
  {
    id: "carpet-starfire-camera-warm",
    name: "Carpet Starfire Camera Warm",
    img: lookCarpetStarfireCameraWarm,
    alt: "Kaedra in a Starfire style cosplay convention editorial, wearing a bright orange curly wig, a gold choker, a metallic purple cutout two-piece costume with orange trim, orange tights, purple thigh-high stockings and white strappy platform sandals, holding a Canon R6 camera up by her shoulder with one hand on her hip and a tattoo on her thigh",
    pieces: [
      "Bright orange curly wig",
      "Gold choker",
      "Metallic purple cutout two-piece costume with orange trim",
      "Orange tights",
      "Purple thigh-high stockings",
      "White strappy platform sandals",
      "Canon R6 camera",
    ],
  },
  {
    id: "carpet-cosplay-orange-warm",
    name: "Carpet Cosplay Orange Warm",
    img: lookCarpetCosplayOrangeWarm,
    alt: "Kaedra in a cosplay convention editorial, wearing a bright orange curly wig, a gold choker, a metallic purple cutout two-piece costume with orange trim, orange tights, purple thigh-high stockings and white strappy platform sandals, smiling with a peace sign, one hand on her hip and a tattoo on her thigh",
    pieces: [
      "Bright orange curly wig",
      "Gold choker",
      "Metallic purple cutout two-piece costume with orange trim",
      "Orange tights",
      "Purple thigh-high stockings",
      "White strappy platform sandals",
    ],
  },
  {
    id: "club-mono-jeweled-confident",
    name: "Club Mono Jeweled Confident",
    img: lookClubMonoJeweledConfident,
    alt: "Kaedra in a black and white club editorial, wearing a cropped black leather jacket open over a jeweled black two-piece top, high-waist black faux leather shorts and a statement N pendant necklace, with long curly dark hair, a downward glance, one hand on her hip, a tattoo on her thigh and a neon Kaedra sign behind her",
    pieces: [
      "Cropped black leather jacket",
      "Jeweled black two-piece top",
      "High-waist black faux leather shorts",
      "Statement N pendant necklace",
    ],
  },
  {
    id: "studio-cargo-contrapposto-chatgpt",
    name: "Studio Cargo Contrapposto ChatGPT",
    img: lookStudioCargoContrappostoChatgpt,
    alt: "Kaedra with wet wavy dark hair standing contrapposto on a white studio background, left hand on her hip, right arm down and her weight shifted, wearing a black halter top with gold trim and NouGenAi underband, black cargo pants with gold zippers and N pockets, a belt with a gold N buckle, and black and gold boots, with a navel piercing and a tattoo showing at her hip cutout",
    pieces: [
      "Black halter top with NouGenAi underband",
      "Black cargo pants with gold zippers",
      "Belt with gold N buckle",
      "Black and gold boots",
    ],
  },
  {
    id: "studio-cargo-contrapposto-authority",
    name: "Studio Cargo Contrapposto Authority",
    img: lookStudioCargoContrappostoAuthority,
    alt: "Kaedra with wet wavy dark hair standing contrapposto on a white studio background, left hand on her hip with her elbow out, right arm down and her weight shifted, wearing a black halter top with gold trim and NouGenAi underband text in gold with Ai in green, low-rise black cargo pants with gold zippers, N cargo pockets and side straps, a belt with a gold N buckle, and chunky black boots with gold soles and gold N tongues, with a navel piercing and a tattoo showing at her hip cutout",
    pieces: [
      "Black halter top with NouGenAi underband",
      "Low-rise black cargo pants with gold zippers",
      "Belt with gold N buckle",
      "Chunky black boots with gold N tongues",
    ],
  },
  {
    id: "couture-van-herpen-reef-regal",
    name: "Couture Van Herpen Reef Regal",
    img: lookCoutureVanHerpenReefRegal,
    alt: "Kaedra standing on a red carpet in a sculptural black couture gown with sweeping wave panels, gold trim, glowing green circuitry lines, a deep plunge and a high thigh slit, with wet wavy dark hair and gold hoop earrings",
    pieces: [
      "Sculptural black wave couture gown",
      "Gold trim",
      "Green circuitry lines",
      "High thigh slit",
    ],
  },
  {
    id: "studio-extreme-lunge-sculptural",
    name: "Studio Extreme Lunge Sculptural",
    img: lookStudioExtremeLungeSculptural,
    alt: "Kaedra in an extreme side lunge in a dark studio with green rim light, one arm reaching high and one reaching low, wearing a green and gold circuit NouGenAi chain bikini set, barefoot, with long curly dark hair flying",
    pieces: [
      "Green and gold circuit NouGenAi bikini top",
      "Matching bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-lotus-petal-regal",
    name: "Studio Lotus Petal Regal",
    img: lookStudioLotusPetalRegal,
    alt: "Kaedra seated cross-legged in lotus pose in a dark studio with green neon rim light, hands resting open on her knees, wearing a green and gold circuit chain bikini set, with wet wavy dark hair and gold hoop earrings",
    pieces: [
      "Green and gold circuit chain bikini top",
      "Matching chain bikini bottoms",
      "Gold hoop earrings",
    ],
  },
  {
    id: "pool-seated-twist-warm",
    name: "Pool Seated Twist Warm",
    img: lookPoolSeatedTwistWarm,
    alt: "Kaedra seated at the edge of a pool at dusk twisted toward the camera and smiling, one hand behind her on the stone and one hand on her knee, wearing a black bikini with gold trim and NouGenAi lettering, with string lights and palm trees behind her and a tattoo on her thigh",
    pieces: [
      "Black NouGenAi bikini top with gold trim",
      "Matching bikini bottoms",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
    fit: "contain-dark",
  },
  {
    id: "pool-seated-twist-confident",
    name: "Pool Seated Twist Confident",
    img: lookPoolSeatedTwistConfident,
    alt: "Kaedra seated at the edge of a pool at dusk twisted toward the camera and smiling, one hand behind her on the stone and one foot in the water, wearing a black bikini with gold trim and NouGenAi lettering, with string lights behind her and a tattoo on her thigh",
    pieces: [
      "Black NouGenAi bikini top with gold trim",
      "Matching bikini bottoms",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "pool-kneeling-low-sultry",
    name: "Pool Kneeling Low Sultry",
    img: lookPoolKneelingLowSultry,
    alt: "Kaedra kneeling low at the edge of a pool at dusk, smiling at the camera with both hands on the stone coping, wearing a black bikini with gold trim and NouGenAi lettering, with wet wavy dark hair and gold hoop earrings",
    pieces: [
      "Black NouGenAi bikini top with gold trim",
      "Matching bikini bottoms",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "pool-kneeling-confident",
    name: "Pool Kneeling Confident",
    img: lookPoolKneelingConfident,
    alt: "Kaedra kneeling at the edge of a pool at dusk with both hands on the stone coping, wearing a black bikini with gold trim and NouGenAi lettering, with wet wavy dark hair and gold hoop earrings",
    pieces: [
      "Black NouGenAi bikini top with gold trim",
      "Matching bikini bottoms",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-squat-beige-confident",
    name: "Studio Squat Beige Confident",
    img: lookStudioSquatBeigeConfident,
    alt: "Kaedra in a deep squat in side profile on a wood floor, wearing a beige sports bra, beige shorts and white sneakers, with long curly dark hair in a ponytail and a tattoo on her thigh",
    pieces: [
      "Beige sports bra",
      "Beige shorts",
      "White sneakers",
    ],
  },
  {
    id: "studio-stage-fishnet-sultry",
    name: "Studio Stage Fishnet Sultry",
    img: lookStudioStageFishnetSultry,
    alt: "Kaedra in a side pose with one hand on her knee on a dark stage under a spotlight, wearing a cropped black leather jacket, black shorts, fishnet tights and black and white striped knee socks, with wet wavy dark hair",
    pieces: [
      "Cropped black leather jacket",
      "Black shorts",
      "Fishnet tights",
      "Striped knee socks",
    ],
  },
  {
    id: "pool-squat-striped-confident",
    name: "Pool Squat Striped Confident",
    img: lookPoolSquatStripedConfident,
    alt: "Kaedra in a deep squat at the edge of a pool looking back over her shoulder, wearing a white cropped tee, rainbow striped shorts and white sneakers, with palm trees behind her and a tattoo on her thigh",
    pieces: [
      "White cropped tee",
      "Rainbow striped shorts",
      "White sneakers",
    ],
    fit: "contain",
  },
  {
    id: "studio-dance-knee-pads-warm",
    name: "Studio Dance Knee Pads Warm",
    img: lookStudioDanceKneePadsWarm,
    alt: "Kaedra laughing in a dance squat with her hands on her knees against a light grey studio background, wearing an orange sports bra, grey drawstring shorts, black knee pads and orange sneakers, with curly dark hair flying and a tattoo on her thigh",
    pieces: [
      "Orange sports bra",
      "Grey drawstring shorts",
      "Black knee pads",
      "Orange sneakers",
    ],
  },
  {
    id: "studio-cargo-standing-authority",
    name: "Studio Cargo Standing Authority",
    img: lookStudioCargoStandingAuthority,
    alt: "Kaedra with wet wavy dark hair standing front-facing with her hands on her hips, elbows out and feet planted wide on a white studio background, wearing a black halter top with gold trim and NouGenAi underband text in gold with Ai in green, low-rise black cargo pants with gold zippers, N cargo pockets and side straps, a belt with a gold N buckle, and chunky black boots with gold soles and gold N tongues, with a navel piercing and a tattoo showing at her hip cutout",
    pieces: [
      "Black halter top with NouGenAi underband",
      "Low-rise black cargo pants with gold zippers",
      "Belt with gold N buckle",
      "Chunky black boots with gold N tongues",
    ],
  },
  {
    id: "studio-cargo-standing-chatgpt",
    name: "Studio Cargo Standing ChatGPT",
    img: lookStudioCargoStandingChatgpt,
    alt: "Kaedra with wet wavy dark hair standing front-facing with her hands on her hips and feet wide on a white studio background, wearing a black halter NouGenAi top, black cargo pants with gold zippers and N pockets, a belt with a gold N buckle, and black and gold boots, with a tattoo showing at her hip cutout",
    pieces: [
      "Black halter NouGenAi top",
      "Black cargo pants with gold zippers",
      "Belt with gold N buckle",
      "Black and gold boots",
    ],
  },
  {
    id: "studio-cargo-lunge-chatgpt",
    name: "Studio Cargo Lunge ChatGPT",
    img: lookStudioCargoLungeChatgpt,
    alt: "Kaedra with wet wavy dark hair in a low kneeling lunge on a white studio background, right hand flat on the floor, right knee down, left knee raised with her left hand resting on it, wearing a black NouGenAi sports bra top, black cargo pants with gold trim and a gold N pocket, and black and gold boots, with a tattoo on her hip",
    pieces: [
      "Black NouGenAi sports bra top",
      "Black cargo pants with gold trim",
      "Gold N cargo pocket",
      "Black and gold boots",
    ],
  },
  {
    id: "studio-cargo-lunge-authority",
    name: "Studio Cargo Lunge Authority",
    img: lookStudioCargoLungeAuthority,
    alt: "Kaedra with wet wavy dark hair in a low kneeling lunge on a white studio background, right hand flat on the floor, right knee down, left knee raised with her left hand resting on it, wearing a black halter top with gold trim and NouGenAi text, black cargo joggers with gold piping and a gold N pocket, and chunky black boots with gold soles",
    pieces: [
      "Black NouGenAi halter top with gold trim",
      "Black cargo joggers with gold piping",
      "Gold N cargo pocket",
      "Chunky black boots with gold soles",
    ],
  },
  {
    id: "pool-red-kneel-confident",
    name: "Pool Red Kneel Confident",
    img: lookPoolRedKneelConfident,
    alt: "Kaedra with long wavy bright red hair kneeling on a black pool table in a glass-walled lounge, torso twisted to the camera and smiling, wearing a white cropped short-sleeve top with side cutouts, beige fitted shorts and white slides, with blurred onlookers holding phones behind her and a tattoo on her thigh",
    pieces: [
      "White cropped top with side cutouts",
      "Beige fitted shorts",
      "White slides",
      "Gold hoop earrings",
    ],
  },
  {
    id: "studio-squat-knees-confident",
    name: "Studio Squat Knees Confident",
    img: lookStudioSquatKneesConfident,
    alt: "Kaedra in a deep squat with her hands on her knees, looking back at the camera and smiling, wearing a black sports bra, neon yellow shorts and pink sneakers in a bright loft with tall windows, with tattoos on her leg",
    pieces: [
      "Black sports bra",
      "Neon yellow shorts",
      "Pink sneakers",
    ],
  },
  {
    id: "studio-squat-behind-shoulder",
    name: "Studio Squat Behind Shoulder",
    img: lookStudioSquatBehindShoulder,
    alt: "Kaedra in a deep squat seen from behind, looking back over her shoulder and smiling, wearing a black sports bra, neon yellow shorts and pink sneakers in a bright loft with tall windows, with tattoos on her thigh",
    pieces: [
      "Black sports bra",
      "Neon yellow shorts",
      "Pink sneakers",
    ],
  },
  {
    id: "studio-deep-squat-confident",
    name: "Studio Deep Squat Confident",
    img: lookStudioDeepSquatConfident,
    alt: "Kaedra in a deep squat with her fingertips pressing the floor and smiling at the camera, wearing a black NouGenAi sports bra, neon yellow shorts and pink sneakers in a bright loft with tall windows",
    pieces: [
      "Black NouGenAi sports bra",
      "Neon yellow shorts",
      "Pink sneakers",
    ],
  },
  {
    id: "studio-kneeling-neon-shoulder",
    name: "Studio Kneeling Neon Shoulder",
    img: lookStudioKneelingNeonShoulder,
    alt: "Kaedra kneeling on a loft floor looking back over her shoulder and smiling, wearing a black sports bra, neon yellow shorts and pink sneakers, with tall windows behind her and a tattoo on her thigh",
    pieces: [
      "Black sports bra",
      "Neon yellow shorts",
      "Pink sneakers",
    ],
  },
  {
    id: "studio-lunge-arch-confident",
    name: "Studio Lunge Arch Confident",
    img: lookStudioLungeArchConfident,
    alt: "Kaedra in a deep lunge with her back arched and head tilted, smiling at the camera, wearing a zebra print long sleeve crop top, beige shorts and white sneakers against a beige studio background, with a tattoo on her thigh",
    pieces: [
      "Zebra print long sleeve crop top",
      "Beige shorts",
      "White sneakers",
    ],
  },
  {
    id: "studio-lunge-zebra-shoulder",
    name: "Studio Lunge Zebra Shoulder",
    img: lookStudioLungeZebraShoulder,
    alt: "Kaedra in a deep lunge looking back over her shoulder and smiling, wearing a zebra print long sleeve crop top, beige shorts and white sneakers against a beige studio background, with a tattoo on her thigh",
    pieces: [
      "Zebra print long sleeve crop top",
      "Beige shorts",
      "White sneakers",
    ],
  },
  {
    id: "studio-leggings-side-confident",
    name: "Studio Leggings Side Confident",
    img: lookStudioLeggingsSideConfident,
    alt: "Kaedra in a side dance stance looking at the camera and smiling, wearing a purple sports bra, black leggings and white sneakers against a light studio background",
    pieces: [
      "Purple sports bra",
      "Black leggings",
      "White sneakers",
    ],
  },
  {
    id: "studio-floor-seat-shoulder",
    name: "Studio Floor Seat Shoulder",
    img: lookStudioFloorSeatShoulder,
    alt: "Kaedra seated on the floor in a back three-quarter view with her head turned to the camera, wearing a cream sports bra and cream leggings, barefoot, against a beige studio background",
    pieces: [
      "Cream sports bra",
      "Cream leggings",
    ],
  },
  {
    id: "studio-dance-wide-confident",
    name: "Studio Dance Wide Confident",
    img: lookStudioDanceWideConfident,
    alt: "Kaedra in a wide dance stance with her arms out and smiling, wearing a green crop top, black shorts and purple sneakers against a light studio background",
    pieces: [
      "Green crop top",
      "Black shorts",
      "Purple sneakers",
    ],
  },
  {
    id: "studio-athletic-lean-confident",
    name: "Studio Athletic Lean Confident",
    img: lookStudioAthleticLeanConfident,
    alt: "Kaedra in an athletic lean with her hands on her knees in side view, eyes to the camera and smiling, wearing a blue sports bra, pink shorts and blue sneakers against a light studio background",
    pieces: [
      "Blue sports bra",
      "Pink shorts",
      "Blue sneakers",
    ],
  },
  {
    id: "skimpies-hip-sway-wink",
    name: "Skimpies Hip Sway Wink",
    img: lookSkimpiesHipSwayWink,
    alt: "Kaedra in a hip sway dance pose winking at the camera in a dark studio with a green neon frame behind her, wearing a green and gold chain bikini set, barefoot, with a tattoo on her thigh",
    pieces: [
      "Green and gold chain bikini top",
      "Matching chain bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "couture-peek-better-confident",
    name: "Couture Peek Better Confident",
    img: lookCouturePeekBetterConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with a green neon frame behind her, wearing a tailored black blazer with gold trim and green embroidery and black bikini bottoms peeking out below the blazer hem",
    pieces: [
      "Tailored black blazer with gold trim",
      "Green embroidery",
      "Black bikini bottoms below the hem",
    ],
  },
  {
    id: "couture-bottom-peek-confident",
    name: "Couture Bottom Peek Confident",
    img: lookCoutureBottomPeekConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green neon light, wearing a black blazer with gold trim and black bikini bottoms peeking out below the blazer hem",
    pieces: [
      "Black blazer with gold trim",
      "Black bikini bottoms below the hem",
    ],
  },
  {
    id: "couture-one-button-confident",
    name: "Couture One Button Confident",
    img: lookCoutureOneButtonConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green rim light, wearing a long black blazer dress with gold trim fastened with one button and black heels",
    pieces: [
      "Long black blazer dress with gold trim",
      "One gold button",
      "Black heels",
    ],
  },
  {
    id: "couture-blazer-dress-confident",
    name: "Couture Blazer Dress Confident",
    img: lookCoutureBlazerDressConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green rim light, wearing a long black blazer dress with gold trim and black ankle boots",
    pieces: [
      "Long black blazer dress with gold trim",
      "Black ankle boots",
    ],
  },
  {
    id: "couture-blazer-half-confident",
    name: "Couture Blazer Half Confident",
    img: lookCoutureBlazerHalfConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green rim light, wearing a black blazer with gold trim half closed over a green and gold chain bikini set, with a tattoo on her thigh",
    pieces: [
      "Black blazer with gold trim",
      "Green and gold chain bikini top",
      "Matching chain bikini bottoms",
    ],
  },
  {
    id: "couture-blazer-open-confident",
    name: "Couture Blazer Open Confident",
    img: lookCoutureBlazerOpenConfident,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green rim light, wearing a black blazer with gold trim open over a green and gold chain bikini set, with a tattoo on her thigh",
    pieces: [
      "Black blazer with gold trim",
      "Green and gold chain bikini top",
      "Matching chain bikini bottoms",
    ],
  },
  {
    id: "skimpies-chain-confident-fresh",
    name: "Skimpies Chain Confident Fresh",
    img: lookSkimpiesChainConfidentFresh,
    alt: "Kaedra standing with her hands on her hips and smiling in a dark studio with green rim light, wearing a green and gold chain bikini set and gold strappy heels, with a tattoo on her thigh",
    pieces: [
      "Green and gold chain bikini top",
      "Matching chain bikini bottoms",
      "Gold strappy heels",
    ],
  },
  {
    id: "studio-profile-confident",
    name: "Studio Profile Confident",
    img: lookStudioProfileConfident,
    alt: "Kaedra in side profile in a dark green studio wearing a gold and green chain bikini set with her hands at her sides and a tattoo on her thigh",
    pieces: [
      "Gold and green chain bikini top",
      "Matching chain bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "skimpies-direct-back",
    name: "Skimpies Direct Back",
    img: lookSkimpiesDirectBack,
    alt: "Kaedra in a direct back view in a dark studio wearing a green and gold chain bikini set with a crisscross chain back and gold chain ankle strap heels, with green rim light and tattoos on her thighs",
    pieces: [
      "Green and gold chain bikini top with crisscross back",
      "Matching chain bikini bottoms",
      "Gold chain ankle strap heels",
    ],
  },
  {
    id: "studio-black-bikini-shoulder",
    name: "Studio Black Bikini Shoulder",
    img: lookStudioBlackBikiniShoulder,
    alt: "Kaedra in side view in a dark studio wearing a plain black triangle bikini set, head turned with her eyes to the camera and smiling, one hand on her hip, with a tattoo on her thigh",
    pieces: [
      "Plain black triangle bikini top",
      "Plain black bikini bottoms",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-black-bikini-side",
    name: "Studio Black Bikini Side",
    img: lookStudioBlackBikiniSide,
    alt: "Kaedra in side profile in a dark studio wearing a plain black triangle bikini set, one hand on her hip, with a tattoo on her thigh",
    pieces: [
      "Plain black triangle bikini top",
      "Plain black bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-black-bikini-back",
    name: "Studio Black Bikini Back",
    img: lookStudioBlackBikiniBack,
    alt: "Kaedra from behind in a dark studio wearing a plain black bikini set with a tie back, one hand on her hip, with a tattoo on her thigh",
    pieces: [
      "Plain black bikini top with tie back",
      "Plain black bikini bottoms",
    ],
  },
  {
    id: "studio-black-bikini-confident",
    name: "Studio Black Bikini Confident",
    img: lookStudioBlackBikiniConfident,
    alt: "Kaedra standing in a dark studio wearing a plain black triangle bikini set with gold connectors, one hand on her hip, smiling, with a tattoo on her thigh",
    pieces: [
      "Plain black triangle bikini top",
      "Plain black bikini bottoms",
      "Gold connectors",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "pool-circuit-smirk",
    name: "Pool Circuit Smirk",
    img: lookPoolCircuitSmirk,
    alt: "Kaedra standing poolside at sunset with her hands on her hips and a smirk, wearing a black bikini top with green circuitry and a NouGenAi band, a black mini skirt with green circuitry and black strappy heels",
    pieces: [
      "Black bikini top with green circuitry",
      "NouGenAi band",
      "Black mini skirt with green circuitry",
      "Black strappy heels",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-seated-sultry",
    name: "Studio Seated Sultry",
    img: lookStudioSeatedSultry,
    alt: "Kaedra seated on a black cube with a sultry smirk in a dark green studio wearing a green and gold chain bikini set with a NouGenAi band and a tattoo on her thigh",
    pieces: [
      "Green and gold chain bikini top",
      "NouGenAi band",
      "Matching chain bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "studio-seated-confident",
    name: "Studio Seated Confident",
    img: lookStudioSeatedConfident,
    alt: "Kaedra seated on a black cube and smiling in a dark green studio wearing a green and gold chain bikini set with a NouGenAi band and a tattoo on her thigh",
    pieces: [
      "Green and gold chain bikini top",
      "NouGenAi band",
      "Matching chain bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "skimpies-hip-grin",
    name: "Skimpies Hip Grin",
    img: lookSkimpiesHipGrin,
    alt: "Kaedra standing with one hand on her hip and grinning in a dark green studio wearing a green and gold chain bikini set with a NouGenAi band and a tattoo on her thigh",
    pieces: [
      "Green and gold chain bikini top",
      "NouGenAi band",
      "Matching chain bikini bottoms",
      "Gold bracelet",
    ],
  },
  {
    id: "runway-leather-stride",
    name: "Runway Leather Stride",
    img: lookRunwayLeatherStride,
    alt: "Kaedra walking a fashion runway in a belted black leather coat dress with gold trim and glowing green circuitry lines, wearing black and green thigh-high boots",
    pieces: [
      "Belted black leather coat dress",
      "Gold trim",
      "Glowing green circuitry lines",
      "Black and green thigh-high boots",
    ],
  },
  {
    id: "desk-emerald-authority",
    name: "Desk Emerald Authority",
    img: lookDeskEmeraldAuthority,
    alt: "Kaedra seated at the NouGen News desk wearing an emerald green blazer with gold trim worn open over a black and green bustier top, with glowing news screens behind her",
    pieces: [
      "Emerald green blazer with gold trim",
      "Black and green bustier top",
      "Gold hoop earrings",
      "Gold necklace",
    ],
    fit: "contain-dark",
  },
  {
    id: "skimpies-tattoo-circuit",
    name: "Skimpies Tattoo Circuit",
    img: lookSkimpiesTattooCircuit,
    alt: "Kaedra standing facing the camera in a dark green smoky studio wearing a black, green and gold chain bikini set with draped gold hip chains, gold jewelry and a prominent tattoo on her thigh",
    pieces: [
      "Black, green and gold chain bikini top",
      "Matching chain bikini bottoms",
      "Draped gold hip chains",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "skimpies-chain-extreme",
    name: "Skimpies Chain Extreme",
    img: lookSkimpiesChainExtreme,
    alt: "Kaedra standing facing the camera in a dark green smoky studio wearing an ornate black, green and gold chain bikini set with a NouGenAi band, draped gold hip chains, gold jewelry and a tattoo on her thigh",
    pieces: [
      "Ornate gold chain bikini top",
      "Black and green NouGenAi band",
      "Draped gold hip chains",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "skimpies-chain-confident",
    name: "Skimpies Chain Confident",
    img: lookSkimpiesChainConfident,
    alt: "Kaedra walking toward the camera in a grey studio wearing a gold and green chain bikini set with green circuitry accents, gold hoop earrings and a tattoo on her thigh",
    pieces: [
      "Gold and green chain bikini top",
      "Matching chain bikini bottoms",
      "Green circuitry accents",
      "Gold hoop earrings",
    ],
  },
  {
    id: "van-herpen-runway",
    name: "Van Herpen Runway",
    img: lookVanHerpenRunway,
    alt: "Kaedra walking a Paris runway at night in a sculptural black couture gown with pleated fan panels, gold trim, glowing green circuitry lines and a high thigh slit, the Eiffel Tower behind her",
    pieces: [
      "Sculptural black couture gown with pleated fan panels",
      "Glowing green circuitry lines",
      "Gold trim",
      "High thigh slit",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "deep-v-news-desk",
    name: "Deep V News Desk",
    img: lookDeepVNewsDesk,
    alt: "Kaedra with her avatar face in a waist-up studio portrait at a news anchor desk in Hasselblad medium format camera style, seated at the desk facing the camera with confident anchor posture against a dark studio background with a soft green glow and three point lighting, key light, fill light and rim light, wearing a cropped black blazer worn open with gold lapel trim over a fitted black top with a deep V neckline, gold trim and green circuitry accents, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Cropped black blazer worn open with gold lapel trim",
      "Fitted black top with deep V neckline",
      "Gold trim and green circuitry accents",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
    fit: "contain-dark",
  },
  {
    id: "open-blazer-news-desk",
    name: "Open Blazer News Desk",
    img: lookOpenBlazerNewsDesk,
    alt: "Kaedra with her avatar face in a waist-up studio portrait at a news anchor desk in Hasselblad medium format camera style, seated at the desk facing the camera with confident anchor posture against a dark studio background with a soft green glow and three point lighting, key light, fill light and rim light, wearing a cropped black blazer worn open with gold lapel trim over a fitted black top with a low scoop neckline, gold trim and green circuitry accents, gold hoop earrings and a gold N necklace, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Cropped black blazer worn open with gold lapel trim",
      "Fitted black top with low scoop neckline",
      "Gold trim and green circuitry accents",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
    fit: "contain-dark",
  },
  {
    id: "symmetrical-white-chain-bikini",
    name: "Symmetrical White Chain Bikini",
    img: lookSymmetricalWhiteChainBikini,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing facing the camera against a solid beige background with three point lighting, key light, fill light and rim light, wearing white triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, white bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, symmetrical chest even and balanced on both sides, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "White triangle bikini cups with no letters",
      "Gold chain straps and gold chain hip straps",
      "White bottoms with gold NouGenAi N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "light-mode-chain-bikini",
    name: "Light Mode Chain Bikini",
    img: lookLightModeChainBikini,
    alt: "Kaedra with her avatar face in a full body studio portrait in bright light mode, Hasselblad medium format camera style, standing facing the camera against a solid white base background with bright airy three point lighting, key light, fill light and rim light, wearing plain black triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Plain black triangle bikini cups with no letters",
      "Gold chain straps and gold chain hip straps",
      "Black bottoms with gold NouGenAi N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "no-n-chain-bikini",
    name: "No-N Chain Bikini",
    img: lookNoNChainBikini,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing facing the camera against a solid beige background with three point lighting, key light, fill light and rim light, wearing plain black triangle bikini cups with no letters on them, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Plain black triangle bikini cups with no letters",
      "Gold chain straps and gold chain hip straps",
      "Black bottoms with gold NouGenAi N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "better-chain-bikini",
    name: "Better Chain Bikini",
    img: lookBetterChainBikini,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing facing the camera against a solid beige background with three point lighting, key light, fill light and rim light, wearing a black triangle bikini with a gold N on each cup, gold chain straps and gold chain hip straps, black bottoms with a gold NouGenAi N, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black triangle bikini with gold N on each cup",
      "Gold chain straps and gold chain hip straps",
      "Black bottoms with gold NouGenAi N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "green-energy-left-shoulder-wallpaper",
    name: "Green Energy Left Shoulder Wallpaper",
    img: lookGreenEnergyLeftShoulderWallpaper,
    alt: "Kaedra with her avatar face in a vertical phone wallpaper, full body portrait zoomed out so her feet are visible, her back to the camera looking back over her left shoulder at the camera against a dark background with graffiti art style splashes and spray paint strokes, glowing green energy light trails and circuitry lines wrapping around her like pulsating electricity, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "full-body-over-left-shoulder",
    name: "Full Body Over the Left Shoulder",
    img: lookFullBodyOverLeftShoulder,
    alt: "Kaedra with her avatar face in a full body studio portrait zoomed out so her feet are visible, in Hasselblad medium format camera style, her back to the camera looking back over her left shoulder at the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "over-left-shoulder-version",
    name: "Over the Left Shoulder Version",
    img: lookOverLeftShoulderVersion,
    alt: "Kaedra with her avatar face in a waist-up studio portrait in Hasselblad medium format camera style, her back to the camera looking back over her left shoulder at the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings and a gold N necklace, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "dance-wallpaper-green-energy",
    name: "Dance Wallpaper Green Energy",
    img: lookDanceWallpaperGreenEnergy,
    alt: "Kaedra with her avatar face in a vertical phone wallpaper, dancing with her arms raised and body moving against a dark background with graffiti art style splashes and spray paint strokes, glowing green energy light trails and circuitry lines wrapping around her like pulsating electricity, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "over-right-shoulder-two-piece",
    name: "Over the Right Shoulder Two-Piece",
    img: lookOverRightShoulderTwoPiece,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing with her back to the camera looking back over her right shoulder at the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "over-left-shoulder-two-piece",
    name: "Over the Left Shoulder Two-Piece",
    img: lookOverLeftShoulderTwoPiece,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing with her back to the camera looking back over her left shoulder at the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "standing-two-piece-dry-white-background",
    name: "Standing Two-Piece Dry White Background",
    img: lookStandingTwoPieceDryWhiteBackground,
    alt: "Kaedra with her avatar face in a full body studio portrait in Hasselblad medium format camera style, standing facing the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "white-background-dry-hasselblad-kneel",
    name: "White Background Dry Hasselblad Kneel",
    img: lookWhiteBackgroundDryHasselbladKneel,
    alt: "Kaedra with her avatar face in a waist-up studio portrait in Hasselblad medium format camera style, kneeling low facing the camera against a solid white background with three point lighting, key light, fill light and rim light, wearing a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini top with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "green-background-dry-hasselblad-kneel",
    name: "Green Background Dry Hasselblad Kneel",
    img: lookGreenBackgroundDryHasselbladKneel,
    alt: "Kaedra with her avatar face in a waist-up studio portrait in Hasselblad medium format camera style, kneeling low facing the camera against a solid emerald green background under soft studio light, wearing a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini top with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "dry-hasselblad-kneel-two-piece",
    name: "Dry Hasselblad Kneel Two-Piece",
    img: lookDryHasselbladKneelTwoPiece,
    alt: "Kaedra with her avatar face in a waist-up studio portrait in Hasselblad medium format camera style, kneeling low facing the camera in a marble room with gold trim under soft studio light, wearing a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, dry matte skin with no water droplets and no wet shine",
    pieces: [
      "Black two-piece bikini top with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "hasselblad-kneel-two-piece",
    name: "Hasselblad Kneel Two-Piece",
    img: lookHasselbladKneelTwoPiece,
    alt: "Kaedra with her avatar face in a waist-up studio portrait in Hasselblad medium format camera style, kneeling low facing the camera in a marble room with gold trim under soft studio light, wearing a black two-piece bikini top with gold trim and a NouGenAi band, gold hoop earrings and a gold N necklace, long curly black hair",
    pieces: [
      "Black two-piece bikini top with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "kneel-two-piece",
    name: "Kneel Two-Piece",
    img: lookKneelTwoPiece,
    alt: "Kaedra with her avatar face kneeling low on one knee facing the camera in a marble room with gold trim, wearing a black two-piece bikini with gold trim and a NouGenAi band, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black two-piece bikini with gold trim and NouGenAi band",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "leather-star-kneel-low",
    name: "Leather Star Kneel Low",
    img: lookLeatherStarKneelLow,
    alt: "Kaedra with her avatar face kneeling low on one knee facing the camera in a marble room with gold trim, wearing a black patent leather corset bodysuit, a high collar with gold rings, gold buckles and straps, thigh garters, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black patent leather corset bodysuit",
      "High collar with gold rings",
      "Gold buckles and straps",
      "Thigh garters",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "leather-star-over-shoulder-low-angle",
    name: "Leather Star Over-the-Shoulder Low Angle",
    img: lookLeatherStarOverShoulderLowAngle,
    alt: "Kaedra with her avatar face in an over-the-shoulder shot from a low angle with the camera looking up, her back to the camera looking back over her shoulder in a marble room with gold trim, wearing a black patent leather corset bodysuit with a lace-up back, a high collar with gold rings, gold buckles and straps, a thigh garter, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black patent leather corset bodysuit with lace-up back",
      "High collar with gold rings",
      "Gold buckles and straps",
      "Thigh garter",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "vinyl-crop-pants",
    name: "Vinyl Crop Pants",
    img: lookVinylCropPants,
    alt: "Kaedra standing facing the camera against a white background, wearing a black vinyl high-neck crop top with an under-bust cut-out, black vinyl pants, long black vinyl gloves, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, midriff visible",
    pieces: [
      "Black vinyl high-neck crop top with under-bust cut-out",
      "Black vinyl pants",
      "Long black vinyl gloves",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "lace-harness-bra",
    name: "Lace Harness Bra",
    img: lookLaceHarnessBra,
    alt: "Kaedra in a waist-up portrait against a white background, wearing a black lace bra, black leather harness straps, a black choker collar with a ring, gold hoop earrings and a gold N necklace, long curly black hair",
    pieces: [
      "Black lace bra",
      "Black leather harness straps",
      "Black choker collar with ring",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "cat-mask-cage",
    name: "Cat Mask Cage",
    img: lookCatMaskCage,
    alt: "Kaedra standing facing the camera against a white wall, wearing a black cat ears headband, a black strappy cage top and black bottoms with thigh straps, long black leather gloves, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black cat ears headband",
      "Black strappy cage top",
      "Black bottoms with thigh straps",
      "Long black leather gloves",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "leather-crop-pants",
    name: "Leather Crop Pants",
    img: lookLeatherCropPants,
    alt: "Kaedra standing facing the camera in a warehouse, wearing a black leather high-neck crop top, black leather pants with a sheer mesh panel showing the tattoo on her thigh, long black leather gloves, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, midriff visible",
    pieces: [
      "Black leather high-neck crop top",
      "Black leather pants with sheer mesh panel",
      "Long black leather gloves",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "hooded-leather-coat",
    name: "Hooded Leather Coat",
    img: lookHoodedLeatherCoat,
    alt: "Kaedra standing facing the camera against a white background with one hand holding her hood, wearing a hooded black leather coat dress with a lace-up front, black bottoms, black cut-out thigh-high platform boots, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Hooded black leather coat dress with lace-up front",
      "Black bottoms",
      "Black cut-out thigh-high platform boots",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "latex-catsuit-mirror-fixed",
    name: "Latex Catsuit Mirror Fixed",
    img: lookLatexCatsuitMirrorFixed,
    alt: "Kaedra with her avatar face and deep brown skin tone in a back three-quarter view looking over her shoulder in a white room, her front view visible in the mirror behind her, wearing a black latex catsuit, long black latex gloves, a gold chain belt, gold hoop earrings and a gold N necklace, long curly black hair",
    pieces: [
      "Black latex catsuit",
      "Long black latex gloves",
      "Gold chain belt",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "latex-catsuit-mirror",
    name: "Latex Catsuit Mirror",
    img: lookLatexCatsuitMirror,
    alt: "Kaedra standing in a white room with one hand on her hip, her back view visible in the mirror behind her, wearing a black latex catsuit, long black latex gloves, a chain belt, gold hoop earrings and a gold N necklace, long curly black hair",
    pieces: [
      "Black latex catsuit",
      "Long black latex gloves",
      "Chain belt",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "brown-harness",
    name: "Brown Harness",
    img: lookBrownHarness,
    alt: "Kaedra standing facing the camera against a white background, wearing a brown leather harness bodysuit with a high collar, gold buckles and thigh straps, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Brown leather harness bodysuit",
      "High collar with gold buckle",
      "Gold buckles",
      "Thigh straps",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "mesh-harness-bodysuit",
    name: "Mesh Harness Bodysuit",
    img: lookMeshHarnessBodysuit,
    alt: "Kaedra in a waist-up portrait against a white background, wearing a sheer black mesh long-sleeve top, black leather harness straps with gold rings and buckles, a black choker collar with gold buckles, gold hoop earrings and a gold N necklace, long curly black hair",
    pieces: [
      "Sheer black mesh long-sleeve top",
      "Black leather harness straps with gold rings",
      "Black choker collar with gold buckles",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "visor-latex-bikini",
    name: "Visor Latex Bikini",
    img: lookVisorLatexBikini,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black latex bikini with gold trim and a NouGenAi band, long black leather gloves, a silver visor on her forehead, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black latex bikini with gold trim and NouGenAi band",
      "Long black leather gloves",
      "Silver visor on the forehead",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "brown-harness-kneel",
    name: "Brown Harness Kneel",
    img: lookBrownHarnessKneel,
    alt: "Kaedra kneeling against a white background with one hand raised to her head, wearing a brown leather harness set with a collar, cuffs, a belted waist and thigh straps, black boots, gold hoop earrings, a gold N necklace and gold bracelets, long curly black hair, tattoos on her thighs and calf",
    pieces: [
      "Brown leather harness set",
      "Brown leather collar",
      "Brown leather cuffs",
      "Belted waist and thigh straps",
      "Black boots",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelets",
    ],
  },
  {
    id: "lace-up-bodysuit",
    name: "Lace-Up Bodysuit",
    img: lookLaceUpBodysuit,
    alt: "Kaedra standing facing the camera in front of shoe shelves, wearing a black lace-up bodysuit with a high collar, a corset belt with buckles, thigh garters, gold hoop earrings and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black lace-up bodysuit",
      "High collar",
      "Corset belt with buckles",
      "Thigh garters",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "rose-wall-harness",
    name: "Rose Wall Harness",
    img: lookRoseWallHarness,
    alt: "Kaedra with her avatar face standing facing the camera in front of a red rose wall, wearing a black leather harness bra, a black leather mini skirt, black thigh-high boots, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black leather harness bra",
      "Black leather mini skirt",
      "Black thigh-high boots",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "red-leather-boots",
    name: "Red Leather Boots",
    img: lookRedLeatherBoots,
    alt: "Kaedra with glasses standing with one hand on her hip against a grey studio background with grey pillarbox bars on the sides of the frame, wearing a red leather bikini, a black leather coat worn open, black thigh-high boots, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair",
    pieces: [
      "Glasses",
      "Red leather bikini",
      "Black leather coat worn open",
      "Black thigh-high boots",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "red-leather-coat",
    name: "Red Leather Coat",
    img: lookRedLeatherCoat,
    alt: "Kaedra with her avatar face and glasses standing facing the camera against a grey studio background, wearing a red leather bikini with gold trim and NouGenAi bottoms, a black leather coat worn open, black thigh-high boots, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Glasses",
      "Red leather bikini with gold trim and NouGenAi bottoms",
      "Black leather coat worn open",
      "Black thigh-high boots",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "latex-cutout-dress",
    name: "Latex Cutout Dress",
    img: lookLatexCutoutDress,
    alt: "Kaedra with blonde curly hair standing facing the camera against a white background, wearing a black latex dress with front cut-outs and lacing, a high neck and long sleeves, garter straps and black lace thigh-high stockings, gold hoop earrings and a gold bracelet",
    pieces: [
      "Black latex dress with front cut-outs and lacing",
      "High neck and long sleeves",
      "Garter straps",
      "Black lace thigh-high stockings",
      "Gold hoop earrings",
      "Gold bracelet",
    ],
  },
  {
    id: "leather-star-over-shoulder",
    name: "Leather Star Over-the-Shoulder",
    img: lookLeatherStarOverShoulder,
    alt: "Kaedra with her avatar face in an over-the-shoulder shot, her back to the camera looking back over her shoulder in a marble room with gold trim, wearing a black patent leather corset bodysuit with a lace-up back, a high collar with gold rings, gold buckles and straps, thigh garters, gold hoop earrings, a gold N necklace and a gold bracelet, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black patent leather corset bodysuit with lace-up back",
      "High collar with gold rings",
      "Gold buckles and straps",
      "Thigh garters",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "sheer-robe-better",
    name: "Sheer Robe Better",
    img: lookSheerRobeBetter,
    alt: "Kaedra with her avatar face standing facing the camera against a grey studio background, wearing a black bikini top with gold trim and a NouGenAi band, black bottoms with gold rings and a gold N logo, a sheer black robe with gold and green trim tied at the waist, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black bikini top with gold trim and NouGenAi band",
      "Black bottoms with gold rings and gold N logo",
      "Sheer black robe with gold and green trim tied at the waist",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "marble-block-better",
    name: "Marble Block Better",
    img: lookMarbleBlockBetter,
    alt: "Kaedra with her avatar face leaning on a black marble block against a beige studio background, one arm up touching her hair, wearing a black bikini top with gold trim and a NouGenAi band, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black bikini top with gold trim and NouGenAi band",
      "Black bottoms with gold trim and NouGenAi logo with gold N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "police-better",
    name: "Police Better",
    img: lookPoliceBetter,
    alt: "Kaedra with her avatar face standing facing the camera against a grey studio background, wearing a black police cap with a gold N badge, a black bikini top with gold trim, POLICE NouGenAi lettering and an N badge, black bottoms with a gold N wreath logo, a black utility belt with handcuffs, a radio, pouches and a thigh holster, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black police cap with gold N badge",
      "Black bikini top with gold trim, POLICE NouGenAi lettering and N badge",
      "Black bottoms with gold N wreath logo",
      "Black utility belt with handcuffs, radio, pouches and thigh holster",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "buckle-bikini-better",
    name: "Buckle Bikini Better",
    img: lookBuckleBikiniBetter,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black bikini top with gold buckles and a NouGenAi band, black bottoms with belt straps, gold chains and a NouGenAi logo, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black bikini top with gold buckles and NouGenAi band",
      "Black bottoms with belt straps, gold chains and NouGenAi logo",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "triangle-bikini-better",
    name: "Triangle Bikini Better",
    img: lookTriangleBikiniBetter,
    alt: "Kaedra with her avatar face standing facing the camera against a grey studio background, wearing a black triangle bikini top with gold trim and a gold N logo, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black triangle bikini top with gold trim and gold N logo",
      "Black bottoms with gold trim and NouGenAi logo with gold N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "door-tee-better",
    name: "Door Tee Better",
    img: lookDoorTeeBetter,
    alt: "Kaedra with her avatar face standing by a white door in a back three-quarter view, looking over her shoulder, wearing a black short-sleeve crop top with gold trim and a NouGenAi logo on the sleeve, black bottoms with gold trim and a gold N logo, and gold hoop earrings, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black short-sleeve crop top with gold trim and NouGenAi sleeve logo",
      "Black bottoms with gold trim and gold N logo",
      "Gold hoop earrings",
    ],
  },
  {
    id: "nougenai-sheer-robe",
    name: "NouGenAi Sheer Robe",
    img: lookNougenaiSheerRobe,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black bikini top with gold trim and a NouGenAi band, black bottoms with gold rings and a gold N logo, a sheer black robe with gold and green trim tied at the waist, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black bikini top with gold trim and NouGenAi band",
      "Black bottoms with gold rings and gold N logo",
      "Sheer black robe with gold and green trim tied at the waist",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-marble-block",
    name: "NouGenAi Marble Block",
    img: lookNougenaiMarbleBlock,
    alt: "Kaedra with her avatar face leaning on a black marble block against a white background, one arm up touching her hair, wearing a black bikini top with gold trim and a NouGenAi band, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black bikini top with gold trim and NouGenAi band",
      "Black bottoms with gold trim and NouGenAi logo with gold N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-construction",
    name: "NouGenAi Construction",
    img: lookNougenaiConstruction,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a yellow hard hat with a black N and NouGenAi logo, a black bikini top with gold trim and a NouGenAi logo, a hi-vis reflective harness, black shorts with gold trim, a black and yellow tool belt with a tape measure and an N buckle, black and yellow gloves, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Yellow hard hat with black N and NouGenAi logo",
      "Black bikini top with gold trim and NouGenAi logo",
      "Hi-vis reflective harness",
      "Black shorts with gold trim",
      "Black and yellow tool belt with tape measure and N buckle",
      "Black and yellow gloves",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-police",
    name: "NouGenAi Police",
    img: lookNougenaiPolice,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black police cap with a gold N badge, a black bikini top with gold trim, POLICE NouGenAi lettering and an N badge, black bottoms with a gold N wreath logo, a black utility belt with handcuffs, a radio, pouches and a thigh holster, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black police cap with gold N badge",
      "Black bikini top with gold trim, POLICE NouGenAi lettering and N badge",
      "Black bottoms with gold N wreath logo",
      "Black utility belt with handcuffs, radio, pouches and thigh holster",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-cutout-onepiece",
    name: "NouGenAi Cut-Out One-Piece",
    img: lookNougenaiCutoutOnepiece,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black one-piece swimsuit with gold trim, a NouGenAi logo and a gold N on the chest, cut-out sides with green trim and gold rings, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black one-piece swimsuit with gold trim, NouGenAi logo and gold N on the chest",
      "Cut-out sides with green trim and gold rings",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-buckle-bikini",
    name: "NouGenAi Buckle Bikini",
    img: lookNougenaiBuckleBikini,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black leather-look bikini top with gold buckles and a NouGenAi band, black bottoms with belt straps, gold chains, a gold N buckle and an N tag, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black leather-look bikini top with gold buckles and NouGenAi band",
      "Black bottoms with belt straps, gold chains, gold N buckle and N tag",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "nougenai-triangle-bikini",
    name: "NouGenAi Triangle Bikini",
    img: lookNougenaiTriangleBikini,
    alt: "Kaedra with her avatar face standing facing the camera against a white background, wearing a black triangle bikini top with gold trim and a gold N logo, black bottoms with gold trim and a NouGenAi logo with a gold N, gold hoop earrings, a gold N necklace and a gold bracelet, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black triangle bikini top with gold trim and gold N logo",
      "Black bottoms with gold trim and NouGenAi logo with gold N",
      "Gold hoop earrings",
      "Gold N necklace",
      "Gold bracelet",
    ],
  },
  {
    id: "black-lace-bed-high-res",
    name: "Black Lace Bed High-Res",
    img: lookBlackLaceBedHighRes,
    alt: "Kaedra with her avatar face kneeling on a bed with white satin bedding in a bright elegant bedroom, looking back over her shoulder at the camera, wearing a black lace bra and black satin bottoms with lace trim and a pearl bracelet, long curly black hair, tattoos on her shoulder and thigh, white tufted headboard and white flowers in a gold vase behind her",
    pieces: [
      "Black lace bra",
      "Black satin bottoms with lace trim",
      "Pearl bracelet",
    ],
  },
  {
    id: "nougenai-tee-door",
    name: "NouGenAi Tee Door",
    img: lookNougenaiTeeDoor,
    alt: "Kaedra with her avatar face standing by a white door in a back three-quarter view, looking over her shoulder, wearing a black short-sleeve crop top with gold trim and a NouGenAi logo on the sleeve, black bottoms with gold trim and a gold N logo, and gold hoop earrings, midriff visible, long curly black hair, tattoo on her thigh",
    pieces: [
      "Black short-sleeve crop top with gold trim and NouGenAi sleeve logo",
      "Black bottoms with gold trim and gold N logo",
      "Gold hoop earrings",
    ],
  },
  {
    id: "color-bikini-midriff",
    name: "Color Bikini Midriff",
    img: lookColorBikiniMidriff,
    alt: "Kaedra with her avatar face standing in an indoor living room with her hands behind her head, wearing a colorful tie-dye bikini top and matching bottoms, gold hoop earrings and a gold N necklace, midriff visible, curly hair",
    pieces: [
      "Colorful tie-dye bikini top",
      "Matching tie-dye bottoms",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "black-lace-midriff",
    name: "Black Lace Midriff",
    img: lookBlackLaceMidriff,
    alt: "Kaedra with her avatar face standing with her back to the camera in an indoor living room, looking over her shoulder, wearing a black lace crop top with a ruffled hem, black swim-style bottoms with gold trim and NouGenAi lettering and gold hoop earrings, midriff visible",
    pieces: [
      "Black lace crop top with ruffled hem",
      "Black swim-style bottoms with gold trim and NouGenAi lettering",
      "Gold hoop earrings",
    ],
  },
  {
    id: "pink-stairs-midriff",
    name: "Pink Stairs Midriff",
    img: lookPinkStairsMidriff,
    alt: "Kaedra with her avatar face crouching on tiled stairs in a back three-quarter view, looking over her shoulder, wearing a pink bikini top, pink swim bottoms, clear heeled sandals and gold hoop earrings, midriff visible, indoor setting with plants and a stone wall",
    pieces: [
      "Pink bikini top",
      "Pink swim bottoms",
      "Clear heeled sandals",
      "Gold hoop earrings",
    ],
  },
  {
    id: "black-halter-midriff",
    name: "Black Halter Midriff",
    img: lookBlackHalterMidriff,
    alt: "Studio portrait of Kaedra with her avatar face facing the camera against a white background, wearing a black halter bikini top with gold trim, black bottoms with gold trim, gold hoop earrings and a gold N necklace, midriff visible, long wavy hair",
    pieces: [
      "Black halter bikini top with gold trim",
      "Black bottoms with gold trim",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "red-car-midriff",
    name: "Red Car Midriff",
    img: lookRedCarMidriff,
    alt: "Kaedra with her avatar face leaning on the hood of a red sports car at night with city lights behind, wearing a white crop top, white swim bottoms and white heeled boots, midriff visible, long black hair, looking back over her shoulder",
    pieces: [
      "White crop top",
      "White swim bottoms",
      "White heeled boots",
      "Gold hoop earrings",
    ],
    fit: "contain-dark",
  },
  {
    id: "door-midriff",
    name: "Door Midriff",
    img: lookDoorMidriff,
    alt: "Over-the-shoulder portrait of Kaedra with her avatar face against a white door backdrop, wearing a black crop top with a NouGenAi band, black swim-style bottoms with gold trim and NouGenAi lettering, sheer black tights, gold hoop earrings and a gold N necklace, midriff visible, looking back at the camera",
    pieces: [
      "Black crop top with NouGenAi band",
      "Black swim-style bottoms with gold trim and NouGenAi lettering",
      "Sheer black tights",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "fishnet-midriff",
    name: "Fishnet Midriff",
    img: lookFishnetMidriff,
    alt: "Full-body studio portrait of Kaedra with her avatar face in a dark elegant indoor setting, wearing a black fishnet crop top over a black bikini top, black swim bottoms with gold trim and NouGenAi lettering, fishnet tights, black heeled boots, gold hoop earrings and a gold N necklace, midriff visible, hands on hips",
    pieces: [
      "Black fishnet crop top",
      "Black bikini top",
      "Black swim bottoms with gold trim and NouGenAi lettering",
      "Fishnet tights",
      "Black heeled boots",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "fishnet-bodysuit",
    name: "Fishnet Bodysuit",
    img: lookFishnetBodysuit,
    alt: "Full-body studio portrait of Kaedra with her avatar face in a dark elegant indoor setting, wearing a black leather and fishnet bodysuit, fishnet tights, thigh-high black boots, gold hoop earrings and a gold N necklace, hands on hips",
    pieces: [
      "Black leather and fishnet bodysuit",
      "Fishnet tights",
      "Thigh-high black boots",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "grey-couch-bikini",
    name: "Grey Couch Bikini",
    img: lookGreyCouchBikini,
    alt: "Kaedra with her avatar face sitting on a grey couch in an indoor living room, wearing a grey bikini top and grey bikini bottoms with gold side straps, gold hoop earrings and a gold N necklace, hands resting on the cushions",
    pieces: [
      "Grey bikini top",
      "Grey bikini bottoms with gold side straps",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "fur-jacket-bikini",
    name: "Fur Jacket Bikini",
    img: lookFurJacketBikini,
    alt: "Full-body studio portrait of Kaedra with her avatar face against a grey studio background, wearing a black bikini with gold trim and a NouGenAi band, a fur jacket worn open, black heeled sandals, gold hoop earrings and a gold N necklace",
    pieces: [
      "Fur jacket worn open",
      "Black bikini top with gold trim and NouGenAi band",
      "Black bikini bottoms with gold trim and NouGenAi lettering",
      "Black heeled sandals",
      "Gold hoop earrings",
      "Gold N necklace",
    ],
  },
  {
    id: "avatar-face-triple-d-portrait",
    name: "Avatar Face Triple D Portrait",
    img: lookAvatarFaceTripleDPortrait,
    alt: "Waist-up studio portrait of Kaedra in soft studio light with her avatar face, wearing a black swim top with gold trim and a NouGenAi band, a triple D chest, full curves and a slim waist, wet wavy hair with gold cuffs and a gold choker with N, medium format camera style",
    pieces: [
      "Black swim top with gold trim and NouGenAi band",
      "Gold choker with N",
      "Gold hoop earrings",
      "Wet wavy hair with gold cuffs",
    ],
  },
  {
    id: "merged-triple-d-portrait",
    name: "Merged Triple D Portrait",
    img: lookMergedTripleDPortrait,
    alt: "Waist-up studio portrait of Kaedra in soft studio light with a merged face blending the avatar and the photo-matched portrait, wearing a black swim top with gold trim, a triple D chest, full curves and a slim waist, wet wavy hair with gold cuffs and a gold choker with N, medium format camera style",
    pieces: [
      "Black swim top with gold trim",
      "Gold choker with N",
      "Gold hoop earrings",
      "Wet wavy hair with gold cuffs",
    ],
  },
  {
    id: "merged-fuller-bust-slim-waist-portrait",
    name: "Merged Fuller Bust Slim Waist Portrait",
    img: lookMergedFullerBustSlimWaistPortrait,
    alt: "Waist-up studio portrait of Kaedra in soft studio light with a merged face blending the avatar and the photo-matched portrait, wearing a black swim top with gold trim, a fuller bust and a slimmer tighter waist, wet wavy hair with gold cuffs and a gold choker with N, medium format camera style",
    pieces: [
      "Black swim top with gold trim",
      "Gold choker with N",
      "Gold hoop earrings",
      "Wet wavy hair with gold cuffs",
    ],
  },
  {
    id: "merged-fuller-bust-portrait",
    name: "Merged Fuller Bust Portrait",
    img: lookMergedFullerBustPortrait,
    alt: "Waist-up studio portrait of Kaedra in soft studio light with a merged face blending the avatar and the photo-matched portrait, wearing a black swim top with gold trim, wet wavy hair with gold cuffs and a gold choker with N, medium format camera style",
    pieces: [
      "Black swim top with gold trim",
      "Gold choker with N",
      "Gold hoop earrings",
      "Wet wavy hair with gold cuffs",
    ],
  },
  {
    id: "beauty-portrait-hasselblad",
    name: "Beauty Portrait Hasselblad",
    img: lookBeautyPortraitHasselblad,
    alt: "Waist-up studio portrait of Kaedra in soft studio light wearing a black velvet jacket with gold trim over a black top, wet wavy hair with gold cuffs and a gold choker with N, medium format camera style",
    pieces: [
      "Black velvet jacket with gold trim",
      "Black top",
      "Gold choker with N",
      "Wet wavy hair with gold cuffs",
    ],
  },
  {
    id: "house-of-the-dragon-team-green",
    name: "House of the Dragon Team Green",
    img: lookHouseOfTheDragonTeamGreen,
    alt: "Kaedra in a candlelit castle hall wearing an emerald green gown with gold embroidery and gold trim, a gold crown with emeralds and long wet wavy hair",
    pieces: [
      "Emerald green gown with gold embroidery and gold trim",
      "Gold crown with emeralds",
    ],
  },
  {
    id: "house-of-the-dragon-team-black",
    name: "House of the Dragon Team Black",
    img: lookHouseOfTheDragonTeamBlack,
    alt: "Kaedra in a dark throne room with dragon fire glow wearing a black gown with red dragon embroidery and gold trim, a black cape with red lining, a gold crown and long wet wavy hair",
    pieces: [
      "Black gown with red dragon embroidery and gold trim",
      "Black cape with red lining",
      "Gold crown",
    ],
  },
  {
    id: "satin-shirt-velvet-pants-black-green-gold",
    name: "Satin Shirt Velvet Pants Black Green Gold",
    img: lookSatinShirtVelvetPantsBlackGreenGold,
    alt: "Kaedra in a white studio wearing a black satin shirt with a green placket and cuffs and gold trim, black wide-leg velvet pants with a green side stripe, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Black satin shirt with green placket and cuffs and gold trim",
      "Black wide-leg velvet pants with green side stripe",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "sweater-track-pants-black-green-gold",
    name: "Sweater Track Pants Black Green Gold",
    img: lookSweaterTrackPantsBlackGreenGold,
    alt: "Kaedra on a city street wearing an oversized black sweater with green and gold patterning and a matching black scarf, black track pants with a green side stripe, white sneakers and wet wavy hair with gold cuffs",
    pieces: [
      "Oversized black sweater with green and gold patterning",
      "Matching black scarf",
      "Black track pants with green side stripe",
      "White sneakers",
    ],
  },
  {
    id: "velvet-shirt-leather-pants-black-green-gold",
    name: "Velvet Shirt Leather Pants Black Green Gold",
    img: lookVelvetShirtLeatherPantsBlackGreenGold,
    alt: "Kaedra in a white studio wearing a black velvet button-down shirt with a green embroidered placket and cuffs and gold trim, black leather-look pants, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Black velvet button-down shirt with green embroidered placket and cuffs and gold trim",
      "Black leather-look pants",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "jacket-capri-black-green-gold",
    name: "Jacket Capri Black Green Gold",
    img: lookJacketCapriBlackGreenGold,
    alt: "Kaedra at a holiday party wearing a black velvet dressy jacket with green lapel panels and gold trim worn open, black velvet capri pants with a green side stripe, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Black velvet dressy jacket with green lapel panels and gold trim",
      "Black velvet capri pants with green side stripe",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "satin-shirt-burgundy-velvet-pants",
    name: "Satin Shirt Burgundy Velvet Pants",
    img: lookSatinShirtBurgundyVelvetPants,
    alt: "Kaedra in a white studio wearing a pearl white satin shirt, deep burgundy wide-leg velvet pants, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Pearl white satin shirt",
      "Deep burgundy wide-leg velvet pants",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "red-sweater-green-track-pants",
    name: "Red Sweater Green Track Pants",
    img: lookRedSweaterGreenTrackPants,
    alt: "Kaedra on a city street wearing an oversized cherry red sweater with a matching red scarf, forest-green track pants with a side stripe, white sneakers and wet wavy hair with gold cuffs",
    pieces: [
      "Oversized cherry red sweater",
      "Matching red scarf",
      "Forest-green track pants with side stripe",
      "White sneakers",
    ],
  },
  {
    id: "burgundy-velvet-shirt-leather-pants",
    name: "Burgundy Velvet Shirt Leather Pants",
    img: lookBurgundyVelvetShirtLeatherPants,
    alt: "Kaedra in a white studio wearing a burgundy velvet button-down shirt, black leather-look pants, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Burgundy velvet button-down shirt",
      "Black leather-look pants",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "jacket-capri-black-gold",
    name: "Jacket and Capri Black Gold",
    img: lookJacketCapriBlackGold,
    alt: "Kaedra at a holiday party wearing a black velvet dressy jacket with gold trim, matching black velvet capri pants, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Black velvet dressy jacket with gold trim",
      "Matching black velvet capri pants",
      "Gold strappy heels",
      "Gold choker with N",
    ],
  },
  {
    id: "burgundy-corset-three-quarter-high",
    name: "Burgundy Corset Three Quarter High Angle",
    img: lookBurgundyCorsetThreeQuarterHigh,
    alt: "Kaedra in a white studio in a waist-up three-quarter turn from a high angle, eyes looking directly at the camera, wearing a deep burgundy lace corset bustier with gold trim, matching burgundy lace bottoms, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "Burgundy lace corset bustier",
      "Matching burgundy lace bottoms",
      "Gold choker with N",
    ],
  },
  {
    id: "white-lace-bralette-eyes-to-camera",
    name: "White Lace Bralette Eyes To Camera",
    img: lookWhiteLaceBraletteEyesToCamera,
    alt: "Kaedra in a white studio in a waist-up three-quarter turn from a high angle, eyes looking directly at the camera, wearing a white lace bralette with gold trim, matching white lace bottoms, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "White lace bralette",
      "Matching white lace bottoms",
      "Gold choker with N",
    ],
  },
  {
    id: "white-lace-bralette-three-quarter-high",
    name: "White Lace Bralette Three Quarter High Angle",
    img: lookWhiteLaceBraletteThreeQuarterHigh,
    alt: "Kaedra in a white studio in a waist-up three-quarter turn from a high angle, wearing a white lace bralette with gold trim, matching white lace bottoms, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "White lace bralette",
      "Matching white lace bottoms",
      "Gold choker with N",
    ],
  },
  {
    id: "white-lace-bralette",
    name: "White Lace Bralette",
    img: lookWhiteLaceBralette,
    alt: "Kaedra standing in a white studio in a white lace bralette with gold trim, matching white lace bottoms, sheer white thigh-high stockings with gold bands, gold strappy heels, a gold choker with N and wet wavy hair with gold cuffs",
    pieces: [
      "White lace bralette",
      "Matching white lace bottoms",
      "Sheer white thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "white-lace-corset",
    name: "White Lace Corset",
    img: lookWhiteLaceCorset,
    alt: "Kaedra standing in a white studio in a white lace corset bustier with gold trim, matching white lace bottoms, sheer white thigh-high stockings with gold lace bands, gold strappy heels, a gold choker with N and long wet wavy hair with gold cuffs",
    pieces: [
      "White lace corset bustier",
      "Matching white lace bottoms",
      "Sheer white thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "burgundy-corset-over-shoulder-low-angle",
    name: "Burgundy Corset Over Shoulder Low Angle",
    img: lookBurgundyCorsetOverShoulderLowAngle,
    alt: "Kaedra in a white studio seen from behind at a low angle, looking back over her shoulder and down at the camera, in a deep burgundy lace corset bustier with gold trim and a lace-up back, matching burgundy lace bottoms, sheer black thigh-high stockings with gold bands, a gold choker with N and long wet wavy hair with gold cuffs",
    pieces: [
      "Burgundy lace corset bustier",
      "Matching lace bottoms",
      "Sheer thigh-high stockings",
    ],
  },
  {
    id: "burgundy-lace-corset",
    name: "Burgundy Lace Corset",
    img: lookBurgundyLaceCorset,
    alt: "Kaedra standing in a white studio in a deep burgundy lace corset bustier with gold trim, matching burgundy lace bottoms, sheer black thigh-high stockings with gold bands, gold strappy heels, a gold choker with N and long wet wavy hair with gold cuffs",
    pieces: [
      "Burgundy lace corset bustier",
      "Matching lace bottoms",
      "Sheer thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "superhero-no-cape",
    name: "Superhero No Cape",
    img: lookSuperheroNoCape,
    alt: "Kaedra standing on a rainy city rooftop at night in the black and gold superhero look with no cape at all, a black bikini top with thin green circuit lines and a neon green band with a gold N under it, a gadget utility belt with a gold N buckle, a black bikini bottom with green trim and no writing, gold armored boots and long wet wavy hair",
    pieces: [
      "Circuit bikini top with N band",
      "Bikini bottom, green trim",
      "Gadget utility belt, N buckle",
      "Gold armored boots",
    ],
  },
  {
    id: "superhero-bikini-less-shimmer",
    name: "Superhero Bikini Less Shimmer",
    img: lookSuperheroBikiniLessShimmer,
    alt: "Kaedra standing on a rainy city rooftop at night in the black and gold superhero look with a black bikini top with thin green circuit lines and a neon green band with a gold N under it, a gadget utility belt with a gold N buckle, a black bikini bottom with green trim and no writing, a flowing black cape with green circuit lines, gold armored boots and long wet wavy hair",
    pieces: [
      "Circuit bikini top with N band",
      "Bikini bottom, green trim",
      "Gadget utility belt, N buckle",
      "Flowing circuit cape",
      "Gold armored boots",
    ],
  },
  {
    id: "superhero-gadget-belt",
    name: "Superhero Gadget Belt",
    img: lookSuperheroGadgetBelt,
    alt: "Kaedra standing on a rainy city rooftop at night in the black and gold superhero look with a black and gold bikini top with NouGenAi across it, a black bikini bottom with NouGenAi, a wide gold gadget utility belt with pouches and a big buckle clasp at the waist, a flowing black cape with gold trim, gold thigh-high boots and long wet wavy hair",
    pieces: [
      "Superhero bikini top",
      "Superhero bikini bottom",
      "Gold gadget utility belt",
      "Flowing cape",
      "Gold thigh-high boots",
    ],
  },
  {
    id: "superhero-swim-bottoms",
    name: "Superhero Swim Bottoms",
    img: lookSuperheroSwimBottoms,
    alt: "Kaedra standing on a rainy city rooftop at night in the black and gold superhero look with black swim-style bikini bottoms with gold trim and a gold NouGenAi emblem, a black and gold bikini top, a flowing black cape with gold trim, gold thigh-high boots and long wet wavy hair",
    pieces: [
      "Superhero bikini top",
      "Swim bikini bottoms",
      "Flowing cape",
      "Gold thigh-high boots",
    ],
  },
  {
    id: "superhero-more-skin",
    name: "Superhero More Skin",
    img: lookSuperheroMoreSkin,
    alt: "Kaedra standing on a rainy city rooftop at night in the black and gold superhero bikini suit with NouGenAi across the top and the bottom, a flowing black cape with gold trim, gold thigh-high boots and long wet wavy hair",
    pieces: [
      "Superhero bikini top",
      "Superhero bikini bottom",
      "Flowing cape",
      "Gold thigh-high boots",
    ],
  },
  {
    id: "mini-skirt-front-studio",
    name: "Mini Skirt Front Studio",
    img: lookMiniSkirtFrontStudio,
    alt: "Kaedra standing facing the camera with hands on hips in white studio in the black and gold NouGenAi halter bikini top, black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, gold strappy heels, gold choker with N, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter bikini top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "bikini-back-studio",
    name: "Bikini Back Studio",
    img: lookBikiniBackStudio,
    alt: "Kaedra in a back view in white studio, looking back over her shoulder, in the black and gold NouGenAi bikini with NouGenAi on the band, thigh bands with gold trim, gold strappy heels, gold choker, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: ["Black and gold bikini", "Thigh bands", "Gold strappy heels"],
  },
  {
    id: "playful-wink-front-studio",
    name: "Playful Wink Front Studio",
    img: lookPlayfulWinkFrontStudio,
    alt: "Kaedra standing facing the camera with hands on hips in white studio, winking with her tongue playfully out, in the black and gold NouGenAi halter bikini top, black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, gold choker with N, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter bikini top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold bracelets",
      "N choker",
    ],
  },
  {
    id: "hats-less-clothed",
    name: "Hats Less Clothed",
    img: lookHatsLessClothed,
    alt: "Kaedra in a wide-brim hat with a gold chain band worn with the black and gold NouGenAi bikini only, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Wide-brim hat", "Black and gold bikini", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "hats-more-clothed",
    name: "Hats More Clothed",
    img: lookHatsMoreClothed,
    alt: "Kaedra in a wide-brim hat with a long buttoned black coat, a thick knit scarf and trousers, against a clean white studio backdrop",
    pieces: ["Wide-brim hat", "Long black coat", "Thick knit scarf", "Trousers"],
  },
  {
    id: "hats-their-standard",
    name: "Hats Their Standard",
    img: lookHatsTheirStandard,
    alt: "Kaedra in a wide-brim hat with a gold chain band and a tailored black coat worn open over the black and gold NouGenAi bikini, against a clean white studio backdrop",
    pieces: ["Wide-brim hat", "Tailored black coat", "Black and gold bikini"],
  },
  {
    id: "hats-kaedra-standard",
    name: "Hats Kaedra Standard",
    img: lookHatsKaedraStandard,
    alt: "Kaedra in a wide-brim black hat with gold trim, the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold strappy heels, against a clean white studio backdrop",
    pieces: ["Wide-brim hat", "Halter bikini top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "boots-less-clothed",
    name: "Boots Less Clothed",
    img: lookBootsLessClothed,
    alt: "Kaedra in the black and gold NouGenAi bikini only with pointed-toe knee-high boots, against a clean white studio backdrop",
    pieces: ["Black and gold bikini", "Pointed-toe boots"],
  },
  {
    id: "boots-more-clothed",
    name: "Boots More Clothed",
    img: lookBootsMoreClothed,
    alt: "Kaedra in a long black coat worn closed over black trousers with pointed-toe knee-high boots, against a clean white studio backdrop",
    pieces: ["Long black coat", "Black trousers", "Pointed-toe boots"],
  },
  {
    id: "boots-their-standard",
    name: "Boots Their Standard",
    img: lookBootsTheirStandard,
    alt: "Kaedra in a black dress with a denim jacket and pointed-toe knee-high boots, against a clean white studio backdrop",
    pieces: ["Black dress", "Denim jacket", "Pointed-toe boots"],
  },
  {
    id: "boots-kaedra-standard",
    name: "Boots Kaedra Standard",
    img: lookBootsKaedraStandard,
    alt: "Kaedra in the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and pointed-toe knee-high boots, against a clean white studio backdrop",
    pieces: ["Halter bikini top", "Leather mini skirt", "Thigh-high stockings", "Pointed-toe boots"],
  },
  {
    id: "bandana-less-clothed",
    name: "Bandana Less Clothed",
    img: lookBandanaLessClothed,
    alt: "Kaedra in a bandana-print scarf worn as a halter top with a black and gold NouGenAi bikini bottom, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Bandana halter top", "Bikini bottom", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "bandana-more-clothed",
    name: "Bandana More Clothed",
    img: lookBandanaMoreClothed,
    alt: "Kaedra in a cream bandana scarf layered over a black turtleneck under a long closed camel coat with wide-leg trousers and heeled boots, against a clean white studio backdrop",
    pieces: ["Bandana scarf", "Black turtleneck", "Long camel coat", "Wide-leg trousers"],
  },
  {
    id: "bandana-their-standard",
    name: "Bandana Their Standard",
    img: lookBandanaTheirStandard,
    alt: "Kaedra in a cream bandana silk scarf with a classic beige winter coat, dark trousers and ankle boots, against a clean white studio backdrop",
    pieces: ["Bandana silk scarf", "Beige winter coat", "Dark trousers", "Ankle boots"],
  },
  {
    id: "bandana-kaedra-standard",
    name: "Bandana Kaedra Standard",
    img: lookBandanaKaedraStandard,
    alt: "Kaedra in a cream bandana scarf with the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Bandana scarf", "Halter bikini top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "sherpa-less-clothed",
    name: "Sherpa Less Clothed",
    img: lookSherpaLessClothed,
    alt: "Kaedra in a doe-spot sherpa jacket worn open over the black and gold NouGenAi bikini only, with sheer thigh-high stockings with gold bands and gold heels, against a clean white studio backdrop",
    pieces: ["Doe-spot sherpa", "Black and gold bikini", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "sherpa-more-clothed",
    name: "Sherpa More Clothed",
    img: lookSherpaMoreClothed,
    alt: "Kaedra in a doe-spot sherpa jacket layered over a cream turtleneck knit, a tan beanie, brown trousers and brown boots, against a clean white studio backdrop",
    pieces: ["Doe-spot sherpa", "Cream turtleneck", "Tan beanie", "Brown trousers"],
  },
  {
    id: "sherpa-their-standard",
    name: "Sherpa Their Standard",
    img: lookSherpaTheirStandard,
    alt: "Kaedra in a doe-spot sherpa jacket worn open over a neutral top with blue jeans and brown winter boots, against a clean white studio backdrop",
    pieces: ["Doe-spot sherpa", "Neutral top", "Blue jeans", "Brown winter boots"],
  },
  {
    id: "sherpa-kaedra-standard",
    name: "Sherpa Kaedra Standard",
    img: lookSherpaKaedraStandard,
    alt: "Kaedra in a doe-spot sherpa jacket worn open over the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Doe-spot sherpa", "Halter bikini top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "velvet-less-clothed",
    name: "Velvet Less Clothed",
    img: lookVelvetLessClothed,
    alt: "Kaedra in a black velvet bikini top with a deep-cut wrap mini dress, sheer thigh-high stockings with gold bands, and gold heels, on a red carpet with photographers flashing behind her",
    pieces: ["Velvet bikini top", "Wrap mini dress", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "velvet-more-clothed",
    name: "Velvet More Clothed",
    img: lookVelvetMoreClothed,
    alt: "Kaedra in a long-sleeve floor-length emerald velvet gown with gold trim and full coverage, on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pieces: ["Emerald velvet gown", "Gold trim", "Long sleeves"],
  },
  {
    id: "velvet-their-standard",
    name: "Velvet Their Standard",
    img: lookVelvetTheirStandard,
    alt: "Kaedra in a simple burgundy off-shoulder velvet gown with minimal jewelry, on a red carpet with photographers flashing behind her",
    pieces: ["Burgundy velvet gown", "Minimal jewelry"],
  },
  {
    id: "velvet-kaedra-standard",
    name: "Velvet Kaedra Standard",
    img: lookVelvetKaedraStandard,
    alt: "Kaedra in a black velvet party dress with gold trim, neon green accents and NouGenAi lettered across the chest, sheer thigh-high stockings with gold bands, and gold heels, on a red carpet with photographers flashing behind her",
    pieces: ["Velvet party dress", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "opera-coat-less-clothed",
    name: "Opera Coat Less Clothed",
    img: lookOperaCoatLessClothed,
    alt: "Kaedra in a gold satin fur-trimmed opera coat worn open over the black and gold NouGenAi bikini, with gold heels, on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pieces: ["Gold opera coat", "Black and gold bikini", "Gold heels"],
  },
  {
    id: "opera-coat-more-clothed",
    name: "Opera Coat More Clothed",
    img: lookOperaCoatMoreClothed,
    alt: "Kaedra in a gold satin fur-trimmed opera coat fully closed and belted over a black turtleneck and black trousers, on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pieces: ["Gold opera coat", "Black turtleneck", "Black trousers"],
  },
  {
    id: "opera-coat-their-standard",
    name: "Opera Coat Their Standard",
    img: lookOperaCoatTheirStandard,
    alt: "Kaedra in a gold satin fur-trimmed opera coat worn open over blue jeans and a white NouGenAi slogan tee, on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pieces: ["Gold opera coat", "NouGenAi slogan tee", "Blue jeans"],
  },
  {
    id: "opera-coat-kaedra-standard",
    name: "Opera Coat Kaedra Standard",
    img: lookOperaCoatKaedraStandard,
    alt: "Kaedra in a gold satin fur-trimmed opera coat worn open over the black and gold NouGenAi bikini, sheer thigh-high stockings with gold bands, and gold heels, on a red carpet with photographers flashing and a lit NouGenAi Premiere sign behind her",
    pieces: ["Gold opera coat", "Black and gold bikini", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "royal-purple-less-clothed",
    name: "Royal Purple Less Clothed",
    img: lookRoyalPurpleLessClothed,
    alt: "Kaedra in a cropped royal purple cashmere mock-neck sweater with a black and gold NouGenAi bikini bottom, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Cropped purple sweater", "Bikini bottom", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "royal-purple-more-clothed",
    name: "Royal Purple More Clothed",
    img: lookRoyalPurpleMoreClothed,
    alt: "Kaedra in a royal purple sweater under a long camel coat with a purple plaid scarf and dark trousers, against a clean white studio backdrop",
    pieces: ["Royal purple sweater", "Long camel coat", "Purple plaid scarf", "Dark trousers"],
  },
  {
    id: "royal-purple-their-standard",
    name: "Royal Purple Their Standard",
    img: lookRoyalPurpleTheirStandard,
    alt: "Kaedra in a royal purple cashmere mock-neck sweater with blue jeans, against a clean white studio backdrop",
    pieces: ["Royal purple sweater", "Blue jeans"],
  },
  {
    id: "royal-purple-kaedra-standard",
    name: "Royal Purple Kaedra Standard",
    img: lookRoyalPurpleKaedraStandard,
    alt: "Kaedra in a royal purple cashmere mock-neck sweater with a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Royal purple sweater", "Leather mini skirt", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "satin-less-clothed",
    name: "Satin Less Clothed",
    img: lookSatinLessClothed,
    alt: "Kaedra in black satin wide-leg pants with the black and gold NouGenAi bikini top only, and gold heels, against a clean white studio backdrop",
    pieces: ["Satin wide-leg pants", "Bikini top", "Gold heels"],
  },
  {
    id: "satin-more-clothed",
    name: "Satin More Clothed",
    img: lookSatinMoreClothed,
    alt: "Kaedra in black satin wide-leg pants under an oversized cream sweater, a long camel coat and a chunky cable scarf, against a clean white studio backdrop",
    pieces: ["Satin wide-leg pants", "Oversized cream sweater", "Long camel coat", "Chunky cable scarf"],
  },
  {
    id: "satin-their-standard",
    name: "Satin Their Standard",
    img: lookSatinTheirStandard,
    alt: "Kaedra in black satin wide-leg pants with a cozy cream knit sweater and black pointed heels, against a clean white studio backdrop",
    pieces: ["Satin wide-leg pants", "Cream knit sweater", "Black pointed heels"],
  },
  {
    id: "satin-kaedra-standard",
    name: "Satin Kaedra Standard",
    img: lookSatinKaedraStandard,
    alt: "Kaedra in black satin wide-leg pants with gold trim and side slits, the black and gold NouGenAi halter bikini top, sheer thigh-high stockings with gold bands, and gold heels, against a clean white studio backdrop",
    pieces: ["Satin wide-leg pants", "Halter bikini top", "Thigh-high stockings", "Gold heels"],
  },
  {
    id: "faux-fur-less-clothed",
    name: "Faux Fur Less Clothed",
    img: lookFauxFurLessClothed,
    alt: "Kaedra in a cream faux fur trim cardigan worn open over the black and gold NouGenAi bikini only, with sheer thigh-high stockings with gold bands and gold strappy heels, against a clean white studio backdrop",
    pieces: ["Faux fur cardigan", "Black and gold bikini", "Thigh-high stockings", "Gold strappy heels"],
  },
  {
    id: "faux-fur-more-clothed",
    name: "Faux Fur More Clothed",
    img: lookFauxFurMoreClothed,
    alt: "Kaedra in a black faux fur trim cardigan fully buttoned over a black turtleneck, black trousers and a long black coat, against a clean white studio backdrop",
    pieces: ["Faux fur cardigan", "Black turtleneck", "Black trousers", "Long black coat"],
  },
  {
    id: "faux-fur-their-standard",
    name: "Faux Fur Their Standard",
    img: lookFauxFurTheirStandard,
    alt: "Kaedra in a cream faux fur trim cardigan over a cream cable-knit sweater and blue jeans, with white sneakers, against a clean white studio backdrop",
    pieces: ["Faux fur cardigan", "Cable-knit sweater", "Blue jeans", "White sneakers"],
  },
  {
    id: "faux-fur-kaedra-standard",
    name: "Faux Fur Kaedra Standard",
    img: lookFauxFurKaedraStandard,
    alt: "Kaedra in a cream faux fur trim cardigan worn open over the black and gold NouGenAi halter bikini top, a black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, and gold strappy heels, against a clean white studio backdrop",
    pieces: ["Faux fur cardigan", "Halter bikini top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "playful-wink-three-quarter",
    name: "Playful Wink Three-Quarter",
    img: lookPlayfulWinkThreeQuarter,
    alt: "Kaedra standing three-quarter in white studio with one hand on her hip and legs crossed, winking with her tongue playfully out, in the black and gold NouGenAi halter top, black leather mini skirt with a thigh-high slit and gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "playful-wink-tongue-out",
    name: "Playful Wink Tongue Out",
    img: lookPlayfulWinkTongueOut,
    alt: "Kaedra standing facing the camera with hands on hips in white studio, winking with her tongue playfully out, in the black and gold NouGenAi halter top, black leather mini skirt with a thigh-high slit and gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-mini-skirt-front-studio-face-fix",
    name: "Mini Skirt Front Face Fix",
    img: lookNightMiniSkirtFrontStudioFaceFix,
    alt: "Kaedra standing facing the camera with hands on hips in white studio in the black and gold NouGenAi halter top, black leather mini skirt with a thigh-high slit and gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N and gold bracelets",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-studio-softbox-face-fix",
    name: "Thong Back Softbox Face Fix",
    img: lookThongBackStudioSoftboxFaceFix,
    alt: "Kaedra from behind in white studio with softboxes at the edges looking back over her shoulder at the camera, in the black and gold NouGenAi thong bikini with a gold front panel, gold choker with N, gold bracelets, thigh-high stockings with gold bands and gold strappy heels",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-premiere-face-fix",
    name: "Thong Back Premiere Face Fix",
    img: lookThongBackPremiereFaceFix,
    alt: "Kaedra from behind at the NouGenAi Premiere looking back over her shoulder at the camera, in the black and gold NouGenAi thong bikini with a gold front panel, gold choker with N, gold bracelets, thigh-high stockings with gold bands and gold strappy heels, gold NouGenAi Premiere backdrop with neon strips and a dark glossy floor behind her",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-studio-face-fix",
    name: "Thong Back Studio Face Fix",
    img: lookThongBackStudioFaceFix,
    alt: "Kaedra from behind in white studio looking back over her shoulder at the camera, in the black and gold NouGenAi bikini with a halter top and a thong bottom with a gold front panel, gold choker with N, gold bracelets, sheer thigh-high stockings with gold bands and gold strappy stiletto heels",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-mini-skirt-front-studio",
    name: "Mini Skirt Front Studio",
    img: lookNightMiniSkirtFrontStudio,
    alt: "Kaedra standing facing the camera with hands on hips in white studio in the black and gold NouGenAi halter top, black leather mini skirt with a thigh-high slit and gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N and gold bracelets",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-studio-softbox",
    name: "Thong Back Softbox",
    img: lookThongBackStudioSoftbox,
    alt: "Kaedra from behind in white studio with softboxes at the edges looking back over her shoulder at the camera, in the black and gold NouGenAi thong bikini with a gold front panel, gold choker with N, gold bracelets, thigh-high stockings with gold bands and gold strappy heels",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-premiere",
    name: "Thong Back Premiere",
    img: lookThongBackPremiere,
    alt: "Kaedra from behind at the NouGenAi Premiere looking back over her shoulder at the camera, in the black and gold NouGenAi thong bikini with a gold front panel, gold choker with N, gold bracelets, thigh-high stockings with gold bands and gold strappy heels, gold NouGenAi Premiere backdrop with neon strips and a dark glossy floor behind her",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "thong-back-studio",
    name: "Thong Back Studio",
    img: lookThongBackStudio,
    alt: "Kaedra from behind in white studio looking back over her shoulder at the camera, in the black and gold NouGenAi bikini with a halter top and a thong bottom with a gold front panel, gold choker with N, gold bracelets, sheer thigh-high stockings with gold bands and gold strappy stiletto heels",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-bikini-low-angle-over-shoulder",
    name: "Bikini Low Angle",
    img: lookNightBikiniLowAngleOverShoulder,
    alt: "Kaedra in an over-the-shoulder low angle shot looking back over her shoulder and down toward the cameraman below, in the black and gold NouGenAi bikini with a halter top and a bikini bottom with a gold front panel, gold choker with N, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels and long wet wavy dark hair with gold cuffs, white studio with softbox lights at the edges",
    pieces: [
      "Halter bikini top",
      "Bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-thong-bikini-gold-front",
    name: "Thong Bikini Gold Front",
    img: lookNightThongBikiniGoldFront,
    alt: "Kaedra standing facing the camera with hands on hips in white studio in the black and gold NouGenAi halter bikini top and thong bikini bottom with a gold front panel, gold choker with N, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter bikini top",
      "Thong bikini bottom",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-mini-skirt-low-angle-over-shoulder",
    name: "Mini Skirt Low Angle",
    img: lookNightMiniSkirtLowAngleOverShoulder,
    alt: "Kaedra from behind in a low angle shot looking back over her shoulder and down toward the cameraman below, in the black and gold NouGenAi halter top, black leather mini skirt with gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels and long wet wavy dark hair with gold cuffs, white studio with softbox lights at the edges",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-mini-skirt-slit-studio",
    name: "Night Mini Skirt Slit Studio",
    img: lookNightMiniSkirtSlitStudio,
    alt: "Kaedra standing facing the camera with hands on hips in white studio in the black and gold NouGenAi halter top, black leather mini skirt with a thigh-high slit and gold chains and gold belt, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N, gold bracelets and long wet wavy dark hair with gold cuffs",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "premiere-ankle-low-angle",
    name: "Premiere Gown Low Angle",
    img: lookPremiereAnkleLowAngle,
    alt: "Kaedra in a low angle shot looking back over her shoulder and down toward the photographer below, in a floor-length black leather halter gown with gold trim and neon green accents and a thigh-high slit, NouGenAi across the chest, gold choker with N, gold bracelets, sheer thigh-high stockings with gold bands, gold strappy stiletto heels and long wet wavy dark hair with gold cuffs, on the NouGenAi Premiere red carpet with photographers flashing",
    pieces: ["Halter gown", "Thigh-high stockings", "Gold strappy heels"],
  },
  {
    id: "remix-blazer-bikini-carpet",
    name: "Remix Blazer Carpet",
    img: lookRemixBlazerBikiniCarpet,
    alt: "Kaedra walking the Golden Globes red carpet in a black leather cropped blazer with gold trim and neon green accents worn open over a black and gold NouGenAi halter bikini top, black leather mini skirt with gold chains, sheer thigh-high stockings with gold bands, gold strappy stiletto heels, gold choker with N and long wet wavy dark hair with gold cuffs, photographers flashing with a gold NouGenAi sign and Golden Globes trophy behind her",
    pieces: [
      "Leather blazer",
      "Halter bikini top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-bikini-back-train",
    name: "Night Bikini Back Train",
    img: lookNightBikiniBackTrain,
    alt: "Kaedra from behind in studio in the black and gold NouGenAi bikini with a sheer black floor-length train overskirt trimmed in gold, gold cuffs in her hair, gold bracelets and gold strappy heels, white studio background",
    pieces: ["Swimwear bikini", "Sheer train dress", "Gold strappy heels"],
  },
  {
    id: "night-bikini-studio",
    name: "Night Bikini Studio",
    img: lookNightBikiniStudio,
    alt: "Kaedra in studio in the black and gold NouGenAi bikini with garter straps and thigh bands, gold choker with N, gold cuffs in her hair, gold bracelets and gold strappy heels, white studio background",
    pieces: ["Swimwear bikini top and bottom", "Thigh bands", "Gold strappy heels"],
  },
  {
    id: "night-bikini-golden-globes",
    name: "Golden Globes Bikini",
    img: lookNightBikiniGoldenGlobes,
    alt: "Kaedra on the Golden Globes red carpet in the black and gold NouGenAi bikini with garter straps and thigh bands, gold choker with N, gold cuffs in her hair, gold bracelets and gold strappy heels, Golden Globes trophy and sign behind her with photographers flashing",
    pieces: ["Swimwear bikini top and bottom", "Thigh bands", "Gold strappy heels"],
  },
  {
    id: "night-gown-golden-globes",
    name: "Golden Globes Gown",
    img: lookNightGownGoldenGlobes,
    alt: "Kaedra on the Golden Globes red carpet in the black and gold halter gown with a thigh-high slit and gold trim, NouGenAi across the waist, gold choker with N, gold cuffs in her hair, gold bracelets and gold strappy heels, Golden Globes trophy and sign behind her with photographers flashing",
    pieces: ["Sling dress gown", "Gold strappy heels"],
  },
  {
    id: "night-dress-reception",
    name: "Night Dress Reception",
    img: lookNightDressReception,
    alt: "Kaedra at a marble reception desk in the black leather zip-front halter mini dress with gold trim, RECEPTION name tag and NouGenAi across the chest, gold belt with N buckle, gold bracelets and thigh-high stockings with gold bands, orchids and a service bell on the desk, glowing NouGenAi sign behind her",
    pieces: ["Vest dress", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "night-dress-neon",
    name: "Night Dress Neon",
    img: lookNightDressNeon,
    alt: "Kaedra in the black leather halter mini dress with neon green trim and NouGenAi across the chest, purple streaks with gold cuffs in her hair, gold choker with N, gold arm bands and bracelets, gold chain belt with N pendant and thigh-high stockings with N bands, glowing NouGenAi sign behind her in a dark marble and gold setting",
    pieces: ["Halter top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "night-dress-studio",
    name: "Night Dress Studio",
    img: lookNightDressStudio,
    alt: "Kaedra seated in studio in the black leather halter mini dress with gold trim and NouGenAi across the chest, gold choker with N, gold arm bands and bracelets, gold chain belt with N pendant and thigh-high stockings with gold bands, NouGenAi logo on the wall behind her",
    pieces: ["Halter top", "Leather mini skirt", "Thigh-high stockings"],
  },
  {
    id: "night-front-studio",
    name: "Night Front Studio",
    img: lookNightFrontStudio,
    alt: "Kaedra facing the camera in the black and gold NouGenAi halter top, leather mini skirt with gold belt and chains, thigh-high stockings with gold bands and gold strappy heels in studio",
    pieces: [
      "Halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "night-back-studio",
    name: "Night Back Studio",
    img: lookNightBackStudio,
    alt: "Kaedra from behind in the black and gold halter top, chain leather mini skirt, thigh-high stockings and gold strappy heels in studio",
    pieces: [
      "Black and gold halter top",
      "Leather mini skirt",
      "Thigh-high stockings",
      "Gold strappy heels",
    ],
  },
  {
    id: "star-cape",
    name: "Star Cape",
    img: lookStarCape,
    alt: "Kaedra in the black and gold star cape holding the star emblem",
    pieces: ["Star cape", "Gold trim", "Star emblem"],
    fit: "contain",
  },
  {
    id: "bikini-back",
    name: "Over-Shoulder Bikini",
    img: lookBikiniBack,
    alt: "Kaedra looking back over her shoulder in the NouGenAi bikini",
    pieces: ["Leather bikini", "Back band lettering", "Gold hoops"],
  },
  {
    id: "sheer-shorts",
    name: "Sheer Shorts",
    img: lookSheerShorts,
    alt: "Kaedra in the bikini top with sheer mesh shorts poolside",
    pieces: ["Bikini top", "Sheer mesh shorts", "Wet wavy hair"],
  },
  {
    id: "leather-skirt",
    name: "Chain Leather Skirt",
    img: lookLeatherSkirt,
    alt: "Kaedra in the chain leather mini skirt with gold arm bands",
    pieces: ["Leather halter", "Chain mini skirt", "Arm bands", "Gold watch"],
  },
  {
    id: "news-anchor",
    name: "News Anchor",
    img: lookNewsAnchor,
    alt: "Kaedra at the news desk in blazer, tie choker, mini skirt and sheer tights",
    pieces: ["Blazer", "Tie choker", "Slit mini skirt", "Sheer tights"],
  },
  {
    id: "night-leather",
    name: "Night Leather",
    img: lookNightLeather,
    alt: "Kaedra in the belted night leather skirt and thigh-highs by the pool",
    pieces: ["Leather halter", "Belted chain skirt", "Thigh-highs", "N charm"],
  },
  {
    id: "blazer",
    name: "Blazer and Leather",
    img: lookBlazer,
    alt: "Kaedra in a cropped blazer over the bikini top with a chain leather skirt and thigh-highs",
    pieces: ["Cropped blazer", "Chain leather skirt", "Thigh-highs", "Gold chains"],
  },
  {
    id: "bikini-front",
    name: "Poolside Bikini",
    img: lookBikiniFront,
    alt: "Kaedra in the black and gold NouGenAi bikini at the pool",
    pieces: ["Leather bikini", "Gold piping", "N pendant", "Gold hoops"],
  },
];

const COLORWAYS = [
  { id: "signature", label: "Signature black/gold" },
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
  { id: "thigh-highs", label: "Thigh-highs" },
  { id: "sheer-tights", label: "Sheer tights" },
] as const;

const ACCESSORIES = [
  { id: "hoops", label: "Shard earrings" },
  { id: "arm-bands", label: "Arm bands" },
  { id: "bracelets", label: "Bracelets + watch" },
  { id: "n-pendant", label: "N pendant" },
  { id: "belly-jewel", label: "Belly jewel" },
] as const;

const SETTINGS = [
  { id: "keep", label: "As worn" },
  { id: "poolside", label: "Night poolside" },
  { id: "news-studio", label: "News studio" },
  { id: "dressing-room", label: "This dressing room" },
  { id: "white-studio", label: "White studio" },
] as const;

const HAIR = [
  { id: "wet-wavy", label: "Long dark wavy" },
  { id: "shorter-wet", label: "Shorter wet wavy" },
  { id: "slicked", label: "Slicked back" },
  { id: "voluminous", label: "Voluminous curls" },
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

type Verdict = "approved" | "disapproved";
type RailFilter = "all" | "approved" | "disapproved" | "unreviewed" | "seedable" | "flaw";

/**
 * Owner verdict controls for one look. One tap sets the verdict, tapping
 * the active thumb again clears it back to unreviewed (the parent sends
 * "none"). The approved tier is owner approved only, separate from the
 * seedable and flaw tags.
 */
function ApprovalButtons(props: {
  lookName: string;
  verdict: Verdict | undefined;
  onVerdict: (verdict: Verdict) => void;
  variant: "card" | "detail" | "review";
  disabled?: boolean;
}) {
  const { lookName, verdict, onVerdict, variant, disabled } = props;
  const base =
    variant === "review"
      ? "inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-4 text-lg font-bold disabled:opacity-60"
      : variant === "detail"
        ? "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-60"
        : "inline-flex h-9 flex-1 items-center justify-center rounded-full disabled:opacity-60";
  const iconSize = variant === "review" ? 24 : variant === "detail" ? 18 : 16;
  return (
    <div
      className={variant === "card" ? "flex gap-1.5" : "flex gap-2.5"}
      role="group"
      aria-label={`${LABEL.ownerVerdict} for ${lookName}`}
    >
      <button
        type="button"
        aria-pressed={verdict === "approved"}
        aria-label={`${LABEL.approve} ${lookName}`}
        title={verdict === "approved" ? `${LABEL.approved}. Tap again to clear.` : LABEL.approve}
        disabled={disabled}
        onClick={() => onVerdict("approved")}
        className={
          verdict === "approved"
            ? `${base} bg-[var(--emerald)] text-[var(--obsidian)] ring-2 ring-[var(--neon)]`
            : `${base} border border-[var(--emerald)] bg-[var(--obsidian)]/70 text-[var(--neon)]`
        }
      >
        <ThumbsUp size={iconSize} aria-hidden className={verdict === "approved" ? "fill-current" : ""} />
        {variant !== "card" && (verdict === "approved" ? LABEL.approved : LABEL.approve)}
      </button>
      <button
        type="button"
        aria-pressed={verdict === "disapproved"}
        aria-label={`${LABEL.disapprove} ${lookName}`}
        title={verdict === "disapproved" ? `${LABEL.disapproved}. Tap again to clear.` : LABEL.disapprove}
        disabled={disabled}
        onClick={() => onVerdict("disapproved")}
        className={
          verdict === "disapproved"
            ? `${base} bg-[var(--gold)] text-[var(--obsidian)] ring-2 ring-[var(--gold-bright)]`
            : `${base} border border-[var(--gold)] bg-[var(--obsidian)]/70 text-[var(--gold)]`
        }
      >
        <ThumbsDown size={iconSize} aria-hidden className={verdict === "disapproved" ? "fill-current" : ""} />
        {variant !== "card" && (verdict === "disapproved" ? LABEL.disapproved : LABEL.disapprove)}
      </button>
    </div>
  );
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

/**
 * Fullscreen inspect lightbox. Scale 1 is fit to screen; the percent
 * readout is actual image pixels, so the 100% button lands on true
 * 1:1 pixels. Pinch zooms on touch, double tap toggles, drag pans
 * when zoomed, the mouse wheel zooms on desktop, swipe down (or
 * Escape, or the close button) closes, and prev/next reset the zoom.
 * The zoom surface is touch-action none so pinch never fights page
 * scroll.
 */
function InspectLightbox(props: {
  title: string;
  src: string;
  alt: string;
  fit?: "contain" | "contain-dark";
  stateLine: string;
  verdict?: Verdict;
  onVerdict?: (verdict: Verdict) => void;
  verdictDisabled?: boolean;
  footerExtra?: ReactNode;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { title, src, alt, fit, stateLine, verdict, onVerdict, verdictDisabled, footerExtra, onClose, onPrev, onNext } = props;
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [gesturing, setGesturing] = useState(false);

  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const naturalRef = useRef<{ w: number; h: number } | null>(null);
  const boxRef = useRef({ w: 0, h: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    startTime: number;
    moved: boolean;
    wasPinch: boolean;
    pinchDist: number;
    pinchScale: number;
    midX: number;
    midY: number;
  } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);

  const fitScale =
    natural && box.w > 0 && box.h > 0
      ? Math.min(box.w / natural.w, box.h / natural.h)
      : 0;
  const actualScale = fitScale > 0 ? 1 / fitScale : 1;
  const minScale = Math.min(1, actualScale);
  const maxScale = Math.max(5, actualScale);
  const percent = fitScale > 0 ? Math.round(scale * fitScale * 100) : null;

  const clampOffset = useCallback(
    (nextScale: number, next: { x: number; y: number }) => {
      const nat = naturalRef.current;
      const surface = boxRef.current;
      if (!nat || surface.w === 0 || surface.h === 0) return next;
      const fitS = Math.min(surface.w / nat.w, surface.h / nat.h);
      const shownW = nat.w * fitS * nextScale;
      const shownH = nat.h * fitS * nextScale;
      const maxX = Math.max(0, (shownW - surface.w) / 2);
      const maxY = Math.max(0, (shownH - surface.h) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, next.x)),
        y: Math.min(maxY, Math.max(-maxY, next.y)),
      };
    },
    [],
  );

  const applyTransform = useCallback(
    (nextScale: number, nextOffset: { x: number; y: number }, clamp = true) => {
      scaleRef.current = nextScale;
      const clamped = clamp ? clampOffset(nextScale, nextOffset) : nextOffset;
      offsetRef.current = clamped;
      setScale(nextScale);
      setOffset(clamped);
    },
    [clampOffset],
  );

  const bounds = useCallback(() => {
    const nat = naturalRef.current;
    const surface = boxRef.current;
    if (!nat || surface.w === 0 || surface.h === 0) return { min: 1, max: 5, actual: 1 };
    const fitS = Math.min(surface.w / nat.w, surface.h / nat.h);
    const actual = 1 / fitS;
    return { min: Math.min(1, actual), max: Math.max(5, actual), actual };
  }, []);

  /** Zoom so the image point under (clientX, clientY) stays put. */
  const zoomAt = useCallback(
    (clientX: number, clientY: number, targetScale: number) => {
      const rect = surfaceRef.current?.getBoundingClientRect();
      const { min, max } = bounds();
      const nextScale = Math.min(max, Math.max(min, targetScale));
      if (!rect) {
        applyTransform(nextScale, offsetRef.current);
        return;
      }
      const relX = clientX - (rect.left + rect.width / 2);
      const relY = clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / scaleRef.current;
      applyTransform(nextScale, {
        x: relX - (relX - offsetRef.current.x) * ratio,
        y: relY - (relY - offsetRef.current.y) * ratio,
      });
    },
    [applyTransform, bounds],
  );

  const zoomCenter = useCallback(
    (targetScale: number) => {
      const rect = surfaceRef.current?.getBoundingClientRect();
      if (rect) zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, targetScale);
    },
    [zoomAt],
  );

  const fitToScreen = useCallback(() => applyTransform(1, { x: 0, y: 0 }), [applyTransform]);

  // New look, fresh zoom.
  useEffect(() => {
    naturalRef.current = null;
    setNatural(null);
    lastTapRef.current = null;
    applyTransform(1, { x: 0, y: 0 });
  }, [src, applyTransform]);

  // Track the surface size so fit math and pan bounds stay honest.
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      boxRef.current = { w: rect.width, h: rect.height };
      setBox({ w: rect.width, h: rect.height });
      applyTransform(scaleRef.current, offsetRef.current);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [applyTransform]);

  // Lock page scroll behind the lightbox.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Mouse wheel and trackpad pinch zoom, without scrolling the page.
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const step = event.ctrlKey ? 0.01 : 0.0016;
      zoomAt(event.clientX, event.clientY, scaleRef.current * Math.exp(-event.deltaY * step));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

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
        event.preventDefault();
        zoomCenter(scaleRef.current * 1.4);
      } else if (event.key === "-") {
        event.preventDefault();
        zoomCenter(scaleRef.current / 1.4);
      } else if (event.key === "0") {
        event.preventDefault();
        fitToScreen();
      } else if (event.key === "1") {
        event.preventDefault();
        zoomCenter(bounds().actual);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onNext, onPrev, zoomCenter, fitToScreen, bounds]);

  function pinchGeometry() {
    const points = [...pointersRef.current.values()];
    const a = points[0];
    const b = points[1];
    if (!a || !b) return null;
    return {
      dist: Math.hypot(b.x - a.x, b.y - a.y),
      midX: (a.x + b.x) / 2,
      midY: (a.y + b.y) / 2,
    };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setGesturing(true);
    if (pointersRef.current.size === 2) {
      const geo = pinchGeometry();
      if (geo) {
        gestureRef.current = {
          startX: geo.midX,
          startY: geo.midY,
          lastX: geo.midX,
          lastY: geo.midY,
          startTime: Date.now(),
          moved: true,
          wasPinch: true,
          pinchDist: Math.max(1, geo.dist),
          pinchScale: scaleRef.current,
          midX: geo.midX,
          midY: geo.midY,
        };
      }
    } else if (pointersRef.current.size === 1) {
      gestureRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        startTime: Date.now(),
        moved: false,
        wasPinch: false,
        pinchDist: 0,
        pinchScale: scaleRef.current,
        midX: event.clientX,
        midY: event.clientY,
      };
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture || !pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size >= 2) {
      const geo = pinchGeometry();
      if (!geo) return;
      // Pan with the midpoint, then zoom around it.
      applyTransform(scaleRef.current, {
        x: offsetRef.current.x + (geo.midX - gesture.midX),
        y: offsetRef.current.y + (geo.midY - gesture.midY),
      });
      zoomAt(geo.midX, geo.midY, gesture.pinchScale * (geo.dist / gesture.pinchDist));
      gesture.midX = geo.midX;
      gesture.midY = geo.midY;
      gesture.moved = true;
      return;
    }

    const dx = event.clientX - gesture.lastX;
    const dy = event.clientY - gesture.lastY;
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) > 10) {
      gesture.moved = true;
    }
    if (!gesture.moved) return;
    if (scaleRef.current > 1.01) {
      applyTransform(scaleRef.current, {
        x: offsetRef.current.x + dx,
        y: offsetRef.current.y + dy,
      });
    } else {
      // At fit, follow the finger a little so swipe down and swipe
      // sideways read as gestures, not a stuck screen.
      const totalX = event.clientX - gesture.startX;
      const totalY = event.clientY - gesture.startY;
      applyTransform(
        scaleRef.current,
        { x: totalX * 0.35, y: totalY > 0 ? totalY * 0.6 : totalY * 0.25 },
        false,
      );
    }
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const gesture = gestureRef.current;
    pointersRef.current.delete(event.pointerId);

    if (pointersRef.current.size === 1) {
      // One finger left after a pinch: restart panning from it so the
      // image does not jump.
      const remaining = [...pointersRef.current.values()][0];
      if (remaining && gesture) {
        gesture.startX = remaining.x;
        gesture.startY = remaining.y;
        gesture.lastX = remaining.x;
        gesture.lastY = remaining.y;
        gesture.moved = true;
      }
      return;
    }
    if (pointersRef.current.size > 0) return;
    setGesturing(false);
    gestureRef.current = null;
    if (!gesture || cancelled || gesture.wasPinch) {
      if (scaleRef.current <= 1.01) fitToScreen();
      return;
    }

    const totalX = event.clientX - gesture.startX;
    const totalY = event.clientY - gesture.startY;
    const quick = Date.now() - gesture.startTime < 350;

    if (!gesture.moved && quick) {
      const last = lastTapRef.current;
      const now = Date.now();
      if (last && now - last.time < 350 && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 48) {
        lastTapRef.current = null;
        if (scaleRef.current > 1.01) {
          fitToScreen();
        } else {
          zoomAt(event.clientX, event.clientY, Math.max(2.5, bounds().actual));
        }
      } else {
        lastTapRef.current = { time: now, x: event.clientX, y: event.clientY };
      }
      return;
    }

    if (scaleRef.current <= 1.01) {
      if (totalY > 90 && totalY > Math.abs(totalX) * 1.2) {
        onClose();
      } else if (Math.abs(totalX) > 70 && Math.abs(totalX) > Math.abs(totalY) * 1.2) {
        if (totalX < 0) onNext();
        else onPrev();
      } else {
        fitToScreen();
      }
    }
  }

  const shownW = natural && fitScale > 0 ? natural.w * fitScale : 0;
  const shownH = natural && fitScale > 0 ? natural.h * fitScale : 0;
  const controlButton =
    "inline-flex h-11 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--text)] disabled:opacity-40";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${LABEL.inspect} ${title}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[var(--obsidian)] text-[var(--text)]"
    >
      <div className="pt-safe">
        <div className="flex items-center gap-1.5 px-2.5 py-2">
          <button
            type="button"
            aria-label={LABEL.previousLook}
            onClick={onPrev}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
          >
            <ChevronLeft size={22} aria-hidden />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <h2 className="font-display truncate text-lg leading-tight tracking-wide text-[var(--neon)]">
              {title}
            </h2>
            <p className="line-clamp-2 text-[11px] leading-tight text-[var(--dim)]" title={stateLine}>
              {stateLine}
            </p>
          </div>
          <button
            type="button"
            aria-label={LABEL.nextLook}
            onClick={onNext}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
          >
            <ChevronRight size={22} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={LABEL.closeInspect}
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--gold)] bg-[var(--surface)] text-[var(--gold)]"
          >
            <X size={22} aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={surfaceRef}
        role="img"
        aria-label={`${alt}. Pinch or double tap to zoom, drag to pan, swipe down to close.`}
        data-zoom-scale={scale.toFixed(3)}
        data-zoom-percent={percent ?? ""}
        className={`relative flex-1 touch-none overflow-hidden select-none ${
          fit === "contain" ? "bg-white" : "bg-black"
        } ${scale > 1.01 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endPointer(event, false)}
        onPointerCancel={(event) => endPointer(event, true)}
        onContextMenu={(event) => event.preventDefault()}
      >
        {shownW > 0 ? (
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(event) => {
              const img = event.currentTarget;
              naturalRef.current = { w: img.naturalWidth, h: img.naturalHeight };
              setNatural({ w: img.naturalWidth, h: img.naturalHeight });
            }}
            className="absolute top-1/2 left-1/2 max-w-none"
            style={{
              width: shownW,
              height: shownH,
              marginLeft: -shownW / 2,
              marginTop: -shownH / 2,
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transition: gesturing ? "none" : "transform 180ms ease-out",
            }}
          />
        ) : (
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(event) => {
              const img = event.currentTarget;
              naturalRef.current = { w: img.naturalWidth, h: img.naturalHeight };
              setNatural({ w: img.naturalWidth, h: img.naturalHeight });
            }}
            className="h-full w-full object-contain"
          />
        )}
      </div>

      <div className="pb-safe">
        <div className="space-y-2 px-3 py-2.5">
          {onVerdict ? (
            <ApprovalButtons
              lookName={title}
              verdict={verdict}
              onVerdict={onVerdict}
              variant="review"
              disabled={verdictDisabled}
            />
          ) : (
            footerExtra
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={LABEL.zoomOut}
                disabled={scale <= minScale + 0.001}
                onClick={() => zoomCenter(scaleRef.current / 1.4)}
                className={`${controlButton} w-11 px-0`}
              >
                <Minus size={18} aria-hidden />
              </button>
              <span
                aria-live="polite"
                aria-label={percent != null ? `Zoom ${percent} percent of actual pixels` : "Zoom"}
                className="w-12 text-center text-sm font-bold text-[var(--gold)] tabular-nums"
              >
                {percent != null ? `${percent}%` : "…"}
              </span>
              <button
                type="button"
                aria-label={LABEL.zoomIn}
                disabled={scale >= maxScale - 0.001}
                onClick={() => zoomCenter(scaleRef.current * 1.4)}
                className={`${controlButton} w-11 px-0`}
              >
                <Plus size={18} aria-hidden />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={LABEL.fitToScreen}
                onClick={fitToScreen}
                className={controlButton}
              >
                <Maximize size={16} aria-hidden /> {LABEL.fit}
              </button>
              <button
                type="button"
                aria-label={LABEL.actualPixels}
                onClick={() => zoomCenter(bounds().actual)}
                className={controlButton}
              >
                100%
              </button>
              <button
                type="button"
                aria-label={LABEL.resetZoom}
                onClick={fitToScreen}
                className={controlButton}
              >
                <RotateCcw size={16} aria-hidden /> {LABEL.reset}
              </button>
            </div>
          </div>
          <p className="text-center text-[11px] text-[var(--dim)]">
            Pinch or double tap to zoom. Drag to pan. Swipe down or press Escape to close.
          </p>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const mirrorRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number } | null>(null);

  // Open on the latest look: LOOKS is latest-first, so the head is newest.
  const [baseId, setBaseId] = useState<BaseId>(() => LOOKS[0]?.id ?? "bikini-front");
  const [colorway, setColorway] = useState<Colorway>("signature");
  const [bottom, setBottom] = useState<Bottom>("keep");
  const [layer, setLayer] = useState<Layer>("keep");
  const [hosiery, setHosiery] = useState<Hosiery>("keep");
  const [accessories, setAccessories] = useState<Accessory[]>(["hoops", "bracelets"]);
  const [setting, setSetting] = useState<Setting>("keep");
  const [hair, setHair] = useState<Hair>("wet-wavy");
  const [pose, setPose] = useState<Pose>("keep");
  const [twist, setTwist] = useState("");
  const [mirrorVariationId, setMirrorVariationId] = useState<number | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [railFilter, setRailFilter] = useState<RailFilter>("all");
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewId, setReviewId] = useState<BaseId | null>(null);
  const [inspect, setInspect] = useState<
    { kind: "look"; id: BaseId } | { kind: "variation"; id: number } | null
  >(null);
  const mirrorSwipeAtRef = useRef(0);

  const variationsQuery = useQuery({
    queryKey: ["variations"],
    queryFn: () => api.listVariations({ limit: 100 }),
  });
  const variations = useMemo(
    () => variationsQuery.data?.variations ?? [],
    [variationsQuery.data],
  );
  const mirrorVariation =
    mirrorVariationId != null
      ? variations.find((v) => v.id === mirrorVariationId) ?? null
      : null;
  const baseLook = LOOKS.find((l) => l.id === baseId) ?? LOOKS[0]!;
  const shownVariations = favoritesOnly
    ? variations.filter((v) => v.favorite)
    : variations;

  // Owner verdicts, persisted server side per look id. A look with no row
  // is unreviewed. Counts only tally verdicts for looks on the current
  // rail, so approved + disapproved + unreviewed always equals total.
  const approvalsQuery = useQuery({
    queryKey: ["approvals"],
    queryFn: () => api.listApprovals({}),
  });
  const verdictByLook = useMemo(() => {
    const map = new Map<string, Verdict>();
    for (const approval of approvalsQuery.data?.approvals ?? []) {
      map.set(approval.lookId, approval.verdict);
    }
    return map;
  }, [approvalsQuery.data]);
  const approvedCount = LOOKS.filter((look) => verdictByLook.get(look.id) === "approved").length;
  const disapprovedCount = LOOKS.filter(
    (look) => verdictByLook.get(look.id) === "disapproved",
  ).length;
  const unreviewedCount = LOOKS.length - approvedCount - disapprovedCount;
  const seedableCount = LOOKS.filter((look) => !look.flaw).length;
  const flawCount = LOOKS.length - seedableCount;
  const approvalsReady = approvalsQuery.isSuccess;

  const filteredLooks = LOOKS.filter((look) => {
    switch (railFilter) {
      case "approved":
        return verdictByLook.get(look.id) === "approved";
      case "disapproved":
        return verdictByLook.get(look.id) === "disapproved";
      case "unreviewed":
        return !verdictByLook.has(look.id);
      case "seedable":
        return !look.flaw;
      case "flaw":
        return Boolean(look.flaw);
      default:
        return true;
    }
  });

  const reviewLook = reviewId ? (LOOKS.find((look) => look.id === reviewId) ?? null) : null;
  const inspectLook =
    inspect?.kind === "look" ? (LOOKS.find((look) => look.id === inspect.id) ?? null) : null;
  const inspectVariation =
    inspect?.kind === "variation"
      ? (variations.find((v) => v.id === inspect.id) ?? null)
      : null;

  const setApproval = useMutation({
    mutationFn: (args: { lookId: BaseId; verdict: Verdict | "none" }) =>
      api.setApproval(args),
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: ["approvals"] });
      const previous = queryClient.getQueryData<ApiResponse<typeof api, "listApprovals">>([
        "approvals",
      ]);
      if (previous) {
        const rest = previous.approvals.filter((a) => a.lookId !== args.lookId);
        const approvals =
          args.verdict === "none"
            ? rest
            : [
                { lookId: args.lookId, verdict: args.verdict, updatedAt: new Date().toISOString() },
                ...rest,
              ];
        const approvedLookIds = approvals
          .filter((a) => a.verdict === "approved")
          .map((a) => a.lookId);
        const disapprovedLookIds = approvals
          .filter((a) => a.verdict === "disapproved")
          .map((a) => a.lookId);
        queryClient.setQueryData(["approvals"], {
          approvals,
          counts: {
            approved: approvedLookIds.length,
            disapproved: disapprovedLookIds.length,
            reviewed: approvals.length,
          },
          approvedLookIds,
          disapprovedLookIds,
        });
      }
      return { previous };
    },
    onSuccess: () => setApprovalError(null),
    onError: (error, _args, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["approvals"], context.previous);
      }
      setApprovalError(
        error instanceof Error ? error.message : "That verdict did not save. Try again.",
      );
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["approvals"] }),
  });

  /** One tap sets the verdict. Tapping the active thumb clears it. */
  function toggleVerdict(look: Look, tapped: Verdict) {
    const current = verdictByLook.get(look.id);
    setApproval.mutate({ lookId: look.id, verdict: current === tapped ? "none" : tapped });
  }

  function nextUnreviewed(
    fromId: BaseId,
    direction: 1 | -1,
    alsoReviewedId?: BaseId,
  ): Look | null {
    const start = LOOKS.findIndex((look) => look.id === fromId);
    for (let step = 1; step <= LOOKS.length; step += 1) {
      const look = LOOKS[(start + direction * step + LOOKS.length * step) % LOOKS.length];
      if (look && look.id !== alsoReviewedId && !verdictByLook.has(look.id)) return look;
    }
    return null;
  }

  function openReview() {
    const start = !verdictByLook.has(baseId)
      ? baseLook
      : (nextUnreviewed(baseId, 1) ?? LOOKS.find((look) => !verdictByLook.has(look.id)) ?? null);
    setReviewId(start?.id ?? null);
    setReviewOpen(true);
  }

  function reviewVerdict(verdict: Verdict) {
    if (!reviewLook) return;
    const next = nextUnreviewed(reviewLook.id, 1, reviewLook.id);
    setApproval.mutate({ lookId: reviewLook.id, verdict });
    setReviewId(next?.id ?? null);
  }

  function skipReview(direction: 1 | -1) {
    if (!reviewLook) return;
    const next = nextUnreviewed(reviewLook.id, direction);
    if (next && next.id !== reviewLook.id) setReviewId(next.id);
  }

  /** Tap a look anywhere and it opens fullscreen for inspection. */
  function openInspectLook(id: BaseId, loadInMirror: boolean) {
    if (loadInMirror) selectLook(id);
    setInspect({ kind: "look", id });
  }

  /** Prev/next inside inspect walks the rail in rail order. */
  function stepInspect(direction: 1 | -1) {
    if (!inspect) return;
    if (inspect.kind === "look") {
      const index = LOOKS.findIndex((look) => look.id === inspect.id);
      const next = LOOKS[(index + direction + LOOKS.length) % LOOKS.length];
      if (next) {
        setBaseId(next.id);
        setMirrorVariationId(null);
        setInspect({ kind: "look", id: next.id });
      }
    } else if (variations.length > 0) {
      const index = variations.findIndex((v) => v.id === inspect.id);
      const next = variations[(index + direction + variations.length) % variations.length];
      if (next) setInspect({ kind: "variation", id: next.id });
    }
  }

  /**
   * Thumbs inside inspect judge the zoomed look. From fast review, a
   * fresh verdict advances both review and inspect to the next
   * unreviewed look, so the zoomed flow never breaks.
   */
  function inspectVerdict(tapped: Verdict) {
    if (!inspectLook) return;
    const current = verdictByLook.get(inspectLook.id);
    if (reviewOpen && reviewLook?.id === inspectLook.id && current !== tapped) {
      const next = nextUnreviewed(inspectLook.id, 1, inspectLook.id);
      setApproval.mutate({ lookId: inspectLook.id, verdict: tapped });
      setReviewId(next?.id ?? null);
      if (next) {
        setBaseId(next.id);
        setMirrorVariationId(null);
        setInspect({ kind: "look", id: next.id });
      } else {
        setInspect(null);
      }
      return;
    }
    toggleVerdict(inspectLook, tapped);
  }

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

  function selectLook(id: BaseId) {
    setBaseId(id);
    setMirrorVariationId(null);
    setBottom("keep");
    setLayer("keep");
    setHosiery("keep");
    setSetting("keep");
    setPose("keep");
    setRenderError(null);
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

  // Keyboard: S shows a random look, left and right arrows step the rail.
  // In fast review, right arrow approves, left arrow disapproves, down
  // arrow skips, and Escape closes.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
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
      if (inspect) return;
      if (reviewOpen) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          reviewVerdict("approved");
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          reviewVerdict("disapproved");
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          skipReview(1);
        } else if (event.key === "Escape") {
          event.preventDefault();
          setReviewOpen(false);
        }
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLook(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLook(-1);
      } else if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        randomLook();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // Handlers read the current baseId, verdicts, and review look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseId, reviewOpen, reviewId, verdictByLook, inspect]);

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
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    mirrorSwipeAtRef.current = Date.now();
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
    setHair("wet-wavy");
    setAccessories(["hoops", "bracelets"]);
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

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]" style={paletteStyle}>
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
                    className="bulb-dot block h-2 w-2 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_2px_rgba(207,175,90,0.55)]"
                    style={{ animation: `bulb-glow 2.6s ease-in-out ${i * 0.22}s infinite` }}
                  />
                ))}
              </div>

              <div
                className="relative flex-1 cursor-zoom-in touch-pan-y overflow-hidden rounded-t-[10rem] rounded-b-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)] shadow-[0_0_32px_rgba(207,175,90,0.35)] ring-1 ring-[var(--gold)] select-none"
                onClick={() => {
                  if (Date.now() - mirrorSwipeAtRef.current < 400) return;
                  if (mirrorVariation) setInspect({ kind: "variation", id: mirrorVariation.id });
                  else openInspectLook(baseLook.id, false);
                }}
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
                    className={
                      baseLook.fit === "contain"
                        ? "aspect-[4/5] w-full bg-white object-contain"
                        : baseLook.fit === "contain-dark"
                          ? "aspect-[4/5] w-full bg-black object-contain"
                          : "aspect-[4/5] w-full object-cover object-top"
                    }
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
                  aria-label={`Inspect ${mirrorTitle} fullscreen`}
                  title="Inspect fullscreen"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (mirrorVariation) setInspect({ kind: "variation", id: mirrorVariation.id });
                    else openInspectLook(baseLook.id, false);
                  }}
                  className="absolute bottom-3 left-3 z-10 inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--gold)] bg-[var(--obsidian)]/70 px-3.5 text-sm font-bold text-[var(--gold)] backdrop-blur transition hover:bg-[var(--obsidian)]/90"
                >
                  <ZoomIn size={17} aria-hidden /> {LABEL.inspect}
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    randomLook();
                  }}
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
              <h1 className="font-display text-3xl tracking-wide text-[var(--neon)]">
                {mirrorTitle}
              </h1>
              {mirrorPieces.length > 0 && (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  {mirrorPieces.join(" · ")}
                </p>
              )}
              <p className="mt-2 text-xs text-[var(--dim)]">
                Tap the mirror to inspect fullscreen and pinch to zoom. Swipe for the previous or next look, or press S for a random look.
              </p>
              {!mirrorVariation && (
                <div className="mx-auto mt-4 max-w-sm">
                  <ApprovalButtons
                    lookName={baseLook.name}
                    verdict={verdictByLook.get(baseLook.id)}
                    onVerdict={(verdict) => toggleVerdict(baseLook, verdict)}
                    variant="detail"
                    disabled={!approvalsReady}
                  />
                  <p className="mt-2 text-xs text-[var(--dim)]" aria-live="polite">
                    {verdictByLook.get(baseLook.id) === "approved"
                      ? `${LABEL.approved}. Tap the thumb again to clear.`
                      : verdictByLook.get(baseLook.id) === "disapproved"
                        ? `${LABEL.disapproved}. Tap the thumb again to clear.`
                        : `${LABEL.notReviewed} yet.`}{" "}
                    {baseLook.flaw
                      ? "Railed with flaw, not a remix seed. Approving it does not make it seedable."
                      : "Remix-seedable."}
                  </p>
                </div>
              )}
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
            </div>
          </section>

          {/* Rail + remix */}
          <div className="min-w-0">
            <section aria-label="Wardrobe rail" className="pt-4 lg:pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl tracking-wide text-[var(--neon)]">
                  {LABEL.rail}
                </h2>
                <button
                  type="button"
                  onClick={openReview}
                  disabled={!approvalsReady}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--emerald)] px-4 py-2.5 text-sm font-bold text-[var(--obsidian)] ring-1 ring-[var(--gold)] disabled:opacity-60"
                >
                  <ThumbsUp size={16} aria-hidden /> {LABEL.fastReview}
                  {approvalsReady && unreviewedCount > 0 ? ` (${unreviewedCount} left)` : ""}
                </button>
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Latest first. Tap a look to inspect it fullscreen and pinch to zoom.
                Thumbs up approves, thumbs down disapproves, tap again to clear.
                Approval is its own tier, separate from seedable and flaw: approving
                a flaw look does not make it seedable.
              </p>

              <dl
                aria-label="Rail counts"
                className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-6"
              >
                {(
                  [
                    [LABEL.approved, approvalsReady ? approvedCount : "…"],
                    [LABEL.disapproved, approvalsReady ? disapprovedCount : "…"],
                    [LABEL.unreviewed, approvalsReady ? unreviewedCount : "…"],
                    [LABEL.total, LOOKS.length],
                    [LABEL.seedable, seedableCount],
                    [LABEL.flaw, flawCount],
                  ] as const
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2"
                  >
                    <dd className="text-lg leading-none font-bold text-[var(--gold)]">{value}</dd>
                    <dt className="mt-1 text-[11px] tracking-wide text-[var(--dim)] uppercase">
                      {label}
                    </dt>
                  </div>
                ))}
              </dl>

              {approvalsQuery.isError && (
                <p role="alert" className="mt-3 text-sm">
                  Verdicts did not load, so the thumbs are paused.{" "}
                  <button
                    type="button"
                    className="font-semibold text-[var(--gold)] underline"
                    onClick={() => void approvalsQuery.refetch()}
                  >
                    Try again
                  </button>
                </p>
              )}
              {approvalError && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-[var(--gold)] bg-[var(--gold)]/10 px-3.5 py-2.5 text-sm"
                >
                  {approvalError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter the rail">
                {(
                  [
                    ["all", LABEL.all, LOOKS.length],
                    ["approved", LABEL.approved, approvedCount],
                    ["disapproved", LABEL.disapproved, disapprovedCount],
                    ["unreviewed", LABEL.unreviewed, unreviewedCount],
                    ["seedable", LABEL.seedable, seedableCount],
                    ["flaw", LABEL.flaw, flawCount],
                  ] as const
                ).map(([id, label, count]) => {
                  const active = railFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Show ${label.toLowerCase()} looks`}
                      onClick={() => setRailFilter(id)}
                      className={
                        active
                          ? "rounded-full bg-[var(--emerald)] px-3.5 py-2 text-sm font-semibold text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                          : "rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)]"
                      }
                    >
                      {label} {approvalsReady || id === "all" || id === "seedable" || id === "flaw" ? count : "…"}
                    </button>
                  );
                })}
              </div>

              {filteredLooks.length === 0 ? (
                <p className="mt-5 text-sm leading-relaxed text-[var(--dim)]">
                  {railFilter === "approved"
                    ? "Nothing approved yet. Tap the thumbs up on a look, or run Fast review."
                    : railFilter === "disapproved"
                      ? "Nothing disapproved yet."
                      : railFilter === "unreviewed"
                        ? "All caught up. Every look on the rail has a verdict."
                        : "No looks in this filter."}
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3">
                  {filteredLooks.map((look) => {
                    const active = look.id === baseId && !mirrorVariation;
                    const verdict = verdictByLook.get(look.id);
                    return (
                      <div key={look.id} className="min-w-0">
                        <button
                          type="button"
                          aria-pressed={look.id === baseId}
                          aria-label={`Inspect ${look.name} fullscreen`}
                          onClick={() => openInspectLook(look.id, true)}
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
                              className={
                                look.fit === "contain"
                                  ? "aspect-[3/4] w-full bg-white object-contain"
                                  : look.fit === "contain-dark"
                                    ? "aspect-[3/4] w-full bg-black object-contain"
                                    : "aspect-[3/4] w-full object-cover object-top"
                              }
                            />
                            {verdict && (
                              <span
                                aria-hidden
                                className={
                                  verdict === "approved"
                                    ? "absolute top-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--emerald)] text-[var(--obsidian)] ring-1 ring-[var(--neon)]"
                                    : "absolute top-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--obsidian)] ring-1 ring-[var(--gold-bright)]"
                                }
                              >
                                {verdict === "approved" ? (
                                  <ThumbsUp size={13} className="fill-current" />
                                ) : (
                                  <ThumbsDown size={13} className="fill-current" />
                                )}
                              </span>
                            )}
                            <span
                              aria-hidden
                              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--obsidian)]/70 text-[var(--gold)] ring-1 ring-[var(--gold)]"
                            >
                              <ZoomIn size={13} />
                            </span>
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
                        <span className="mt-0.5 block text-[11px] leading-tight text-[var(--dim)]">
                          {look.flaw ? LABEL.flaw : LABEL.seedable}
                          {verdict === "approved"
                            ? ` · ${LABEL.approved}`
                            : verdict === "disapproved"
                              ? ` · ${LABEL.disapproved}`
                              : ""}
                        </span>
                        <div className="mt-1.5">
                          <ApprovalButtons
                            lookName={look.name}
                            verdict={verdict}
                            onVerdict={(tapped) => toggleVerdict(look, tapped)}
                            variant="card"
                            disabled={!approvalsReady}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section aria-label="Remix the look" className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl tracking-wide text-[var(--neon)]">
                  {LABEL.remix}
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
                  <strong className="font-semibold">Identity lock on.</strong> Every
                  render starts from {ROOM_CONFIG.modelName}&apos;s main avatar look: exact same face, deep
                  brown skin, 39 to 27 to 42 proportions, long dark wavy hair, shard
                  earrings, gold N pendant, no skin lightening, no tattoo. The base
                  look only sets wardrobe and
                  pose. This render pipeline cannot attach the avatar photo as a
                  reference image, so the lock is carried in the prompt text on
                  every render.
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
              {LABEL.savedVariations}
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
                    aria-label={`Inspect ${variation.title} fullscreen`}
                    title="Inspect fullscreen"
                    onClick={() => setInspect({ kind: "variation", id: variation.id })}
                    className="absolute top-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)] bg-[var(--obsidian)]/70 text-[var(--gold)] backdrop-blur"
                  >
                    <ZoomIn size={17} aria-hidden />
                  </button>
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

      {/* Fast review: one big look, one tap, next unreviewed. */}
      {reviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fast review"
          className="fixed inset-0 z-50 overflow-y-auto bg-[var(--obsidian)]/97 backdrop-blur"
        >
          <div className="mx-auto flex min-h-full w-full max-w-xl flex-col px-4 pt-4 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--neon)]">
                Fast review
                <span className="ml-2 font-normal text-[var(--dim)]">
                  {unreviewedCount} unreviewed left · {approvedCount} approved ·{" "}
                  {disapprovedCount} disapproved
                </span>
              </p>
              <button
                type="button"
                aria-label="Close fast review"
                onClick={() => setReviewOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
              >
                <X size={20} aria-hidden />
              </button>
            </div>

            {reviewLook ? (
              <>
                <button
                  type="button"
                  aria-label={`Inspect ${reviewLook.name} fullscreen`}
                  onClick={() => openInspectLook(reviewLook.id, false)}
                  className="mt-3 block w-full cursor-zoom-in overflow-hidden rounded-2xl border-2 border-[var(--mirror-frame)] bg-[var(--surface-2)] text-left"
                >
                  <img
                    src={reviewLook.img}
                    alt={reviewLook.alt}
                    draggable={false}
                    className={
                      reviewLook.fit === "contain"
                        ? "max-h-[56dvh] w-full bg-white object-contain"
                        : reviewLook.fit === "contain-dark"
                          ? "max-h-[56dvh] w-full bg-black object-contain"
                          : "max-h-[56dvh] w-full object-cover object-top"
                    }
                  />
                </button>
                <h2 className="font-display mt-4 text-center text-2xl tracking-wide text-[var(--neon)]">
                  {reviewLook.name}
                </h2>
                <p className="mt-1 text-center text-sm text-[var(--dim)]">
                  {reviewLook.flaw
                    ? `Railed with flaw: ${reviewLook.flaw}. Approving it does not make it seedable.`
                    : "Remix-seedable."}
                </p>
                <div className="mt-4">
                  <ApprovalButtons
                    lookName={reviewLook.name}
                    verdict={verdictByLook.get(reviewLook.id)}
                    onVerdict={reviewVerdict}
                    variant="review"
                    disabled={!approvalsReady}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-label={`Inspect ${reviewLook.name} fullscreen`}
                    onClick={() => openInspectLook(reviewLook.id, false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--gold)]"
                  >
                    <ZoomIn size={16} aria-hidden /> {LABEL.inspect}
                  </button>
                  <button
                    type="button"
                    aria-label="Previous unreviewed look"
                    onClick={() => skipReview(-1)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    aria-label="Skip to next unreviewed look"
                    onClick={() => skipReview(1)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    aria-label={`Try on ${reviewLook.name} in the mirror`}
                    onClick={() => {
                      selectLook(reviewLook.id);
                      setReviewOpen(false);
                      mirrorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium"
                  >
                    Open in mirror
                  </button>
                </div>
                <p className="mt-3 pb-4 text-center text-xs text-[var(--dim)]">
                  Tap the photo or Inspect to zoom in before you judge. Right arrow
                  approves, left arrow disapproves, down arrow skips, Escape closes.
                  Each verdict jumps straight to the next unreviewed look.
                </p>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--emerald)] text-[var(--obsidian)] ring-2 ring-[var(--neon)]">
                  <ThumbsUp size={30} aria-hidden className="fill-current" />
                </span>
                <h2 className="font-display mt-5 text-3xl tracking-wide text-[var(--neon)]">
                  All caught up
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
                  Every look on the rail has a verdict: {approvedCount} approved,{" "}
                  {disapprovedCount} disapproved, {LOOKS.length} total. New looks rail as
                  unreviewed and show up here next time.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRailFilter("approved");
                      setReviewOpen(false);
                    }}
                    className="rounded-full bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--obsidian)] ring-1 ring-[var(--gold)]"
                  >
                    See approved ({approvedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewOpen(false)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-medium"
                  >
                    Back to the rail
                  </button>
                </div>
              </div>
            )}
            {approvalError && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-[var(--gold)] bg-[var(--gold)]/10 px-3.5 py-2.5 text-sm"
              >
                {approvalError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen inspect: pinch, double tap, pan, thumbs while zoomed. */}
      {inspectLook && (
        <InspectLightbox
          title={inspectLook.name}
          src={inspectLook.img}
          alt={inspectLook.alt}
          fit={inspectLook.fit}
          stateLine={`${
            inspectLook.flaw ? `${LABEL.flaw}: ${inspectLook.flaw}` : LABEL.seedable
          } · ${
            verdictByLook.get(inspectLook.id) === "approved"
              ? LABEL.approved
              : verdictByLook.get(inspectLook.id) === "disapproved"
                ? LABEL.disapproved
                : LABEL.notReviewed
          }`}
          verdict={verdictByLook.get(inspectLook.id)}
          onVerdict={inspectVerdict}
          verdictDisabled={!approvalsReady}
          onClose={() => setInspect(null)}
          onPrev={() => stepInspect(-1)}
          onNext={() => stepInspect(1)}
        />
      )}
      {!inspectLook && inspectVariation && (
        <InspectLightbox
          title={inspectVariation.title}
          src={inspectVariation.imageUrl}
          alt={`Rendered variation: ${inspectVariation.title}`}
          stateLine={`Saved variation${inspectVariation.favorite ? " · Favorite" : ""}${
            specSummary(inspectVariation.spec).length > 0
              ? ` · ${specSummary(inspectVariation.spec).join(" · ")}`
              : ""
          }`}
          footerExtra={
            <button
              type="button"
              aria-label={`View ${inspectVariation.title} in the mirror`}
              onClick={() => {
                setMirrorVariationId(inspectVariation.id);
                setInspect(null);
                mirrorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-sm font-bold text-[var(--neon)]"
            >
              Open in mirror
            </button>
          }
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
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--neon)] disabled:opacity-60"
          >
            <Shuffle size={16} aria-hidden /> Shuffle
          </button>
          <button
            type="button"
            onClick={() => {
              if (baseLook.flaw) return;
              setRenderError(null);
              render.mutate();
            }}
            disabled={render.isPending || Boolean(baseLook.flaw)}
            className={`inline-flex flex-1 items-center justify-center gap-2 bg-[var(--emerald)] px-5 py-3 text-center font-bold break-words text-[var(--obsidian)] shadow-[0_8px_24px_rgba(207,175,90,0.35)] ring-1 ring-[var(--gold)] disabled:opacity-70 ${
              baseLook.flaw
                ? "rounded-3xl text-sm leading-snug"
                : "rounded-full text-base"
            }`}
          >
            <Sparkles size={18} aria-hidden />
            {render.isPending
              ? `Rendering… ${elapsed}s`
              : baseLook.flaw
                ? `Railed with flaw (${baseLook.flaw}), not a remix seed`
                : `Render variation of ${baseLook.name}`}
          </button>
        </div>
      </div>
    </div>
  );
}
