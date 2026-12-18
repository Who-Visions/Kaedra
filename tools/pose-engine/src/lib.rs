//! Pose Engine: deterministic, hierarchical, heuristic pose templates.
//!
//! The library is data, not code: `poses.json` (embedded at compile time)
//! holds the full hierarchy category -> family -> pose. Resolution is a
//! weighted heuristic score with a documented fallback chain, so the same
//! query always returns the same pose. Search ranks poses by tag and
//! constraint overlap, which is how the engine discovers poses at runtime
//! instead of requiring the caller to know an id up front.
//!
//! Keypoint schema: COCO 17 (see `COCO_KEYPOINTS` and `COCO_SKELETON`).
//! Research grounding is in README.md.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// COCO 17 keypoint names in index order.
pub const COCO_KEYPOINTS: [&str; 17] = [
    "nose",
    "left_eye",
    "right_eye",
    "left_ear",
    "right_ear",
    "left_shoulder",
    "right_shoulder",
    "left_elbow",
    "right_elbow",
    "left_wrist",
    "right_wrist",
    "left_hip",
    "right_hip",
    "left_knee",
    "right_knee",
    "left_ankle",
    "right_ankle",
];

/// COCO skeleton edges as index pairs into [`COCO_KEYPOINTS`].
pub const COCO_SKELETON: [(usize, usize); 19] = [
    (0, 1),
    (0, 2),
    (1, 3),
    (2, 4),
    (5, 6),
    (5, 7),
    (7, 9),
    (6, 8),
    (8, 10),
    (5, 11),
    (6, 12),
    (11, 12),
    (11, 13),
    (13, 15),
    (12, 14),
    (14, 16),
    (0, 5),
    (0, 6),
    (11, 5),
];

/// One keypoint: normalized [x, y, v].
/// x and y live in [0, 1]; v is 0 (not labeled), 1 (labeled, not visible),
/// 2 (labeled and visible), per the COCO convention.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Keypoint(pub f64, pub f64, pub u8);

impl Keypoint {
    pub fn is_visible(&self) -> bool {
        self.2 == 2
    }
    pub fn is_labeled(&self) -> bool {
        self.2 > 0
    }
}

/// Where a pose's keypoint coordinates came from. Fitted
/// 2026-12-08: measured with RTMPose over the source render,
/// hip-centered and torso-scaled, canonical placement into
/// [0, 1]. Hand-drawn originals live in poses.handdrawn.json.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeypointProvenance {
    pub source: String,
    pub source_image: String,
    pub measured_date: String,
    pub estimator: String,
    pub mean_confidence: f64,
    pub min_confidence: f64,
    pub weak_joints: Vec<String>,
    #[serde(default)]
    pub shared_source_with: Vec<String>,
    pub normalization: String,
    pub canonical_scale_per_torso_unit: f64,
    pub visibility_source: String,
    /// Hip-centered, torso-scaled [x, y, confidence] per joint.
    pub aligned_keypoints_torso_units: Vec<[f64; 3]>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Pose {
    pub id: String,
    pub name: String,
    pub category: String,
    pub family: String,
    pub description: String,
    pub camera_angle: String,
    pub camera_height: String,
    pub gaze: String,
    pub mood_tags: Vec<String>,
    pub outfit_fit: Vec<String>,
    pub setting: String,
    #[serde(default)]
    pub source_render: Option<String>,
    pub visible: Vec<String>,
    pub prompt_hint: String,
    /// 17 keypoints in COCO order, each [x, y, v].
    pub keypoints: Vec<[f64; 3]>,
    #[serde(default)]
    pub keypoint_provenance: Option<KeypointProvenance>,
}

impl Pose {
    /// Keypoints as a name -> keypoint map.
    pub fn keypoint_map(&self) -> BTreeMap<&'static str, Keypoint> {
        COCO_KEYPOINTS
            .iter()
            .zip(self.keypoints.iter())
            .map(|(name, kp)| (*name, Keypoint(kp[0], kp[1], kp[2] as u8)))
            .collect()
    }

    /// Number of visible (v == 2) keypoints.
    pub fn visible_count(&self) -> usize {
        self.keypoints.iter().filter(|kp| kp[2] == 2.0).count()
    }

    /// All tags this pose answers to: category, family, moods, outfits,
    /// setting, gaze, angle, and visible aspects.
    pub fn tags(&self) -> Vec<String> {
        let mut tags = vec![
            self.category.clone(),
            self.family.clone(),
            self.setting.clone(),
            self.gaze.clone(),
            self.camera_angle.clone(),
        ];
        tags.extend(self.mood_tags.iter().cloned());
        tags.extend(self.outfit_fit.iter().cloned());
        tags.extend(self.visible.iter().cloned());
        tags
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Library {
    pub version: String,
    pub schema: String,
    #[serde(default)]
    pub schema_note: String,
    #[serde(default)]
    pub keypoint_source: Option<String>,
    pub categories: Vec<String>,
    pub families: Vec<String>,
    pub poses: Vec<Pose>,
}

/// The embedded pose library, parsed once.
pub fn library() -> &'static Library {
    static LIB: std::sync::OnceLock<Library> = std::sync::OnceLock::new();
    LIB.get_or_init(|| {
        serde_json::from_str(include_str!("../poses.json"))
            .expect("poses.json must parse")
    })
}

/// A resolution query. Every field is optional; unset fields do not
/// penalize a pose, they simply do not score.
#[derive(Debug, Default, Clone)]
pub struct Query {
    pub category: Option<String>,
    pub family: Option<String>,
    pub outfit: Option<String>,
    pub setting: Option<String>,
    pub camera_angle: Option<String>,
    pub gaze: Option<String>,
    pub mood: Vec<String>,
    /// Body aspects that must be visible, e.g. "face", "back", "legs".
    pub visible: Vec<String>,
}

/// One scored candidate.
#[derive(Debug, Clone, Serialize)]
pub struct ScoredPose {
    pub pose: Pose,
    pub score: i64,
    /// Which constraints contributed, for explainability.
    pub reasons: Vec<String>,
}

/// Heuristic weights. Heavier weights win ties in the order the resolver
/// documents: family first (the pose's shape), then category, angle, gaze,
/// outfit, setting, mood, visibility.
pub mod weights {
    pub const FAMILY: i64 = 8;
    pub const CATEGORY: i64 = 6;
    pub const CAMERA_ANGLE: i64 = 6;
    pub const GAZE: i64 = 6;
    pub const OUTFIT: i64 = 5;
    pub const SETTING: i64 = 4;
    pub const MOOD_EACH: i64 = 2;
    pub const VISIBLE_EACH: i64 = 3;
    /// Penalty when a required visible aspect is missing. Large enough to
    /// veto a pose that hides what the query needs to show.
    pub const VISIBLE_MISSING: i64 = -12;
}

/// Score one pose against one query. Pure and deterministic.
pub fn score_pose(pose: &Pose, query: &Query) -> ScoredPose {
    let mut score: i64 = 0;
    let mut reasons: Vec<String> = Vec::new();

    if let Some(family) = &query.family {
        if pose.family == *family {
            score += weights::FAMILY;
            reasons.push(format!("family={family}"));
        }
    }
    if let Some(category) = &query.category {
        if pose.category == *category {
            score += weights::CATEGORY;
            reasons.push(format!("category={category}"));
        }
    }
    if let Some(angle) = &query.camera_angle {
        if pose.camera_angle == *angle {
            score += weights::CAMERA_ANGLE;
            reasons.push(format!("angle={angle}"));
        }
    }
    if let Some(gaze) = &query.gaze {
        if pose.gaze == *gaze {
            score += weights::GAZE;
            reasons.push(format!("gaze={gaze}"));
        }
    }
    if let Some(outfit) = &query.outfit {
        if pose.outfit_fit.iter().any(|o| o == outfit) {
            score += weights::OUTFIT;
            reasons.push(format!("outfit={outfit}"));
        }
    }
    if let Some(setting) = &query.setting {
        if pose.setting == *setting {
            score += weights::SETTING;
            reasons.push(format!("setting={setting}"));
        }
    }
    for mood in &query.mood {
        if pose.mood_tags.iter().any(|m| m == mood) {
            score += weights::MOOD_EACH;
            reasons.push(format!("mood={mood}"));
        }
    }
    for aspect in &query.visible {
        if pose.visible.iter().any(|v| v == aspect) {
            score += weights::VISIBLE_EACH;
            reasons.push(format!("visible={aspect}"));
        } else {
            score += weights::VISIBLE_MISSING;
            reasons.push(format!("missing visible={aspect}"));
        }
    }

    ScoredPose {
        pose: pose.clone(),
        score,
        reasons,
    }
}

/// Rank all poses for a query, best first. Ties break on pose id, so the
/// order is fully deterministic.
pub fn rank(library: &Library, query: &Query) -> Vec<ScoredPose> {
    let mut scored: Vec<ScoredPose> = library
        .poses
        .iter()
        .map(|pose| score_pose(pose, query))
        .collect();
    scored.sort_by(|a, b| {
        b.score
            .cmp(&a.score)
            .then_with(|| a.pose.id.cmp(&b.pose.id))
    });
    scored
}

/// The documented fallback chain. Each step relaxes one constraint group
/// and re-ranks; the first step that finds a pose with a positive score
/// wins. The returned note names the step, so callers can see what was
/// dropped. The final step is the library default.
pub fn resolve(library: &Library, query: &Query) -> (ScoredPose, String) {
    // Step 1: the query as given.
    let ranked = rank(library, query);
    if ranked[0].score > 0 {
        return (ranked[0].clone(), "exact".to_string());
    }

    // Step 2: drop mood tags.
    let mut relaxed = query.clone();
    relaxed.mood.clear();
    let ranked = rank(library, &relaxed);
    if ranked[0].score > 0 {
        return (ranked[0].clone(), "fallback: dropped mood".to_string());
    }

    // Step 3: drop setting and outfit.
    relaxed.setting = None;
    relaxed.outfit = None;
    let ranked = rank(library, &relaxed);
    if ranked[0].score > 0 {
        return (ranked[0].clone(), "fallback: dropped mood, setting, outfit".to_string());
    }

    // Step 4: drop camera angle and gaze, keep only family/category.
    relaxed.camera_angle = None;
    relaxed.gaze = None;
    let ranked = rank(library, &relaxed);
    if ranked[0].score > 0 {
        return (
            ranked[0].clone(),
            "fallback: dropped mood, setting, outfit, angle, gaze".to_string(),
        );
    }

    // Step 5: library default, the commercial reference stance.
    let default = library
        .poses
        .iter()
        .find(|p| p.id == "studio-front-hands-on-hips")
        .expect("default pose must exist in poses.json");
    (
        ScoredPose {
            pose: default.clone(),
            score: 0,
            reasons: vec!["library default".to_string()],
        },
        "fallback: library default (studio-front-hands-on-hips)".to_string(),
    )
}

/// Runtime discovery: free-text search over every tag a pose carries.
/// Terms match case-insensitively against tags and the pose name; each
/// matching term adds weight, and angle/gaze terms add more. Returns the
/// best match plus ranked alternatives.
pub fn search(library: &Library, terms: &[String], top: usize) -> Vec<ScoredPose> {
    let terms: Vec<String> = terms.iter().map(|t| t.to_lowercase()).collect();
    let mut scored: Vec<ScoredPose> = library
        .poses
        .iter()
        .map(|pose| {
            let mut score: i64 = 0;
            let mut reasons: Vec<String> = Vec::new();
            let tags: Vec<String> = pose.tags().iter().map(|t| t.to_lowercase()).collect();
            let name = pose.name.to_lowercase();
            for term in &terms {
                if tags.iter().any(|t| t == term) {
                    score += 4;
                    reasons.push(format!("tag={term}"));
                } else if tags.iter().any(|t| t.contains(term.as_str())) {
                    score += 2;
                    reasons.push(format!("tag~{term}"));
                }
                if name.contains(term.as_str()) {
                    score += 3;
                    reasons.push(format!("name~{term}"));
                }
            }
            // A pose that hides the face scores lower for face-forward terms.
            if terms.iter().any(|t| t == "face" || t == "front") && !pose.visible.contains(&"face".to_string()) {
                score -= 4;
                reasons.push("face not visible".to_string());
            }
            ScoredPose {
                pose: pose.clone(),
                score,
                reasons,
            }
        })
        .collect();
    scored.sort_by(|a, b| {
        b.score
            .cmp(&a.score)
            .then_with(|| a.pose.id.cmp(&b.pose.id))
    });
    scored.truncate(top.max(1));
    scored
}

/// Look a pose up by id.
pub fn by_id<'a>(library: &'a Library, id: &str) -> Option<&'a Pose> {
    library.poses.iter().find(|p| p.id == id)
}

/// The hierarchy as category -> family -> pose ids, for discovery.
pub fn tree(library: &Library) -> BTreeMap<String, BTreeMap<String, Vec<String>>> {
    let mut tree: BTreeMap<String, BTreeMap<String, Vec<String>>> = BTreeMap::new();
    for pose in &library.poses {
        tree.entry(pose.category.clone())
            .or_default()
            .entry(pose.family.clone())
            .or_default()
            .push(pose.id.clone());
    }
    for families in tree.values_mut() {
        for ids in families.values_mut() {
            ids.sort();
        }
    }
    tree
}
