use pose_engine::{by_id, library, rank, resolve, search, tree, Query, COCO_KEYPOINTS};

fn lib() -> &'static pose_engine::Library {
    library()
}

#[test]
fn library_parses_and_has_22_poses() {
    let lib = lib();
    assert_eq!(lib.schema, "coco17");
    assert_eq!(lib.poses.len(), 22);
    assert_eq!(lib.categories.len(), 4);
    assert_eq!(lib.families.len(), 6);
}

#[test]
fn every_pose_has_17_valid_keypoints() {
    for pose in &lib().poses {
        assert_eq!(pose.keypoints.len(), 17, "pose {}", pose.id);
        for kp in &pose.keypoints {
            assert!((0.0..=1.0).contains(&kp[0]), "{} x out of range", pose.id);
            assert!((0.0..=1.0).contains(&kp[1]), "{} y out of range", pose.id);
            assert!(kp[2] == 0.0 || kp[2] == 1.0 || kp[2] == 2.0, "{} v invalid", pose.id);
        }
    }
}

#[test]
fn ids_are_unique_and_categories_are_known() {
    let lib = lib();
    let mut ids: Vec<&str> = lib.poses.iter().map(|p| p.id.as_str()).collect();
    ids.sort();
    ids.dedup();
    assert_eq!(ids.len(), lib.poses.len());
    for pose in &lib.poses {
        assert!(lib.categories.contains(&pose.category), "{}", pose.id);
        assert!(lib.families.contains(&pose.family), "{}", pose.id);
    }
}

#[test]
fn back_poses_hide_the_face() {
    // Back views must not claim visible face keypoints.
    let back = by_id(lib(), "studio-back-full").unwrap();
    assert_eq!(back.keypoints[0][2], 0.0); // nose not labeled
    assert_eq!(back.keypoints[1][2], 0.0); // left eye
    assert_eq!(back.keypoints[2][2], 0.0); // right eye
    // Over-shoulder keeps the turned face partially labeled.
    let over = by_id(lib(), "studio-back-over-shoulder").unwrap();
    assert!(over.keypoints[1][2] > 0.0);
}

#[test]
fn resolve_is_deterministic() {
    let lib = lib();
    let query = Query {
        outfit: Some("gown".to_string()),
        camera_angle: Some("low".to_string()),
        gaze: Some("over-shoulder".to_string()),
        ..Default::default()
    };
    let (first, _) = resolve(lib, &query);
    for _ in 0..10 {
        let (again, _) = resolve(lib, &query);
        assert_eq!(first.pose.id, again.pose.id);
        assert_eq!(first.score, again.score);
    }
}

#[test]
fn resolve_picks_the_vogue_crouch_for_crouch_queries() {
    let lib = lib();
    let query = Query {
        family: Some("crouch".to_string()),
        mood: vec!["editorial".to_string()],
        ..Default::default()
    };
    let (best, note) = resolve(lib, &query);
    assert_eq!(best.pose.id, "editorial-vogue-crouch");
    assert_eq!(note, "exact");
}

#[test]
fn resolve_picks_low_angle_gown_for_red_carpet_low_angle() {
    let lib = lib();
    let query = Query {
        category: Some("red-carpet".to_string()),
        camera_angle: Some("low".to_string()),
        outfit: Some("gown".to_string()),
        ..Default::default()
    };
    let (best, _) = resolve(lib, &query);
    assert_eq!(best.pose.id, "carpet-low-angle-look-back");
}

#[test]
fn resolve_falls_back_instead_of_failing() {
    let lib = lib();
    // Nothing in the library matches this nonsense query.
    let query = Query {
        category: Some("editorial".to_string()),
        family: Some("seated".to_string()),
        outfit: Some("blazer".to_string()),
        setting: Some("poolside".to_string()),
        mood: vec!["nonexistent-mood".to_string()],
        ..Default::default()
    };
    let (best, note) = resolve(lib, &query);
    assert!(!best.pose.id.is_empty());
    // Either a real match or the documented library default.
    assert!(note == "exact"
        || note.starts_with("fallback:"));
    if note.starts_with("fallback: library default") {
        assert_eq!(best.pose.id, "studio-front-hands-on-hips");
    }
}

#[test]
fn visibility_constraints_veto_hidden_faces() {
    let lib = lib();
    // A query that must show the face must never resolve to a full back view.
    let query = Query {
        visible: vec!["face".to_string()],
        ..Default::default()
    };
    let ranked = rank(lib, &query);
    assert!(ranked[0].pose.visible.contains(&"face".to_string()));
    assert_ne!(ranked[0].pose.id, "studio-back-full");
}

#[test]
fn search_finds_the_crouch_by_tag() {
    let lib = lib();
    let results = search(lib, &["crouch".to_string(), "vogue".to_string()], 3);
    assert!(!results.is_empty());
    assert_eq!(results[0].pose.id, "editorial-vogue-crouch");
}

#[test]
fn search_returns_best_plus_alternatives() {
    let lib = lib();
    let results = search(lib, &["over-shoulder".to_string()], 4);
    assert_eq!(results.len(), 4);
    assert!(results[0].score >= results[1].score);
    assert!(results[1].score >= results[2].score);
}

#[test]
fn tree_covers_every_pose_once() {
    let lib = lib();
    let tree = tree(lib);
    let total: usize = tree
        .values()
        .flat_map(|f| f.values())
        .map(|ids| ids.len())
        .sum();
    assert_eq!(total, lib.poses.len());
    assert_eq!(COCO_KEYPOINTS.len(), 17);
}

#[test]
fn dressing_room_seed_poses_are_present() {
    let lib = lib();
    for id in [
        "editorial-low-angle-look-back",
        "editorial-vogue-crouch",
        "editorial-hands-on-hips",
        "studio-back-over-shoulder",
        "editorial-three-quarter-wink",
    ] {
        assert!(by_id(lib, id).is_some(), "missing seed pose {id}");
    }
}
